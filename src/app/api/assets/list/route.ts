import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";

export async function GET(request: Request) {
  // Request urls need a dir param, e.g. .../list?dir=some_dir
  const url = new URL(request.url);
  const dir = url.searchParams.get("dir");

  if (!dir) {
    return NextResponse.json(
      { success: false, error: "Missing dir param" },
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
  const files = await fs.promises.readdir(uploadDir);

  const items = await Promise.all(
    files.map(async (fname) => {
      const fullPath = path.join(uploadDir, fname);
      const stats = await fs.promises.stat(fullPath);
      const buffer = await fs.promises.readFile(fullPath);
      const hash = crypto.createHash("md5").update(buffer).digest("hex");

      return {
        filename: fname,
        url: `/api/assets/${fname}?dir=${sanitizedDir}&v=${hash}`,
        uploadedAt: stats.mtime.toISOString(),
      };
    })
  );

  return NextResponse.json(items);
}
