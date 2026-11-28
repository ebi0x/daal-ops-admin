import "server-only";
import { NextResponse } from "next/server";
import { TextDecoder } from "node:util";

const MAX_JSON = 65536;

function reject(status: number, error: string) {
  return {
    ok: false as const,
    response: NextResponse.json(
      { error },
      {
        status,
        headers: { "Cache-Control": "no-store" }
      }
    )
  };
}

export async function readBoundedJson(req: Request) {
  const type = (req.headers.get("content-type") || "")
    .split(";")[0].trim().toLowerCase();

  const encoding = (req.headers.get("content-encoding") || "identity")
    .trim().toLowerCase();

  if (type !== "application/json" || encoding !== "identity") {
    return reject(415, "نوع درخواست نامعتبر است.");
  }

  const length = Number(req.headers.get("content-length") || 0);

  if (!Number.isFinite(length) || length < 0 || length > MAX_JSON) {
    return reject(413, "حجم درخواست بیش از حد مجاز است.");
  }

  if (!req.body) {
    return reject(400, "درخواست خالی است.");
  }

  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (true) {
      const {done,value} = await reader.read();

      if (done) break;

      total += value.byteLength;

      if (total > MAX_JSON) {
        void reader.cancel().catch(() => {});
        return reject(413, "حجم درخواست بیش از حد مجاز است.");
      }

      chunks.push(value);
    }

    const bytes = Buffer.concat(chunks,total);

    const text = new TextDecoder("utf-8",{
      fatal:true
    }).decode(bytes);

    const value = JSON.parse(text);

    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return reject(400, "ساختار درخواست نامعتبر است.");
    }

    return {ok:true as const,value};

  } catch {
    return reject(400, "محتوای درخواست نامعتبر است.");
  } finally {
    reader.releaseLock();
  }
}