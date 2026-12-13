"use client";

import { useRouter } from "next/navigation";

export function ProductBackButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        if (window.history.length > 1) {
          router.back();
        } else {
          router.push("/");
        }
      }}
      className="inline-flex h-9 cursor-pointer items-center gap-1.5 justify-self-start rounded-full border border-current/40 px-4 text-[10px] font-semibold tracking-[0.14em] uppercase transition-colors hover:bg-black/5 active:scale-95 md:text-[11px] md:tracking-[0.2em]"
    >
      <span aria-hidden="true">←</span> Back
    </button>
  );
}
