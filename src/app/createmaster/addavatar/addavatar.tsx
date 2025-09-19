"use client";

import { Dispatch, SetStateAction, useState } from "react";
import { toast } from "sonner";

interface AvatarUpload {
  file: File | null;
  previewUrl: string | null;
}

export interface AddAvatarProps {
  refresh: boolean;
  setRefresh: Dispatch<SetStateAction<boolean>>;
}

export default function AddAvatarsForm({
  refresh,
  setRefresh,
}: AddAvatarProps) {
  const [avatarCount, setAvatarCount] = useState<number>(0);
  const [avatars, setAvatars] = useState<AvatarUpload[]>([]);

  const handleCountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    var count = parseInt(e.target.value, 10);
    if (isNaN(count)) {
      count = 0;
    }
    if (count <= 100) {
      // prevent crash
      setAvatarCount(count);
      setAvatars(Array(count).fill({ file: null, previewUrl: null }));
    }
  };

  const handleFileChange = (index: number, file: File | null) => {
    const updatedAvatars = [...avatars];
    updatedAvatars[index] = {
      file,
      previewUrl: file ? URL.createObjectURL(file) : null,
    };
    setAvatars(updatedAvatars);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    for (const [index, avatar] of avatars.entries()) {
      if (!avatar.file) continue;

      const formData = new FormData();
      formData.append("file", avatar.file);
      formData.append("type", "upload");

      try {
        const res = await fetch("/api/assets/upload/avatar", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(`Server error: ${data.error}`);
        }

        if (data.path) {
          toast.success(
            `Avatar ${index + 1} uploaded! Accessible at: ${data.path}`
          );
        }
      } catch (error) {
        toast.error(`Failed to upload avatar ${index + 1}: ${error}`);
      }
    }

    // Reset
    setAvatarCount(0);
    setAvatars([]);

    // Refresh avatar summary list
    setRefresh(!refresh);
  };

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-2xl mx-auto p-6 text-gray-600">
        <h1 className="text-2xl font-bold mb-4">🖼️ Upload Avatars 🖼️</h1>

        <label className="block mb-2 font-medium">
          How many avatars do you want to upload?
        </label>
        <input
          type="number"
          min="0"
          value={avatarCount || ""}
          onChange={handleCountChange}
          className="border border-black rounded px-3 py-2 mb-4 w-full"
        />
        <label className="block mb-2 font-medium text-sm">
          Only images less than 5MB allowed
        </label>

        <form onSubmit={handleSubmit} className="space-y-6">
          {avatars.map((avatar, index) => (
            <div key={index} className="border p-4 rounded bg-gray-50">
              <label className="block font-semibold mb-2">
                Avatar {index + 1}
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  handleFileChange(index, e.target.files?.[0] || null)
                }
                className="block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4
                  file:rounded file:border-0 file:text-sm file:font-semibold
                  file:bg-indigo-500 file:text-white hover:file:bg-indigo-600 transition-colors duration-300"
              />
              {avatar.previewUrl && (
                <img
                  src={avatar.previewUrl}
                  alt={`Avatar ${index + 1} Preview`}
                  className="mt-4 w-32 h-32 object-cover rounded-full border-2 border-indigo-500"
                />
              )}
            </div>
          ))}

          {avatars.length > 0 && (
            <button
              type="submit"
              className="bg-yellow-100 text-black px-4 py-2 rounded hover:bg-blue-700"
            >
              {`Upload Avatar${avatars.length > 1 ? "s" : ""}`}
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
