import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import mime from "mime";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  // Await the dynamic params as per Next.js 15 requirements
  const { filename } = await context.params;

  // Get directory from URL query parameter (?dir=some_dir)
  const url = new URL(req.url);
  const dir = url.searchParams.get("dir");

  if (!dir) {
    return NextResponse.json({
      success: false,
      error: "Directory name not provided",
    });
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
  // Build the file path with the directory parameter
  const uploadDir = path.join(process.cwd(), "..", dirName);
  const filePath = path.join(uploadDir, filename);

  // Check existence
  if (!fs.existsSync(filePath)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const fileBuffer = await fs.promises.readFile(filePath);

  return new NextResponse(fileBuffer, {
    status: 200,
    headers: {
      "Content-Type": mime.getType(filename) || "application/octet-stream",
      // asset URLs are content-versioned, so we can cache them for a long time
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
