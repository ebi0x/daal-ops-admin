import { NextRequest, NextResponse } from "next/server";

let writeWindow = -1;
let writeCount = 0;

function allowWrite() {
  const current = Math.floor(Date.now() / 60000);

  if (current !== writeWindow) {
    writeWindow = current;
    writeCount = 0;
  }

  if (writeCount >= 600) return false;

  writeCount++;
  return true;
}

export function proxy(request: NextRequest) {
  const method = request.method;
  const path = request.nextUrl.pathname;

  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    const origin = request.headers.get("origin");
    const site = request.headers.get("sec-fetch-site");

    if (
      site === "cross-site" ||
      origin !== request.nextUrl.origin
    ) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

        if (!allowWrite()) {
      return NextResponse.json(
        {error:"Too many requests"},
        {
          status:429,
          headers:{
            "Retry-After":"60",
            "Cache-Control":"no-store"
          }
        }
      );
    }

    const type = request.headers.get("content-type") || "";
    const length = Number(request.headers.get("content-length") || 0);

    const max = type.includes("multipart/form-data")
      ? 5500000
      : 65536;

    if (!Number.isFinite(length) || length < 0 || length > max) {
      return NextResponse.json(
        { error: "Request too large" },
        { status: 413 }
      );
    }
  }

  if (
    process.env.NODE_ENV === "production" &&
    ["/api/db-test", "/api/gholam"].includes(path)
  ) {
    return NextResponse.json(
      { error: "Not found" },
      { status: 404 }
    );
  }

  const response = NextResponse.next();

  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Content-Type-Options", "nosniff");

  return response;
}

export const config = {
  matcher: ["/api/:path*"],
};