import { isIP } from 'node:net';
import "server-only";
import { NextRequest, NextResponse } from "next/server";

type Entry = { count: number; expires: number };

const state = globalThis as typeof globalThis & {
  daalSecurityLimits?: Map<string, Entry>;
};

const limits = state.daalSecurityLimits ??= new Map();

export function protectAuth(req: NextRequest, scope: string) {
  const origin = req.headers.get("origin");

  if (
    req.headers.get("sec-fetch-site") === "cross-site" ||
    (origin && origin !== req.nextUrl.origin)
  ) {
    return NextResponse.json(
      { error: "Invalid request origin." },
      { status: 403 }
    );
  }

  const now = Date.now();

  for (const [key, entry] of limits) {
    if (entry.expires <= now) limits.delete(key);
  }

  const candidate = process.env.DAAL_TRUST_PROXY === "1"
    ? (req.headers.get("x-real-ip") || "")
    : "";

  const ip = isIP(candidate) ? candidate : "unknown";
  const key = `${scope}:${ip}`;
  const max = scope === "register" ? 5 : 15;
  const entry = limits.get(key);

  if (
    (entry && entry.count >= max) ||
    (!entry && limits.size >= 10000)
  ) {
    return NextResponse.json(
      { error: "Too many requests. Try again later." },
      {
        status: 429,
        headers: {
          "Retry-After": String(
            entry ? Math.ceil((entry.expires-now)/1000) : 600
          ),
          "Cache-Control": "no-store"
        }
      }
    );
  }

  if (entry) entry.count++;
  else limits.set(key, {
    count: 1,
    expires: now + 600000
  });

  return null;
}