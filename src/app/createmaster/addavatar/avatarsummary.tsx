"use client";

import { useEffect, useState } from "react";
import AvatarUpload from "@/components/AvatarUpload";
import AddAvatarPage from "./addavatar";
import { toast } from "sonner";

export interface Avatar {
  filename: string;
  uploadedAt: Date;
  url: string;
}

export default function ExistingAvatarsList() {
  const [avatars, setAvatars] = useState<Avatar[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // pop up for upload
  const [showUpload, setShowUpload] = useState(false);
  const [avatarToChange, setAvatarToChange] = useState("");
  const [refresh, setRefresh] = useState(false);

  useEffect(() => {
    const fetchAvatars = async () => {
      try {
        const res = await fetch("/api/assets/list?dir=avatars");
        const data = await res.json();
        setAvatars(data);
      } catch (err: any) {
        setError("Failed to load avatars.");
      } finally {
        setLoading(false);
      }
    };

    fetchAvatars();
  }, [refresh]);

  //  changes the selected avatar on the list on confirm
  const handleNewAvatar = (avatarDetails: Avatar) => {
    if (avatarDetails.filename !== "") {
      try {
        setRefresh(!refresh);
      } catch (err) {
        toast.error("Error changing avatar" + err);
      }
    }
    // if empty string its close button
    setShowUpload(false);
  };
  return (
    <div>
      <div className="p-4">
        <div className="max-w-2xl mx-auto p-6 text-gray-600">
          <h2 className="text-2xl font-bold mb-4">🖼️ Existing Avatars</h2>
          <label className="block mb-2 font-medium text-gray-600">
            Click on an avatar to change the image
          </label>

          {loading && <p>Loading avatars...</p>}
          {error && <p className="text-red-500">{error}</p>}

          <div
            className="
        max-h-[12rem]
        overflow-y-auto
        overflow-x-hidden
        grid
        gap-4
        grid-cols-[repeat(auto-fill,minmax(6rem,1fr))]
      "
          >
            {avatars.map((avatar) =>
              avatar.filename.startsWith("User") ? null : (
                <div
                  key={avatar.filename}
                  onClick={() => {
                    setAvatarToChange(avatar.filename);
                    setShowUpload(true);
                  }}
                  className="w-24 h-24 flex items-center justify-center rounded-full overflow-hidden p-1 border-2 border-indigo-300"
                >
                  <img
                    className="w-4/5 h-4/5 rounded-full object-cover"
                    src={avatar.url}
                    alt={avatar.filename}
                  />
                </div>
              )
            )}
            {/* Avatar Upload*/}
            {showUpload && (
              // pass in avatar file name and accept info from handler
              <AvatarUpload
                onConfirm={handleNewAvatar}
                avatarFilename={avatarToChange}
                type={"change"}
              />
            )}
          </div>
        </div>
      </div>
      <div>
        <AddAvatarPage refresh={refresh} setRefresh={setRefresh} />
      </div>
    </div>
  );
}
