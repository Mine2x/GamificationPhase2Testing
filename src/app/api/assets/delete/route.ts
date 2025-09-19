import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

/**
 * POST /api/assets/delete
 * Body (JSON):
 *   { dir: string, filename: string }
 *
 * Deletes the file `${process.cwd()}/../${dir}/${filename}` after
 * sanitizing both `dir` and `filename` to block path-traversal.
 */
export async function POST(req: NextRequest) {
  // ==== Parse & validate body ====
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { dir, filename } = body ?? {};
  if (!dir || !filename) {
    return NextResponse.json(
      { error: "Fields 'dir' and 'filename' are required" },
      { status: 400 }
    );
  }

  // ==== Sanitize `dir` (same logic as your upload route) ====
  const sanitizedDir =
    typeof dir === "string"
      ? path.normalize(dir).replace(/^[.\/]+|\./g, "") // strip leading ./,/ and all dots
      : "";

  // Prevent writing inside process.cwd()
  const cwd = process.cwd();
  const targetDir = path.resolve(cwd, "..", sanitizedDir);
  const relative = path.relative(cwd, targetDir);
  if (
    sanitizedDir === "" ||
    !relative.startsWith("..") || // must still be outside cwd
    path.isAbsolute(relative)
  ) {
    return NextResponse.json(
      { error: "This dir field is not allowed" },
      { status: 400 }
    );
  }

  // ==== Sanitize `filename` ====
  const sanitizedFilename = path
    .basename(String(filename))
    .replace(/[\/\\]/g, "") // no slashes
    .replace(/^\.+/, ""); // no leading dots

  if (!sanitizedFilename) {
    return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
  }

  // ==== Resolve full path & attempt delete ====
  const absPath = path.join(
    process.cwd(),
    "..",
    sanitizedDir,
    sanitizedFilename
  );

  try {
    await fs.promises.unlink(absPath);
  } catch (err: any) {
    if (err?.code === "ENOENT") {
      // File already gone → treat as success
      return NextResponse.json(
        { ok: true, deleted: sanitizedFilename, alreadyGone: true },
        { status: 200 }
      );
    }
    return NextResponse.json(
      { error: `Failed to delete: ${err?.message || String(err)}` },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      deleted: sanitizedFilename,
      deletedAt: new Date().toISOString(),
    },
    { status: 200 }
  );
}
