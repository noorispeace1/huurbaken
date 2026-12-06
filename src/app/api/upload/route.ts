import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp", "gif", "avif"]);

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("image");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { success: false, error: "No image file provided." },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { success: false, error: "Only image files are allowed." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, error: "Image size must be 5MB or less." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const imgbbKey = (
      process.env.IMGBB_API_KEY ||
      process.env.NEXT_PUBLIC_IMGBB_API_KEY ||
      ""
    ).trim();

    // Use ImgBB when a valid API key is configured
    if (imgbbKey && imgbbKey !== "undefined") {
      const imgbbForm = new FormData();
      imgbbForm.append("key", imgbbKey);
      imgbbForm.append("image", buffer.toString("base64"));

      const imgbbRes = await fetch("https://api.imgbb.com/1/upload", {
        method: "POST",
        body: imgbbForm,
      });

      const imgbbData = await imgbbRes.json();
      if (imgbbRes.ok && imgbbData?.success && imgbbData?.data?.display_url) {
        return NextResponse.json({
          success: true,
          url: imgbbData.data.display_url,
          provider: "imgbb",
        });
      }

      return NextResponse.json(
        {
          success: false,
          error:
            imgbbData?.error?.message ||
            "ImgBB upload failed. Check your IMGBB API key.",
        },
        { status: 400 }
      );
    }

    // Local fallback when ImgBB API key is not configured yet (with data URL fallback on read-only FS)
    const rawExt = path.extname(file.name).replace(".", "").toLowerCase();
    const mimeExt = file.type.split("/")[1]?.toLowerCase() || "png";
    const ext = ALLOWED_EXTENSIONS.has(rawExt)
      ? rawExt
      : ALLOWED_EXTENSIONS.has(mimeExt)
      ? mimeExt
      : "png";

    if (!process.env.VERCEL) {
      try {
        const filename = `${Date.now()}-${crypto.randomUUID()}.${ext}`;
        const uploadsDir = path.join(process.cwd(), "public", "uploads");
        await mkdir(uploadsDir, { recursive: true });
        await writeFile(path.join(uploadsDir, filename), buffer);

        return NextResponse.json({
          success: true,
          url: `/uploads/${filename}`,
          provider: "local",
        });
      } catch {
        // Fall through to inline data URL when filesystem is read-only
      }
    }

    const mimeType = file.type || `image/${ext}`;
    return NextResponse.json({
      success: true,
      url: `data:${mimeType};base64,${buffer.toString("base64")}`,
      provider: "inline",
    });
  } catch (error: any) {
    console.error("Image upload error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Image upload failed." },
      { status: 500 }
    );
  }
}
