"use client";

import { Avatar } from "@/types/avatar";
import { useEffect, useState } from "react";
import { LockKeyhole } from "lucide-react";
import { URL } from "@/lib/constants";

// there are more items in the obj but we only need these
interface AvatarStatus {
  AVATAR_FILENAME: String;
  AVATAR_IS_ACTIVE: Boolean | String;
}

export default function ManageAvatar() {
  const [avatars, setAvatars] = useState<Avatar[]>([]);
  const [avatarsStatus, setAvatarsStatus] = useState<AvatarStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const changeAvatarState = async (selectedAvatar: AvatarStatus | null) => {
    if (selectedAvatar == null) {
      throw new Error("Avatar not found");
    }
    try {
      selectedAvatar.AVATAR_IS_ACTIVE
        ? (selectedAvatar.AVATAR_IS_ACTIVE = "FALSE")
        : (selectedAvatar.AVATAR_IS_ACTIVE = "TRUE");
      const res = await fetch(`/api/snowflake/manageavatar`, {
        method: "POST",
        body: JSON.stringify(selectedAvatar),
      });

      if (!res.ok) throw new Error("Network error");

      const json = await res.json();
      const parsedData = JSON.parse(json.data);
      const data = parsedData.Result_Data || [];
      const newAvatar = data[0];
      setAvatarsStatus((current) =>
        current.map((item) =>
          item.AVATAR_FILENAME.toLowerCase() ===
          newAvatar.AVATAR_FILENAME.toLowerCase()
            ? newAvatar
            : item
        )
      );
    } catch (error) {
      console.error("Error posting data:", error);
    }
  };

  useEffect(() => {
    let mounted = true;
    Promise.all([
      fetch("/api/assets/list?dir=avatars").then((r) => r.json()),
      fetch("/api/snowflake/manageavatar").then((r) => r.json()),
    ])
      .then(([avatarsData, avatarsStatusRes]) => {
        if (!mounted) return;
        setAvatars(avatarsData);
        setAvatarsStatus(avatarsStatusRes.data);
      })
      .catch(() => {
        setError("Failed to load avatars or their status.");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="p-4">
      <div className="max-w-2xl mx-auto p-6">
        <h2 className="text-2xl font-bold mb-4 text-gray-600">
          🖼️ Click on an avatar to lock or unlock
        </h2>

        {loading && <p>Loading avatars...</p>}
        {error && <p className="text-red-500">{error}</p>}

        <div className="overflow-x-hidden grid gap-4 grid-cols-[repeat(auto-fill,minmax(6rem,1fr))]">
          {avatars.map((avatar) => {
            if (avatar.filename.startsWith("User")) {
              return null;
            }

            //Find the status for this avatar
            const matchedAvatar = avatarsStatus.find(
              (x) =>
                x.AVATAR_FILENAME.toLowerCase() == avatar.filename.toLowerCase()
            );
            return (
              <div
                key={avatar.filename}
                className="relative w-24 h-24 flex items-center justify-center rounded-full overflow-hidden p-1 border-2 border-indigo-300"
                onClick={() => changeAvatarState(matchedAvatar ?? null)}
              >
                <img
                  className="w-4/5 h-4/5 rounded-full object-cover"
                  src={avatar.url}
                  alt={avatar.filename}
                />
                {matchedAvatar?.AVATAR_IS_ACTIVE === false && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <LockKeyhole className="w-6 h-6 text-white" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
