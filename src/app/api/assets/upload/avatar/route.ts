import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import { readdir } from "fs/promises";
import path from "path";
import { callProcedure } from "@/lib/snowflake";
import { getRequiredSession } from "@/lib/session";

export async function POST(req: NextRequest) {
  const session = await getRequiredSession();
  const email = session?.user?.email;
  if (!email) {
    return NextResponse.json({ error: "User not logged in" }, { status: 400 });
  }

  // Parse formData
  const formData = await req.formData();
  const file = formData.get("file");
  const type = String(formData.get("type"));
  const filename = String(formData.get("filename"));

  if (!(file instanceof Blob)) {
    return NextResponse.json(
      { error: "File field is required" },
      { status: 400 }
    );
  }

  // Enforce image + size ≤ 5MB
  if (!file.type.startsWith("image")) {
    return NextResponse.json(
      { error: "Only image uploads allowed" },
      { status: 400 }
    );
  }
  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json(
      { error: "Max file size is 5MB" },
      { status: 400 }
    );
  }
  if (!["private", "upload", "change"].includes(type)) {
    return NextResponse.json(
      { error: "Type must be specified/ type not allowed" },
      { status: 400 }
    );
  }

  try {
    // Read into Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Compute uploads folder path with subdirectory
    const uploadDir = path.join(process.cwd(), "..", "avatars");

    await fs.promises.mkdir(uploadDir, { recursive: true });

    // private = private user avatar
    // upload = admin add new public avatar
    // change = admin change public avatar

    // rename
    var newFileName = "";
    var paddedNumber;
    if (type == "private") {
      newFileName = "User-" + email + "-Avatar.PNG";
    } else if (type == "upload") {
      // Grace's algorithm to rename assets
      const ext = "PNG";
      const existingFiles = await readdir(uploadDir);
      const avatarNumbers = existingFiles
        .map((name) => {
          const match = name.match(/Avatar_(\d+)/);
          return match ? parseInt(match[1]) : null;
        })
        .filter((n): n is number => n !== null && !isNaN(n));
      const nextNumber = Math.max(0, ...avatarNumbers) + 1;
      paddedNumber = String(nextNumber).padStart(2, "0");
      newFileName = `Avatar_${paddedNumber}.${ext}`;
    } else if (type == "change") {
      newFileName = filename;
    }

    // Write to disk
    const filePath = path.join(uploadDir, newFileName);
    await fs.promises.writeFile(filePath, buffer);

    // Build public URL
    // We’ll serve it via GET /api/assets/[filename] route
    const url = `/api/assets/${newFileName}?dir=avatars`;
    const uploadedAt = new Date().toISOString();

    // snowflake update
    var Success: any = true,
      Error_Message,
      Result_Data;
    if (type == "private") {
      // Call procedure to see if entry already exists
      const avatarName = ("User-" + email + "-Avatar").toUpperCase();
      const avatarDescription = `Private Avatar`;
      var proc = "PERFORM_SQL_AVATAR_INFO";
      var avatarData = [
        {
          Avatar_Name: avatarName,
          Avatar_Description: avatarDescription,
          Avatar_FileName: newFileName,
          Avatar_Is_Active: "TRUE",
          Last_Modified_By: email,
        },
      ];
      var result = await callProcedure(proc, [
        "SELECT",
        JSON.stringify(avatarData),
      ]);
      var data = Object.values(result[0])[0] as string;
      var { Success, Error_Message, Result_Data } = JSON.parse(data);

      // if entry does not exist
      if (Result_Data.length == 0) {
        // Call procedure to add new line to avatar_info
        proc = "PERFORM_SQL_AVATAR_INFO";
        avatarData = [
          {
            Avatar_Name: avatarName,
            Avatar_Description: avatarDescription,
            Avatar_FileName: newFileName,
            Avatar_Is_Active: "TRUE",
            Last_Modified_By: email,
          },
        ];
        result = await callProcedure(proc, [
          "INSERT",
          JSON.stringify(avatarData),
        ]);
        data = Object.values(result[0])[0] as any;
        var { Success, Error_Message, Result_Data } = JSON.parse(data);
      }
    } else if (type == "upload") {
      // Call procedure to add new line to avatar_info
      const avatarName = `AVATAR_${paddedNumber}`;
      const avatarDescription = `Avatar ${paddedNumber}`;
      const proc = "PERFORM_SQL_AVATAR_INFO";
      const avatarData = [
        {
          Avatar_Name: avatarName,
          Avatar_Description: avatarDescription,
          Avatar_FileName: newFileName,
          Avatar_Is_Active: "TRUE",
          Last_Modified_By: email,
        },
      ];
      result = await callProcedure(proc, [
        "INSERT",
        JSON.stringify(avatarData),
      ]);
      data = Object.values(result[0])[0] as any;
      var { Success, Error_Message, Result_Data } = JSON.parse(data);
    }

    if (!Success) {
      // delete file
      fs.unlink(filePath, (unlinkErr) => {
        if (unlinkErr) {
          throw Error(
            "Error encountered when deleting file during rollbacl",
            unlinkErr
          );
        }
        throw Error("Snowflake update failed");
      });
    }

    return NextResponse.json({ newFileName, url, uploadedAt });
  } catch (err) {
    return NextResponse.json(
      { error: "Error in saving file" + err },
      { status: 400 }
    );
  }
}
