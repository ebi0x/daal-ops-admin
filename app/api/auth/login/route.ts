import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { createAdminSession } from "@/lib/session";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const username =
      typeof body.username === "string"
        ? body.username.trim().toLowerCase()
        : "";

    const password = body.password;

    const invalid = () =>
      NextResponse.json(
        { error: "نام کاربری یا رمز عبور اشتباه است." },
        { status: 401 }
      );

    if (
      !/^[a-z0-9_]{3,40}$/.test(username) ||
      typeof password !== "string" ||
      password.length < 10 ||
      password.length > 128
    ) {
      return invalid();
    }

    const result = await db.query(
      `SELECT id, password_hash
       FROM admins
       WHERE username = $1 AND is_active = TRUE
       LIMIT 1`,
      [username]
    );

    const admin = result.rows[0];

    if (
      !admin ||
      !(await verifyPassword(password, admin.password_hash))
    ) {
      return invalid();
    }

    await createAdminSession(admin.id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin login error:", error);

    return NextResponse.json(
      { error: "خطا در ورود به پنل مدیریت." },
      { status: 500 }
    );
  }
}