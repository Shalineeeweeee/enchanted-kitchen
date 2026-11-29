
"use client";

import { useState } from "react";
import MochiPanel from "./MochiPanel";

export default function MochiCompanion() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-[200]">
      {open && (
        <MochiPanel onClose={() => setOpen(false)} />
      )}

      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-label={open ? "Close Mochi" : "Open Mochi"}
        aria-expanded={open}
        className="group relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-amber-200/80 bg-gradient-to-br from-purple-500 via-purple-800 to-[#29142f] text-3xl shadow-[0_0_20px_rgba(190,120,255,0.45),inset_0_0_12px_rgba(255,255,255,0.2)] transition duration-300 hover:scale-110 hover:shadow-[0_0_35px_rgba(220,160,255,0.75)]"
      >
        <span className="animate-pulse drop-shadow-[0_0_10px_rgba(255,220,150,0.9)]">
          🐈
        </span>

        <span className="absolute -right-1 -top-1 h-4 w-4 rounded-full border-2 border-[#291923] bg-amber-300 shadow-[0_0_10px_rgba(255,210,100,0.8)]" />
      </button>
    </div>
  );
}
