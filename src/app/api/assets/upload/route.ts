import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function POST(req: NextRequest) {
  // Parse formData
  const formData = await req.formData();
  const file = formData.get("file");
  const dir = formData.get("dir");
  const customFilename = formData.get("filename");

  if (!dir) {
    return NextResponse.json(
      { error: "dir field is required" },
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

  if (!(file instanceof Blob)) {
    return NextResponse.json(
      { error: "file field is required" },
      { status: 400 }
    );
  }

  // Enforce image + size ≤ 5MB
  if (!file.type.startsWith("image/")) {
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

  // Read into Buffer
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // Compute uploads folder path with subdirectory
  const uploadDir = path.join(process.cwd(), "..", sanitizedDir);

  await fs.promises.mkdir(uploadDir, { recursive: true });

  // Check file name
  const filename = customFilename
    ? typeof customFilename === "string"
      ? customFilename
      : file.name
    : file.name;

  // Write to disk
  const filePath = path.join(uploadDir, filename);
  await fs.promises.writeFile(filePath, buffer);

  // Build public URL
  // We’ll serve it via GET /api/assets/[filename] route
  const url = `/api/assets/${filename}?dir=${dir}`;
  const uploadedAt = new Date().toISOString();

  return NextResponse.json({ filename, url, uploadedAt }, { status: 200 });
}
