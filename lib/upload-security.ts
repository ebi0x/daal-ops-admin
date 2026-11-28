import "server-only";
import { TextDecoder } from "node:util";

export function validAttachment(name: string, b: Buffer) {
  const ext = name.split(".").pop()?.toLowerCase();

  switch (ext) {
    case "png":
      return b.length >= 24 &&
        b.subarray(0,8).equals(
          Buffer.from([137,80,78,71,13,10,26,10])
        );

    case "jpg":
    case "jpeg":
      return b.length >= 12 &&
        b[0] === 255 && b[1] === 216 &&
        b[2] === 255 &&
        b[b.length-2] === 255 &&
        b[b.length-1] === 217;

    case "webp":
      return b.length >= 16 &&
        b.toString("ascii",0,4) === "RIFF" &&
        b.toString("ascii",8,12) === "WEBP" &&
        b.readUInt32LE(4)+8 === b.length;

    case "pdf":
      return b.length >= 10 &&
        b.toString("ascii",0,5) === "%PDF-" &&
        b.subarray(-2048).includes(
          Buffer.from("%%EOF")
        );

    case "txt":
      try {
        const s = new TextDecoder("utf-8",{
          fatal:true
        }).decode(b);

        return !/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(s);
      } catch {
        return false;
      }

    default:
      return false;
  }
}

export async function readLimitedForm(
  request: Request,
  max = 5500000
): Promise<FormData | null> {
  const type = request.headers.get("content-type") || "";

  if (!type.toLowerCase().startsWith("multipart/form-data")) {
    return null;
  }

  if (!request.body) return null;

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (true) {
      const {done,value} = await reader.read();

      if (done) break;

      total += value.byteLength;

      if (total > max) {
        void reader.cancel().catch(() => {});
        return null;
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(total);
  let offset = 0;

  for (const chunk of chunks) {
    bytes.set(chunk,offset);
    offset += chunk.byteLength;
  }

  try {
    return await new Request(request.url,{
      method:"POST",
      headers:{"content-type":type},
      body:bytes.buffer
    }).formData();
  } catch {
    return null;
  }
}