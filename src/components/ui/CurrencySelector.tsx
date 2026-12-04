"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRexa } from "@/components/providers/RexaProvider";
import { SUPPORTED_CURRENCIES } from "@/lib/rexacloud-data";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";

export function BrushUnderlineSvg({ className = "" }: { className?: string }) {
  return (
    <motion.svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1418 125"
      className={`absolute left-0 -bottom-2 w-full text-icon-text-primary pointer-events-none ${className}`}
      initial={{ opacity: 0, pathLength: 0 }}
      animate={{ opacity: 1, pathLength: 1 }}
      transition={{ duration: 1, delay: 0.4 }}
    >
      <path
        d="M1412.29 72.17c-11.04-5.78-20.07-14.33-85.46-25.24-22.37-3.63-44.69-7.56-67.07-11.04-167.11-22.06-181.65-21.24-304.94-30.56C888.78 1.39 822.57 1.1 756.44 0c-46.63-.11-93.27 1.56-139.89 2.5C365.5 13.55 452.86 7.68 277.94 23.15 202.57 33.32 127.38 45.01 52.07 55.69c-11.23 2.41-22.63 4.17-33.71 7.22C6.1 66.33 5.64 66.19 3.89 67.79c-7.99 5.78-2.98 20.14 8.72 17.5 33.99-9.47 32.28-8.57 178.06-29.66 4.26 4.48 7.29 3.38 18.42 3.11 13.19-.32 26.38-.53 39.56-1.12 53.51-3.81 106.88-9.62 160.36-13.95 18.41-1.3 36.8-3.12 55.21-4.7 23.21-1.16 46.43-2.29 69.65-3.4 120.28-2.16 85.46-3.13 234.65-1.52 23.42.99 1.57-.18 125.72 6.9 96.61 8.88 200.92 27.94 295.42 46.12 40.87 7.91 116.67 23.2 156.31 36.78 3.81 1.05 8.28-.27 10.51-3.58 3.17-3.72 2.66-9.7-.78-13.13-17.89-5.85-44.19-12.09-63.67-16.56l26.16 3.28c23.02 3.13 46.28 3.92 69.34 6.75 10.8.96 25.43 1.81 34.34-4.39 2.26-1.54 4.86-2.75 6.21-5.27 2.76-4.59 1.13-11.06-3.59-13.68ZM925.4 23.77c37.64 1.4 153.99 10.85 196.64 14.94 45.95 5.51 91.89 11.03 137.76 17.19 24.25 4.77 74.13 11.21 101.72 18.14-11.87-1.15-23.77-1.97-35.65-3.06-133.46-15.9-266.8-33.02-400.47-47.21Z"
        fill="currentColor"
      />
    </motion.svg>
  );
}

export function CountryFlagSvg({
  code,
  className = "h-4 w-6 rounded-sm",
}: {
  code: string;
  className?: string;
}) {
  const upper = code.toUpperCase();
  if (upper === "DE") {
    return (
      <svg viewBox="0 0 5 3" className={`inline-block overflow-hidden flex-shrink-0 ${className}`}>
        <rect width="5" height="3" fill="#000" />
        <rect width="5" height="2" y="1" fill="#D00" />
        <rect width="5" height="1" y="2" fill="#FFCE00" />
      </svg>
    );
  }
  if (upper === "SG") {
    return (
      <svg viewBox="0 0 6 4" className={`inline-block overflow-hidden flex-shrink-0 ${className}`}>
        <rect width="6" height="2" fill="#EF3340" />
        <rect width="6" height="2" y="2" fill="#FFF" />
        <circle cx="1.4" cy="1" r="0.65" fill="#FFF" />
        <circle cx="1.65" cy="1" r="0.55" fill="#EF3340" />
      </svg>
    );
  }
  if (upper === "NL") {
    return (
      <svg viewBox="0 0 9 6" className={`inline-block overflow-hidden flex-shrink-0 ${className}`}>
        <rect width="9" height="2" fill="#AE1C28" />
        <rect width="9" height="2" y="2" fill="#FFF" />
        <rect width="9" height="2" y="4" fill="#21468B" />
      </svg>
    );
  }
  // Default US Flag SVG
  return (
    <svg viewBox="0 0 19 10" className={`inline-block overflow-hidden flex-shrink-0 ${className}`}>
      <rect width="19" height="10" fill="#B22234" />
      <path
        d="M0,1.54H19M0,3.08H19M0,4.62H19M0,6.15H19M0,7.69H19M0,9.23H19"
        stroke="#FFF"
        strokeWidth="0.77"
      />
      <rect width="7.6" height="5.38" fill="#3C3B6E" />
    </svg>
  );
}

export function BlurredFlagBackdrop({ code }: { code: string }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
    >
      <CountryFlagSvg
        code={code}
        className="absolute inset-0 h-full w-full scale-150 blur-md opacity-55"
      />
    </span>
  );
}

export function CurrencySelector({ className = "" }: { className?: string }) {
  const { selectedCurrency, setSelectedCurrency } = useRexa();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <div ref={ref} className={`relative flex justify-end ${className}`}>
      <div className="relative w-fit">
        <motion.button
          type="button"
          onClick={() => setOpen((v) => !v)}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="flex items-center justify-between gap-2 w-fit border border-primary rounded-3xl px-3.5 sm:px-4 py-2 transition-all duration-300 backdrop-blur-sm bg-white/30 dark:bg-white/[0.03] text-gray-900 dark:text-white text-sm font-medium cursor-pointer hover:border-secondary"
        >
          <span>
            {selectedCurrency.symbol} {selectedCurrency.code}
          </span>
          <motion.div
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
          >
            <ChevronDown className="w-4 h-4" />
          </motion.div>
        </motion.button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.18 }}
            className="absolute top-full mt-2 right-0 w-56 backdrop-blur-xl bg-white/95 dark:bg-[#101218]/95 border border-primary rounded-3xl z-[100] overflow-hidden shadow-2xl"
          >
            {SUPPORTED_CURRENCIES.map((c, idx) => (
              <motion.button
                key={c.code}
                type="button"
                onClick={() => {
                  setSelectedCurrency(c);
                  setOpen(false);
                }}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0, transition: { delay: 0.03 * idx } }}
                className={`w-full px-4 py-2.5 text-left text-xs sm:text-sm hover:bg-blue-500/10 transition-colors duration-200 flex items-center justify-between ${
                  selectedCurrency.code === c.code
                    ? "icon-text-primary font-semibold bg-blue-500/5"
                    : "text-gray-800 dark:text-gray-200"
                }`}
              >
                <span>
                  {c.symbol} {c.code} — {c.name}
                </span>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
