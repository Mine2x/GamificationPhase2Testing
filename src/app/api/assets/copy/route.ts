import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function POST(req: NextRequest) {
  // Expect JSON body: { dir, src, dst, overwrite? }
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { dir, src, dst, overwrite = false } = body ?? {};

  // Validate presence
  if (!dir || !src || !dst) {
    return NextResponse.json(
      { error: "Fields 'dir', 'src', and 'dst' are required" },
      { status: 400 }
    );
  }

  // Sanitize directory parameter (same logic as your upload route)
  const sanitizedDir =
    typeof dir === "string"
      ? path.normalize(dir).replace(/^[.\/]+|\./g, "") // remove leading ./ or / and all dots
      : "";

  // Prevent writing into process.cwd(); keep same target rule as upload
  const cwd = process.cwd();
  const target = path.resolve(cwd, "..", sanitizedDir);
  const relative = path.relative(cwd, target);
  if (
    sanitizedDir === "" ||
    !relative.startsWith("..") ||
    path.isAbsolute(relative)
  ) {
    return NextResponse.json(
      { error: "This dir field is not allowed" },
      { status: 400 }
    );
  }

  // Sanitize filenames: strip any path segments and leading dots
  const sanitizeName = (name: unknown) => {
    const s = String(name ?? "");
    const base = path.basename(s); // drop any path
    return base.replace(/[\/\\]/g, "").replace(/^\.+/, ""); // no slashes or leading dots
  };

  const sanitizedSrc = sanitizeName(src);
  const sanitizedDst = sanitizeName(dst);

  if (!sanitizedSrc || !sanitizedDst) {
    return NextResponse.json(
      { error: "Invalid 'src' or 'dst' filename" },
      { status: 400 }
    );
  }

  const imageExt = /\.(jpe?g|png|gif|webp|bmp|svg)$/i;
  if (!imageExt.test(sanitizedSrc) || !imageExt.test(sanitizedDst)) {
    return NextResponse.json(
      { error: "Only image files may be copied" },
      { status: 400 }
    );
  }

  // Resolve storage directory (same as upload)
  const baseDir = path.join(process.cwd(), "..", sanitizedDir);
  await fs.promises.mkdir(baseDir, { recursive: true });

  const srcPath = path.join(baseDir, sanitizedSrc);
  const dstPath = path.join(baseDir, sanitizedDst);

  // Ensure source exists
  try {
    await fs.promises.access(srcPath, fs.constants.R_OK);
  } catch {
    return NextResponse.json(
      { error: `Source file not found: ${sanitizedSrc}` },
      { status: 404 }
    );
  }

  // Prevent accidental overwrite unless explicitly allowed
  try {
    await fs.promises.access(dstPath, fs.constants.F_OK);
    if (!overwrite) {
      return NextResponse.json(
        { error: `Destination already exists: ${sanitizedDst}` },
        { status: 409 }
      );
    }
  } catch {
    // dst does not exist → ok
  }

  // Perform copy
  try {
    await fs.promises.copyFile(srcPath, dstPath);
  } catch (err: any) {
    return NextResponse.json(
      { error: `Failed to copy: ${err?.message || String(err)}` },
      { status: 500 }
    );
  }

  const url = `/api/assets/${encodeURIComponent(
    sanitizedDst
  )}?dir=${encodeURIComponent(dir)}`;
  const copiedAt = new Date().toISOString();

  return NextResponse.json(
    {
      src: sanitizedSrc,
      dst: sanitizedDst,
      overwritten: Boolean(overwrite),
      url,
      copiedAt,
    },
    { status: 200 }
  );
}
