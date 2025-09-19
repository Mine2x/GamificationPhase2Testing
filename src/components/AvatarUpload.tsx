"use client";

import { useSession } from "next-auth/react";
import React, { useState } from "react";
import { Avatar, EmptyAvatar } from "@/types/avatar";
import { toast } from "sonner";

interface AvatarUpload {
  file: File | null;
  previewUrl: string | null;
}

interface AvatarUploadProps {
  onConfirm: (avatarDetails: Avatar) => void;
  avatarFilename: string;
  type: string;
}

export default function AvatarUpload({
  onConfirm,
  avatarFilename,
  type,
}: AvatarUploadProps) {
  const session = useSession();

  // send the new avatar back to parent
  const handleConfirm = (avatarDetails: Avatar) => {
    onConfirm(avatarDetails);
  };
  //track uploaded avatar as AvatarUpload object
  const [uploadedAvatar, setUploadedAvatar] = useState<AvatarUpload | null>(
    null
  );

  const handleFileChange = (file: File | null) => {
    const upload = {
      file,
      previewUrl: file ? URL.createObjectURL(file) : null,
    };
    setUploadedAvatar(upload);
  };

  const addToFolder = async (avatar: AvatarUpload | null) => {
    if (avatar == null || avatar.file == null) {
      return "";
    }
    const formData = new FormData();
    formData.append("file", avatar.file);
    formData.append("filename", avatarFilename);
    formData.append("type", type);

    try {
      const res = await fetch("/api/assets/upload/avatar", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(`Server error: ${data.error}`);
      }

      return data;
    } catch (err) {
      toast.error(`Failed to upload avatar: ${err}`);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg relative w-[700px] h-[500px] max-w-full">
        <button // X button
          className="absolute top-2 right-2 text-gray-500 hover:text-black text-xl mr-4 mt-4"
          onClick={() => {
            setUploadedAvatar(null);
            handleConfirm(EmptyAvatar);
          }}
        >
          ✕
        </button>
        <h3 className="text-lg font-semibold mb-4">Change {avatarFilename}</h3>
        <h4 className="text-lg">Only images less than 5MB allowed</h4>
        <div className="max-h-[300px] overflow-y-auto">
          <div className="grid grid-cols-6 gap-2 mt-4 bg-white p-4 rounded shadow-lg max-w-xl"></div>
        </div>

        <form className="space-y-6">
          <div className="border p-4 rounded bg-gray-50">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
              className="block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4
                  file:rounded file:border-0 file:text-sm file:font-semibold
                  file:bg-indigo-500 file:text-white hover:file:bg-indigo-600 transition-colors duration-300"
            />
            {uploadedAvatar?.previewUrl && (
              <img
                src={uploadedAvatar.previewUrl}
                alt={`Avatar Preview`}
                className="mt-4 w-32 h-32 object-cover rounded-full border-2 border-indigo-500"
              />
            )}
          </div>
        </form>

        <button
          className="absolute top-2 right-15 mt-4 bg-purple-600 text-white px-4 py-1 rounded hover:bg-purple-700 transition disabled:opacity-50"
          disabled={!uploadedAvatar}
          onClick={async () => {
            const newAvatar = await addToFolder(uploadedAvatar);
            if (newAvatar) {
              handleConfirm({
                filename: newAvatar.newFileName,
                url: newAvatar.url,
                uploadedAt: new Date(),
              });
            }
          }}
        >
          Confirm Avatar Change
        </button>
      </div>
    </div>
  );
}
