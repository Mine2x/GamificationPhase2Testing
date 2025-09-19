import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function POST(req: NextRequest) {
  const { dir, src, dst } = await req.json().catch(() => ({}));
  if (!dir || !src || !dst) {
    return NextResponse.json(
      { error: "dir, src, dst required" },
      { status: 400 }
    );
  }

  // ==== reuse the same dir-sanitising rule as upload() ====
  const safeDir = path.normalize(dir).replace(/^[./]+|\./g, "");
  const base = (f: string) =>
    path
      .basename(f)
      .replace(/[\/\\]/g, "")
      .replace(/^\.+/, "");

  const srcName = base(src);
  const dstName = base(dst);
  const root = path.join(process.cwd(), "..", safeDir);

  const srcPath = path.join(root, srcName);
  const dstPath = path.join(root, dstName);

  try {
    await fs.promises.rename(srcPath, dstPath);
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "rename failed" },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { ok: true, src: srcName, dst: dstName },
    { status: 200 }
  );
}
