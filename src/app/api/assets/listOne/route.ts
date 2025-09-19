import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import mime from "mime";

export async function GET(request: NextRequest) {
  // Get parameters from query string
  const url = new URL(request.url);
  const dir = url.searchParams.get("dir");
  const filename = url.searchParams.get("filename");

  if (!dir || !filename) {
    return NextResponse.json(
      { success: false, error: "Missing dir or filename param" },
      { status: 400 }
    );
  }

  // Sanitize directory parameter to prevent
  // 1. any dots or slash prefixes
  // 2. any dots anywhere
  const sanitizedDir =
    typeof dir === "string"
      ? path.normalize(dir).replace(/^[.\/]+|\./g, "")
      : "";

  // Prevent writing into process.cwd()
  const cwd = process.cwd();
  const target = path.resolve(cwd, "..", sanitizedDir);
  const relative = path.relative(cwd, target);
  if (dir == "" || !relative.startsWith("..") || path.isAbsolute(relative)) {
    return NextResponse.json(
      { error: "This dir field is not allowed" },
      { status: 400 }
    );
  }

  const dirName = sanitizedDir;
  const uploadDir = path.join(process.cwd(), "..", dirName);

  try {
    const files = await fs.promises.readdir(uploadDir);

    // Find the matching file (case insensitive)
    const matchingFile = files.find(
      (fname) => fname.toLowerCase() === filename.toLowerCase()
    );

    if (!matchingFile) {
      return NextResponse.json(
        { error: "File not found", availableFiles: files },
        { status: 404 }
      );
    }

    // Get file info and content
    const fullPath = path.join(uploadDir, matchingFile);
    const buffer = await fs.promises.readFile(fullPath);

    // Calculate hash for ETag and URL
    const hash = crypto.createHash("md5").update(buffer).digest("hex");

    // Return the metadata including hash-based URL
    return NextResponse.json({
      filename: matchingFile,
      url: `/api/assets/${matchingFile}?dir=${sanitizedDir}&v=${hash}`,
      hash: hash,
      uploadedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error in listOne:", error);
    return NextResponse.json(
      { error: "Error processing file request" },
      { status: 500 }
    );
  }
}
