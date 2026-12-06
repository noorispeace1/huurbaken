"use client";

import { useEffect, useRef } from "react";
import { toast } from "react-toastify";

export default function GlobalErrorListener() {
  const lastShownRef = useRef<{ msg: string; time: number }>({ msg: "", time: 0 });

  useEffect(() => {
    const notify = (rawMessage: string) => {
      const msg = rawMessage.trim() || "An unexpected error occurred.";
      const now = Date.now();
      if (msg === lastShownRef.current.msg && now - lastShownRef.current.time < 4000) {
        return;
      }
      lastShownRef.current = { msg, time: now };
      toast.error(msg, { toastId: "huurbaken-global-error" });
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      if (reason && typeof reason === "object" && "name" in reason && reason.name === "AbortError") {
        return;
      }
      const message =
        reason instanceof Error
          ? reason.message
          : typeof reason === "string"
          ? reason
          : "An unexpected async error occurred.";
      console.error("[Global UnhandledRejection]", reason);
      notify(message);
    };

    const handleWindowError = (event: ErrorEvent) => {
      if (!event.error && !event.message) return;
      if (event.message?.includes("ResizeObserver")) return;
      console.error("[Global WindowError]", event.error || event.message);
      notify(event.error instanceof Error ? event.error.message : event.message);
    };

    window.addEventListener("unhandledrejection", handleUnhandledRejection);
    window.addEventListener("error", handleWindowError);

    return () => {
      window.removeEventListener("unhandledrejection", handleUnhandledRejection);
      window.removeEventListener("error", handleWindowError);
    };
  }, []);

  return null;
}
