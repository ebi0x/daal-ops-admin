
"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const IDLE_LIMIT = 5 * 60 * 1000;
const HEARTBEAT_INTERVAL = 15 * 1000;

export default function SessionGuard() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === "/login") return;

    let exiting = false;
    let disposed = false;
    let pending = false;
    let lastHeartbeat = 0;

    async function logout() {
      if (exiting || disposed) return;

      exiting = true;

      sessionStorage.removeItem("daal_admin_tab");
      sessionStorage.removeItem("daal_last_activity");

      try {
        await fetch("/api/auth/logout", {
          method: "POST",
          signal: AbortSignal.timeout(5000),
        });
      } finally {
        window.location.replace("/login");
      }
    }

    function check() {
      const last = Number(
        sessionStorage.getItem("daal_last_activity") || 0
      );

      if (
        !sessionStorage.getItem("daal_admin_tab") ||
        !last ||
        Date.now() - last >= IDLE_LIMIT
      ) {
        void logout();
        return false;
      }

      return !exiting && !disposed;
    }

    async function heartbeat() {
      if (!check() || pending) return;

      if (Date.now() - lastHeartbeat < HEARTBEAT_INTERVAL) {
        return;
      }

      pending = true;
      lastHeartbeat = Date.now();

      try {
        const response = await fetch("/api/auth/heartbeat", {
          method: "POST",
          cache: "no-store",
          signal: AbortSignal.timeout(5000),
        });

        if (!response.ok && !disposed) {
          await logout();
        }
      } catch {
        if (!disposed) await logout();
      } finally {
        pending = false;
      }
    }

    function activity() {
      if (!check()) return;
      if (document.visibilityState !== "visible") return;

      sessionStorage.setItem(
        "daal_last_activity",
        String(Date.now())
      );

      void heartbeat();
    }

    const events = [
      "pointerdown",
      "pointermove",
      "keydown",
      "wheel",
      "touchstart",
    ];

    if (!check()) return;

    events.forEach((event) =>
      window.addEventListener(event, activity, {
        passive: true,
      })
    );

    const timer = setInterval(check, 1000);

    document.addEventListener("visibilitychange", check);
    window.addEventListener("pageshow", check);

    return () => {
      disposed = true;
      clearInterval(timer);

      events.forEach((event) =>
        window.removeEventListener(event, activity)
      );

      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("pageshow", check);
    };
  }, [pathname]);

  return null;
}
