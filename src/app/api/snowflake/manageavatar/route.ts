import { NextRequest, NextResponse } from "next/server";
import { callProcedure } from "@/lib/snowflake";
import { getRequiredSession } from "@/lib/session";

//  GET ALL AVATARS INFO
export async function GET(req: NextRequest) {
  const avatarData = [
    {
      Avatar_Name: "",
    },
  ];

  const proc = "PERFORM_SQL_AVATAR_INFO";

  try {
    let result = await callProcedure(proc, [
      "SELECT",
      JSON.stringify(avatarData),
    ]);

    // handle the result
    let data;
    if (result.length === 1 && Object.keys(result[0]).length === 1) {
      data = Object.values(result[0])[0] as any;
    } else {
      data = result;
    }
    const avatarStatusList = JSON.parse(data).Result_Data;

    return NextResponse.json({ data: avatarStatusList });
  } catch (err: any) {
    return NextResponse.json({ error: err }, { status: 400 });
  }
}

// UPDATE 1 AVATAR'S INFO
export async function POST(req: NextRequest) {
  const session = await getRequiredSession();
  const email = session?.user?.email;
  if (!email) {
    return NextResponse.json({ error: "User not logged in" }, { status: 400 });
  }

  // Parse input data
  try {
    var avatarData = await req.json();
  } catch (error) {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const proc = "PERFORM_SQL_AVATAR_INFO";
  avatarData.LAST_MODIFIED_BY = email;

  var result;
  var data;
  try {
    // update call (no mutex, it will always be let through)
    const updateAvatarData = [
      {
        Avatar_Name: avatarData.AVATAR_NAME,
        Avatar_Description: avatarData.AVATAR_DESCRIPTION,
        Avatar_FileName: avatarData.AVATAR_FILENAME,
        Avatar_Is_Active: avatarData.AVATAR_IS_ACTIVE,
        Last_Modified_By: email,
      },
    ];
    result = await callProcedure(proc, [
      "UPDATE",
      JSON.stringify(updateAvatarData),
    ]);
    if (result.length === 1 && Object.keys(result[0]).length === 1) {
      data = Object.values(result[0])[0] as any;
    } else {
      data = result;
    }

    // select newest data and return that
    const selectAvatarData = [
      {
        Avatar_Name: avatarData.AVATAR_NAME,
      },
    ];
    result = await callProcedure(proc, [
      "SELECT",
      JSON.stringify(selectAvatarData),
    ]);
    if (result.length === 1 && Object.keys(result[0]).length === 1) {
      data = Object.values(result[0])[0] as any;
    } else {
      data = result;
    }

    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json({ error: err }, { status: 400 });
  }
}
