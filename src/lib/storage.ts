import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

const useS3 = !!(process.env.S3_ENDPOINT && process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY && process.env.S3_BUCKET);

const s3 = useS3
  ? new S3Client({
      endpoint: process.env.S3_ENDPOINT,
      region: process.env.S3_REGION || "us-east-1",
      credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID!, secretAccessKey: process.env.S3_SECRET_ACCESS_KEY! },
      forcePathStyle: true,
    })
  : null;

export async function saveUpload(file: File, folder: string) {
  const bytes = Buffer.from(await file.arrayBuffer());
  const ext = (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "");
  const key = `${folder}/${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
  if (s3) {
    await s3.send(new PutObjectCommand({ Bucket: process.env.S3_BUCKET!, Key: key, Body: bytes, ContentType: file.type || "application/octet-stream" }));
    const base = (process.env.S3_PUBLIC_URL || process.env.S3_ENDPOINT || "").replace(/\/$/, "");
    const url = process.env.S3_PUBLIC_URL ? `${base}/${key}` : `${base}/${process.env.S3_BUCKET}/${key}`;
    return { key, url, size: bytes.length };
  }
  const dir = path.join(process.cwd(), process.env.STORAGE_DIR || "./storage", folder);
  await fs.mkdir(dir, { recursive: true });
  const filePath = path.join(process.cwd(), process.env.STORAGE_DIR || "./storage", key);
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, bytes);
  return { key, url: `/api/files/local?key=${encodeURIComponent(key)}`, size: bytes.length };
}
