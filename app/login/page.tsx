"use client";


import { DaalLoader } from "@/components/daal-loader";
import { useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  UserRound,
  ArrowLeft,
  ShieldCheck,
  Fingerprint,
  Activity,
} from "lucide-react";

import "@fontsource/vazirmatn/400.css";
import "@fontsource/vazirmatn/500.css";
import "@fontsource/vazirmatn/700.css";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const reducedMotion = useReducedMotion();

  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "ورود ناموفق بود");
      }

      sessionStorage.setItem("daal_admin_tab", "active");
      sessionStorage.setItem("daal_last_activity", String(Date.now()));
      window.location.replace("/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا در ورود");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      dir="rtl"
      className="relative isolate flex min-h-dvh items-center justify-center overflow-hidden bg-[#050d0b] px-5 py-12 text-white"
      style={{ fontFamily: "Vazirmatn, sans-serif" }}
    >
      <style jsx global>{`
        input:-webkit-autofill {
          -webkit-box-shadow: 0 0 0 1000px #0c1916 inset;
          -webkit-text-fill-color: white;
          caret-color: white;
        }
      `}</style>

      {/* Animated background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <motion.div
          animate={
            reducedMotion
              ? {}
              : {
                  x: [0, 160, -60, 0],
                  y: [0, -100, 90, 0],
                  scale: [1, 1.25, 0.9, 1],
                }
          }
          transition={{
            duration: 24,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -left-40 -top-40 h-[600px] w-[600px] rounded-full bg-emerald-500/20 blur-[150px]"
        />

        <motion.div
          animate={
            reducedMotion
              ? {}
              : {
                  x: [0, -140, 70, 0],
                  y: [0, 80, -120, 0],
                }
          }
          transition={{
            duration: 28,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -bottom-48 -right-32 h-[650px] w-[650px] rounded-full bg-teal-500/15 blur-[140px]"
        />

        <div
          className="absolute inset-0 opacity-[0.13]"
          style={{
            backgroundImage:
              "linear-gradient(#34d39922 1px, transparent 1px), linear-gradient(90deg, #34d39922 1px, transparent 1px)",
            backgroundSize: "55px 55px",
          }}
        />

        {Array.from({ length: 24 }, (_, i) => (
          <motion.span
            key={i}
            className="absolute h-1 w-1 rounded-full bg-emerald-300 shadow-[0_0_12px_#34d399]"
            style={{
              left: `${(i * 37 + 11) % 100}%`,
              top: `${(i * 23 + 7) % 100}%`,
            }}
            animate={
              reducedMotion
                ? { opacity: 0.3 }
                : {
                    y: [0, -35, 0],
                    opacity: [0.15, 0.8, 0.15],
                  }
            }
            transition={{
              duration: 5 + (i % 5),
              delay: i * 0.3,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}

        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,#050d0b_100%)]" />
      </div>

      {/* Login container */}
      <motion.section
        initial={reducedMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65 }}
        className="relative grid w-full max-w-[1040px] overflow-hidden rounded-[28px] border border-emerald-200/10 bg-[#0b1613]/80 shadow-[0_30px_120px_#0009] backdrop-blur-xl lg:grid-cols-[1fr_1.05fr]"
      >
        {/* Login form */}
        <div className="relative flex flex-col justify-center p-7 sm:p-12 lg:p-14">
          <div className="mb-10 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
              <Activity size={25} />
            </div>

            <div dir="ltr">
              <p className="text-xl font-bold tracking-[3px]">
                DAAL OPS
              </p>
              <p className="text-[9px] tracking-[3px] text-emerald-400/60">
                MANAGEMENT CONSOLE
              </p>
            </div>
          </div>

          <h1 className="text-3xl font-bold leading-relaxed">
            خوش آمدید.
          </h1>

          <p className="mt-2 text-sm leading-7 text-[#8aaba0]">
            برای ورود به فضای مدیریت، اطلاعات حساب خود را وارد کنید.
          </p>

          <form onSubmit={login} className="mt-9 space-y-6">
            <div>
              <label
                htmlFor="username"
                className="mb-2.5 block text-sm text-[#b6cdc5]"
              >
                نام کاربری
              </label>

              <div className="group relative">
                <UserRound
                  size={19}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#52796b] group-focus-within:text-emerald-400"
                />

                <input
                  id="username"
                  dir="ltr"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username"
                  required
                  className="h-14 w-full rounded-xl border border-[#254037] bg-[#0c1916] pl-12 pr-4 text-sm outline-none transition placeholder:text-[#49665d] focus:border-emerald-400/70 focus:ring-4 focus:ring-emerald-400/5"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2.5 block text-sm text-[#b6cdc5]"
              >
                رمز عبور
              </label>

              <div className="group relative">
                <LockKeyhole
                  size={19}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#52796b] group-focus-within:text-emerald-400"
                />

                <input
                  id="password"
                  dir="ltr"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••"
                  required
                  className="h-14 w-full rounded-xl border border-[#254037] bg-[#0c1916] px-12 text-sm outline-none transition placeholder:text-[#49665d] focus:border-emerald-400/70 focus:ring-4 focus:ring-emerald-400/5"
                />

                <button
                  type="button"
                  aria-label={
                    showPassword ? "مخفی کردن رمز" : "نمایش رمز"
                  }
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-[#78978b] transition hover:text-emerald-300"
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                role="alert"
                className="rounded-xl border border-red-400/15 bg-red-400/5 p-3 text-xs leading-6 text-red-300"
              >
                {error}
              </motion.div>
            )}

            <motion.button
              whileHover={reducedMotion ? {} : { scale: 1.015 }}
              whileTap={reducedMotion ? {} : { scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-l from-emerald-400 to-teal-500 text-sm font-bold text-[#03251b] shadow-[0_8px_30px_#10b98120] transition hover:brightness-110 disabled:opacity-60"
            >
              {loading ? (
                <DaalLoader kind="login" inline/>
              ) : (
                <ArrowLeft size={19} />
              )}

              {loading ? "در حال بررسی..." : "ورود به فضای مدیریت"}
            </motion.button>
          </form>

          <div className="mt-9 flex items-center justify-center gap-2 border-t border-white/5 pt-6 text-xs text-[#68877b]">
            <ShieldCheck size={16} />
            دسترسی ویژه مدیران و اعضای تیم
          </div>
        </div>

        {/* Visual panel */}
        <div className="relative hidden min-h-[620px] flex-col items-center justify-center overflow-hidden border-r border-white/5 bg-gradient-to-br from-[#102e24] via-[#092019] to-[#07130f] p-10 lg:flex">
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                "radial-gradient(#34d39944 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />

          <div className="relative flex h-[290px] w-[290px] items-center justify-center">
            {[100, 76, 52].map((size, i) => (
              <motion.div
                key={size}
                animate={
                  reducedMotion ? {} : { rotate: i % 2 ? -360 : 360 }
                }
                transition={{
                  duration: 24 + i * 12,
                  repeat: Infinity,
                  ease: "linear",
                }}
                style={{
                  width: `${size}%`,
                  height: `${size}%`,
                }}
                className="absolute rounded-full border border-dashed border-emerald-400/25"
              >
                <span className="absolute left-1/2 top-0 h-2 w-2 -translate-y-1/2 rounded-full bg-emerald-300 shadow-[0_0_18px_#34d399]" />
              </motion.div>
            ))}

            <motion.div
              animate={
                reducedMotion ? {} : { y: [0, -8, 0] }
              }
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="flex h-28 w-28 items-center justify-center rounded-[30px] border border-emerald-300/25 bg-emerald-400/10 text-emerald-300 shadow-[0_0_65px_#10b98125] backdrop-blur-md"
            >
              <Fingerprint size={62} strokeWidth={1.2} />
            </motion.div>
          </div>

          <div className="relative mt-10 text-center">
            <h2 className="text-2xl font-bold">
              مدیریت در یک نقطه
            </h2>

            <p className="mx-auto mt-4 max-w-xs text-sm leading-8 text-[#83ab9b]">
              فضای اختصاصی مدیریت زیرساخت، مشتریان و خدمات DAAL OPS
            </p>
          </div>

          <div
            dir="ltr"
            className="absolute bottom-8 flex items-center gap-2 text-[10px] tracking-[3px] text-emerald-300/50"
          >
            DAAL OPS / ADMIN PORTAL
          </div>
        </div>
      </motion.section>

      <div
        dir="ltr"
        className="absolute bottom-4 text-[10px] tracking-[2px] text-emerald-100/25"
      >
        DAAL OPS © 2026
      </div>
    </main>
  );
}