"use client";

import React, { useEffect } from "react";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset?: () => void;
  unstable_retry?: () => void;
}

export default function GlobalError({
  error,
  reset,
  unstable_retry,
}: GlobalErrorProps) {
  useEffect(() => {
    console.error("[Huurbaken Global Error]", error);
  }, [error]);

  const handleRetry = () => {
    if (unstable_retry) {
      unstable_retry();
    } else if (reset) {
      reset();
    } else {
      window.location.reload();
    }
  };

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          backgroundColor: "#F9FAFB",
          color: "#1C1C1E",
        }}
      >
        <div
          style={{
            maxWidth: "460px",
            width: "100%",
            backgroundColor: "#FFFFFF",
            borderRadius: "24px",
            padding: "32px",
            border: "1px solid #E5E7EB",
            boxShadow: "0 20px 45px rgba(0, 0, 0, 0.08)",
            textAlign: "center",
          }}
        >
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "16px",
              backgroundColor: "#FEF2F2",
              color: "#EF4444",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 20px",
              fontSize: "26px",
              fontWeight: 800,
            }}
          >
            !
          </div>

          <p
            style={{
              fontSize: "12px",
              fontWeight: 800,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "#009282",
              margin: "0 0 8px",
            }}
          >
            Huurbaken
          </p>
          <h1 style={{ fontSize: "22px", fontWeight: 800, margin: "0 0 10px" }}>
            Application Error
          </h1>
          <p
            style={{
              fontSize: "14px",
              lineHeight: 1.6,
              color: "#6B7280",
              margin: "0 0 20px",
            }}
          >
            {error?.message || "A critical application error occurred. Please try reloading."}
          </p>

          {error?.digest && (
            <p
              style={{
                fontSize: "11px",
                fontFamily: "monospace",
                color: "#6B7280",
                backgroundColor: "#F3F4F6",
                padding: "6px 12px",
                borderRadius: "8px",
                margin: "0 0 20px",
              }}
            >
              Error ID: {error.digest}
            </p>
          )}

          <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
            <button
              type="button"
              onClick={handleRetry}
              style={{
                flex: 1,
                padding: "12px 18px",
                borderRadius: "12px",
                border: "none",
                backgroundColor: "#009282",
                color: "#FFFFFF",
                fontSize: "14px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Try Again
            </button>
            <a
              href="/"
              style={{
                flex: 1,
                padding: "12px 18px",
                borderRadius: "12px",
                border: "1px solid #E5E7EB",
                backgroundColor: "#FFFFFF",
                color: "#1C1C1E",
                fontSize: "14px",
                fontWeight: 700,
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              Back to Home
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
