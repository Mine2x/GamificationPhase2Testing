"use client";

import React, { useEffect } from "react";
import AvatarPicker from "./AvatarPicker";
import AvatarUpload from "@/components/AvatarUpload";
import { useRouter } from "next/navigation";
import ClientSignOut from "../auth/components/ClientSignOut";
import { Button } from "@/components/ui/button";
import { formatDateForSnowflake } from "@/components/dateformater";
import { useSession } from "next-auth/react";
import { Avatar } from "@/types/avatar";
import ServerImage from "@/components/ServerImage";
import { toast } from "sonner";

// there are more items in the obj but we only need these
export interface AvatarStatus {
  AVATAR_FILENAME: String;
  AVATAR_IS_ACTIVE: Boolean | String;
}

export default function ProfileDetails({ data }: any) {
  const session = useSession();
  // todo dont use any
  // for buttons to redirect
  const router = useRouter();

  // states for the avatar picker pop up
  const [showPicker, setShowPicker] = React.useState(false);
  const [showUpload, setShowUpload] = React.useState(false);

  // store list of avatars
  const [avatars, setAvatars] = React.useState<Avatar[]>([]);
  // track lock status of each Avatar
  const [avatarsStatus, setAvatarsStatus] = React.useState<AvatarStatus[]>([]);

  useEffect(() => {
    setAvatars([]);
    async function fetchAvatars() {
      const res = await fetch("/api/assets/list?dir=avatars");
      const data = await res.json();
      setAvatars(data);
    }
    async function fetchAvatarsStatus() {
      const res = await fetch("/api/snowflake/manageavatar");
      const data = (await res.json()).data;
      setAvatarsStatus(data);
    }
    fetchAvatars();
    fetchAvatarsStatus();
  }, []);

  //check if user has chosen avatar if not defult to 00
  const avatarName = data?.USER_AVATAR_NAME || "AVATAR_00"; // from user info table
  // file name comes from avatar info table
  const avatarFilename = data?.AVATAR_FILENAME || avatarName + ".png";
  const [currentAvatar, setCurrentAvatar] = React.useState("");
  React.useEffect(() => {
    if (avatars.length != 0) {
      const match = avatars.find(
        (x) => x.filename.toLowerCase() == avatarFilename.toLowerCase()
      );
      setCurrentAvatar(match?.url ?? "/avatars/MissingAvatar.png");
    } else {
      setCurrentAvatar("/avatars/LoadingAvatar.png");
    }
  }, [avatars]);

  // calls api and changes big avatar on confirm
  const handleNewAvatar = (avatarDetails: Avatar) => {
    if (avatarDetails.filename !== "") {
      try {
        confirmAvatarChange(avatarDetails.filename);
        if (avatarDetails.filename.startsWith("User")) {
          setCurrentAvatar(avatarDetails.url + `&t=${Date.now()}`);
        } else {
          setCurrentAvatar(avatarDetails.url);
        }
      } catch (err) {
        toast.error("Error changing avatar. " + err);
      }
    }
    // if empty string its close button
    setShowPicker(false);
    setShowUpload(false);
  };

  // api call to update user info table
  const confirmAvatarChange = async (avatarName: string) => {
    const formattedlastModifiedDate = await formatDateForSnowflake(
      new Date().toISOString()
    );

    // get rid of file extension
    const lastDotIndex = avatarName.lastIndexOf(".");
    const formattedAvatarName = avatarName.slice(0, lastDotIndex).toUpperCase();

    const res = await fetch(`/api/snowflake/profile?type=profile`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        SqlData: [
          {
            User_Name: data.USER_NAME,

            User_Description: data.USER_DESCRIPTION,
            User_Short_Description: data.USER_SHORT_DESCRIPTION,
            User_Avatar_Name: formattedAvatarName,
            User_Level_Name: data.USER_LEVEL_NAME,
            User_Organization_Name: data.USER_ORGANIZATION_NAME,

            User_Role: data.USER_ROLE,
            User_LeaderBoard_Is_Included: data.USER_LEADERBOARD_IS_INCLUDED
              ? "true"
              : "false",
            User_Is_Locked: data.USER_IS_LOCKED ? "true" : "false",
            User_Locked_Date: data.USER_LOCKED_DATE,
            User_Locked_By: data.USER_LOCKED_BY,

            User_Password: data.USER_PASSWORD,
            User_One_Time_Password: data.USER_ONE_TIME_PASSWORD,
            User_One_Time_Password_Expiry_Date:
              data.USER_ONE_TIME_PASSWORD_EXPIRY_DATE,
            Last_Modified_Date: formattedlastModifiedDate,
            Last_Modified_By: data.USER_NAME,
          },
        ],
      }),
    });

    if (!res.ok) {
      throw new Error("Failed to update avatar");
    }
  };

  return (
    <div className="flex flex-col items-center p-1 min-h-screen bg-[#eed5f5] relative text-gray-600">
      {/*Profile*/}
      <div className="bg-gradient-to-r from-purple-100 to-green-100 p-11 rounded-xl shadow-md w-full max-w-3xl mb-8 flex justify-between items-center">
        {/* Left-side: Information */}
        <div className="flex flex-col gap-4 min-w-0">
          <h2 className="text-2xl font-bold">Your Profile</h2>
          <div>
            <p>
              <strong>Name:</strong> {data.USER_SHORT_DESCRIPTION || "N/A"}
            </p>
            <p className="block w-[80%] break-words">
              <strong>Team: </strong>
              <span>
                {data.USER_TEAMS.map((x: any) => x.USER_TEAM_NAME).join(", ") ||
                  "N/A"}
              </span>
            </p>
            <p>
              <strong>Organization:</strong>{" "}
              {data.USER_ORGANIZATION_NAME || "N/A"}
            </p>
          </div>
          <ClientSignOut className="max-w-[80%]" />
          <Button
            className="max-w-[80%]"
            onClick={() => router.push("/profile/change-password")}
          >
            Change Password
          </Button>
        </div>

        {/*Right-side: Avatar*/}
        <div className="flex flex-col items-center space-y-4">
          <div className="relative w-50 h-50 rounded-full mb-4 overflow-hidden border-6 border-blue-500">
            {currentAvatar && (
              <img
                src={currentAvatar}
                className="absolute inset-0 w-full h-full object-cover rounded-full cursor-pointer"
              />
            )}
          </div>
          <div className="flex space-x-4">
            <Button
              onClick={() => setShowPicker(true)}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            >
              Change Avatar
            </Button>
            <Button
              onClick={() => setShowUpload(true)}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            >
              Upload Avatar
            </Button>
          </div>
        </div>
      </div>

      {/*Level, XP, Coins*/}
      <div className="flex gap-10 justify-center w-full max-w-3xl">
        <div className="flex flex-col items-center">
          <ServerImage
            filename="USER_LEVEL.PNG"
            dir="items"
            alt="User Level"
            className="w-50 h-50"
          />
          <strong>
            Level: {parseInt(data.USER_LEVEL_NAME.split("_")[1]) || "0"}
          </strong>
        </div>
        <div className="flex flex-col items-center">
          <ServerImage
            filename="SYSTEM_EXPERIENCE.PNG"
            dir="items"
            alt="System Experience"
            className="w-50 h-50"
          />
          <strong>XP: {data.XP ?? 0}</strong>
        </div>
        <div className="flex flex-col items-center">
          <ServerImage
            filename="SYSTEM_COIN.PNG"
            dir="items"
            alt="System Coin"
            className="w-50 h-50"
          />
          <strong>Coins: {data.COINS ?? 0}</strong>
        </div>
      </div>

      {/*Avatar Picker*/}
      {showPicker && (
        // accept info from handler and pass in list of avatars
        <AvatarPicker
          onConfirm={handleNewAvatar}
          avatars={avatars}
          avatarsStatus={avatarsStatus}
        />
      )}

      {/* Avatar Upload*/}
      {showUpload && (
        // accept info from handler
        <AvatarUpload
          onConfirm={handleNewAvatar}
          avatarFilename={"your avatar"}
          type={"private"}
        />
      )}
    </div>
  );
}
