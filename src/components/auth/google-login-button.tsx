"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Sign-in failed. Try Google again.";
}

export function GoogleLoginButton({ className }: { className?: string } = {}) {
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogin() {
    setIsLoading(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        throw error;
      }
    } catch (error) {
      console.error("Google sign-in failed", error);
      toast.error(getErrorMessage(error));
      setIsLoading(false);
    }
  }

  return (
    <Button
      type="button"
      size="lg"
      aria-busy={isLoading}
      className={cn(
        "h-12 w-full cursor-pointer gap-3 rounded-2xl border border-neutral-200 bg-white px-4 text-base font-semibold text-neutral-950 shadow-sm shadow-neutral-950/10 ring-1 ring-neutral-950/5 transition-[background-color,box-shadow,transform] duration-200 hover:bg-neutral-50 focus-visible:ring-3 focus-visible:ring-emerald-300/70 active:translate-y-px disabled:cursor-progress disabled:bg-white/70 disabled:text-neutral-500 disabled:shadow-none disabled:translate-y-0 motion-reduce:transition-none",
        className,
      )}
      disabled={isLoading}
      onClick={handleLogin}
    >
      <svg
        aria-hidden="true"
        className="size-5"
        focusable="false"
        viewBox="0 0 18 18"
      >
        <path
          fill="#4285F4"
          d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.9c1.7-1.56 2.7-3.88 2.7-6.62Z"
        />
        <path
          fill="#34A853"
          d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.9-2.26c-.8.54-1.84.86-3.06.86a5.37 5.37 0 0 1-5.04-3.7H.96v2.33A9 9 0 0 0 9 18Z"
        />
        <path
          fill="#FBBC05"
          d="M3.96 10.72A5.41 5.41 0 0 1 3.68 9c0-.6.1-1.18.28-1.72V4.95h-3A9 9 0 0 0 0 9c0 1.45.35 2.82.96 4.05l3-2.33Z"
        />
        <path
          fill="#EA4335"
          d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58A8.65 8.65 0 0 0 9 0 9 9 0 0 0 .96 4.95l3 2.33A5.37 5.37 0 0 1 9 3.58Z"
        />
      </svg>
      <span aria-live="polite">
        {isLoading ? (
          <>กำลังเปิด <span translate="no">Google</span>...</>
        ) : (
          <>ดำเนินการต่อด้วย <span translate="no">Google</span></>
        )}
      </span>
      {isLoading && (
        <svg
          aria-hidden="true"
          className="size-4 animate-spin text-slate-500 motion-reduce:animate-none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4Z"
          />
        </svg>
      )}
    </Button>
  );
}
