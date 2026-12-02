"use client";

import { useState } from "react";
import { LinkItem } from "@/data/profile";

interface Props {
  link: LinkItem;
  initialCount: number;
}

export default function LinkCard({ link, initialCount }: Props) {
  const [count, setCount] = useState(initialCount);

  const handleClick = async () => {
    setCount((prev) => prev + 1);
    try {
      await fetch("/api/click", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ linkId: link.id }),
      });
    } catch {
      // 클릭 수 저장 실패 시 UI에는 이미 반영됨
    }
    window.open(link.url, "_blank", "noopener,noreferrer");
  };

  return (
    <button
      onClick={handleClick}
      className="w-full flex items-center justify-between px-5 py-4
        bg-white/50 backdrop-blur-md border border-white/70 rounded-2xl
        shadow-sm hover:bg-white/65 hover:shadow-md
        active:scale-[0.98] transition-all duration-200 group"
    >
      <div className="flex items-center gap-3">
        {link.icon && (
          <span className="text-xl w-8 text-center">{link.icon}</span>
        )}
        <span className="font-medium text-gray-700 group-hover:text-gray-900 transition-colors duration-150">
          {link.label}
        </span>
      </div>
      <span className="text-xs text-gray-400/80">{count > 0 ? `${count}회` : ""}</span>
    </button>
  );
}
