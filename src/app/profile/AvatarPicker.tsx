"use client";

import React, { useState } from "react";
import { Avatar, EmptyAvatar } from "@/types/avatar";
import { AvatarStatus } from "./ProfileDetails";

interface AvatarPickerProps {
  onConfirm: (avatarDetails: Avatar) => void;
  avatars: Avatar[];
  avatarsStatus: AvatarStatus[];
}

export default function AvatarPicker({
  onConfirm,
  avatars,
  avatarsStatus,
}: AvatarPickerProps) {
  // send the new avatar back to parent
  const handleConfirm = (avatarDetails: Avatar) => {
    onConfirm(avatarDetails);
  };
  //track clicked avatar as Avatar object
  const [clickedAvatar, setClickedAvatar] = useState<Avatar | null>(null);

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg relative w-[700px] h-[400px] max-w-full">
        <button // X button
          className="absolute top-2 right-2 text-gray-500 hover:text-black text-xl mr-4 mt-4"
          onClick={() => {
            setClickedAvatar(null);
            handleConfirm(EmptyAvatar);
          }}
        >
          ✕
        </button>
        <h3 className="text-lg font-semibold mb-4">Choose Your Avatar</h3>
        <div className="max-h-[300px] overflow-y-auto">
          <div className="grid grid-cols-6 gap-2 mt-4 bg-white p-4 rounded shadow-lg max-w-xl">
            {avatars.map((avatar: Avatar, index) => {
              const filename = avatar.filename;
              if (filename.startsWith("User")) {
                return;
              }
              const matchedAvatar = avatarsStatus.find(
                (x) => x.AVATAR_FILENAME.toLowerCase() == filename.toLowerCase()
              );
              if (!matchedAvatar?.AVATAR_IS_ACTIVE) {
                return;
              }
              const isSelected = clickedAvatar == avatar;
              //for hover effect
              const shouldHover = !isSelected && !(clickedAvatar == avatar);
              const className = `
                    w-16 h-16 object-cover rounded-full cursor-pointer transition
                    ${isSelected ? "ring-4 ring-purple-500 scale-110" : ""}
                    ${
                      clickedAvatar == avatar
                        ? "ring-4 ring-red-500 scale-110"
                        : ""
                    }
                    ${shouldHover ? "hover:scale-105" : ""}`;
              return (
                <img
                  key={index}
                  src={avatar.url}
                  alt={filename}
                  className={className}
                  onClick={() => {
                    setClickedAvatar(avatar);
                  }}
                />
              );
            })}
          </div>
        </div>
        <button
          className="absolute top-2 right-15 mt-4 bg-purple-600 text-white px-4 py-1 rounded hover:bg-purple-700 transition disabled:opacity-50"
          disabled={!clickedAvatar}
          onClick={() => {
            handleConfirm(clickedAvatar !== null ? clickedAvatar : EmptyAvatar);
          }}
        >
          Confirm Avatar Change
        </button>
      </div>
    </div>
  );
}
