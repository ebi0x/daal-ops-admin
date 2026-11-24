
import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

const COOKIE_NAME = "daal_admin_session";

function getSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("Missing ADMIN_SESSION_SECRET");
  }

  return new TextEncoder().encode(secret);
}

async function getSessionId() {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;

  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecret(), {
      algorithms: ["HS256"],
      audience: "daal-admin",
    });

    return typeof payload.sessionId === "string"
      ? payload.sessionId
      : null;
  } catch {
    return null;
  }
}

export async function createAdminSession(adminId: string) {
  const result = await db.query(
    `INSERT INTO admin_sessions (admin_id, expires_at)
     VALUES ($1, NOW() + INTERVAL '8 hours')
     RETURNING id`,
    [adminId]
  );

  const sessionId = result.rows[0].id;

  const token = await new SignJWT({ sessionId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .setAudience("daal-admin")
    .sign(getSecret());

  const store = await cookies();

  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
}

export async function getAdminSession() {
  const sessionId = await getSessionId();

  if (!sessionId) return null;

  const result = await db.query(
    `SELECT a.id, a.username, a.full_name
     FROM admin_sessions s
     JOIN admins a ON a.id = s.admin_id
     WHERE s.id = $1
       AND s.revoked_at IS NULL
       AND s.expires_at > NOW()
       AND s.last_activity > NOW() - INTERVAL '5 minutes'
       AND a.is_active = TRUE`,
    [sessionId]
  );

  return result.rows[0] ?? null;
}

export async function refreshAdminSession() {
  const sessionId = await getSessionId();

  if (!sessionId) return false;

  const result = await db.query(
    `UPDATE admin_sessions s
     SET last_activity = NOW()
     FROM admins a
     WHERE s.id = $1
       AND a.id = s.admin_id
       AND a.is_active = TRUE
       AND s.revoked_at IS NULL
       AND s.expires_at > NOW()
       AND s.last_activity > NOW() - INTERVAL '5 minutes'
     RETURNING s.id`,
    [sessionId]
  );

  return result.rowCount === 1;
}

export async function deleteAdminSession() {
  const sessionId = await getSessionId();

  if (sessionId) {
    await db.query(
      `UPDATE admin_sessions
       SET revoked_at = NOW()
       WHERE id = $1`,
      [sessionId]
    );
  }

  const store = await cookies();
  store.delete(COOKIE_NAME);
}
