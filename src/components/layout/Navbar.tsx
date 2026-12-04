"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Cloud,
  Server,
  Gamepad2,
  FileText,
  Shield,
  User,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Sun,
  Moon,
  Check,
  Cpu,
  HardDrive,
  Terminal,
  Bot,
  Globe,
} from "lucide-react";
import { useRexa } from "@/components/providers/RexaProvider";
import { GAMES_CONFIG } from "@/lib/rexacloud-data";

function ConfettiCanvas({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = [
      "#3b82f6",
      "#60a5fa",
      "#22c55e",
      "#eab308",
      "#ec4899",
      "#a855f7",
      "#ef4444",
      "#14b8a6",
    ];
    const pieces = Array.from({ length: 160 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height * 0.5,
      w: 6 + Math.random() * 10,
      h: 6 + Math.random() * 10,
      vx: -3 + Math.random() * 6,
      vy: 2 + Math.random() * 6,
      angle: Math.random() * Math.PI * 2,
      spin: -0.15 + Math.random() * 0.3,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08;
        p.angle += p.spin;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [active]);

  if (!active) return null;
  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[10000] pointer-events-none"
    />
  );
}

export function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme, language, setLanguage } = useRexa();
  const [showBanner, setShowBanner] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSubmenu, setMobileSubmenu] = useState<Record<string, boolean>>({});
  const [gamesHover, setGamesHover] = useState(false);
  const [couponCopiedModal, setCouponCopiedModal] = useState(false);
  const [confettiRunning, setConfettiRunning] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 0);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleCopyCoupon = useCallback(() => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText("WELCOME").catch(() => {});
    }
    setConfettiRunning(true);
    setCouponCopiedModal(true);
  }, []);

  const handleCloseCouponModal = useCallback(() => {
    setCouponCopiedModal(false);
    setTimeout(() => setConfettiRunning(false), 1200);
  }, []);

  const navItems = [
    {
      name: "Games",
      href: "/games",
      icon: Gamepad2,
      hasDropdown: true,
      dropdownType: "games" as const,
    },
    {
      name: "Cloud",
      href: "/vps",
      icon: Cloud,
      hasDropdown: false,
    },
    {
      name: "VDS",
      href: "/vds",
      icon: Cpu,
      hasDropdown: false,
    },
    {
      name: "Dedicated",
      href: "/dedicated",
      icon: Server,
      hasDropdown: false,
    },
    {
      name: "Discord Bot",
      href: "/discord",
      icon: Bot,
      hasDropdown: false,
    },
    {
      name: "WebHosting",
      href: "/webhosting",
      icon: HardDrive,
      hasDropdown: false,
    },
    {
      name: "REA + Ghidra",
      href: "/engineering",
      icon: Terminal,
      hasDropdown: false,
    },
    {
      name: "Legal",
      href: "/terms-of-services",
      icon: FileText,
      hasDropdown: true,
      dropdownType: "legal" as const,
      dropdownItems: [
        {
          name: "Terms of Service",
          href: "/terms-of-services",
          description: "Our service agreement and terms",
          icon: FileText,
        },
        {
          name: "Privacy Policy",
          href: "/privacy-policy",
          description: "How we protect your privacy",
          icon: Shield,
        },
      ],
    },
  ];

  return (
    <>
      <ConfettiCanvas active={confettiRunning} />

      {/* Coupon Copied Modal (Reference Module 55672) */}
      <AnimatePresence>
        {couponCopiedModal && (
          <motion.div
            className="fixed inset-0 z-[9999] flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div
              className="absolute backdrop-blur-sm bg-black/40 inset-0"
              onClick={handleCloseCouponModal}
            />
            <motion.div
              className="relative bg-white/90 dark:bg-black/80 backdrop-blur-md border border-secondary rounded-2xl p-8 max-w-sm mx-4 text-center shadow-2xl"
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300, duration: 0.4 }}
            >
              <motion.div
                className="flex justify-center mb-4"
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.15, type: "spring", damping: 20, stiffness: 300 }}
              >
                <div className="w-16 h-16 card-primary rounded-full flex items-center justify-center">
                  <Check className="w-8 h-8 icon-text-primary" />
                </div>
              </motion.div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2 orbitron-font">
                Coupon Code Copied!
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-6 text-sm">
                The coupon code <span className="font-mono font-bold icon-text-primary">WELCOME</span> has been copied to your clipboard.
              </p>
              <motion.button
                onClick={handleCloseCouponModal}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full button-primary text-button-primary px-6 py-3 rounded-lg font-semibold hover:hover-gradient border border-transparent hover:border-secondary transition-all duration-300 cursor-pointer"
              >
                Ok, Thank you!
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Backdrop Blur when hovering Games Dropdown (Reference Module 55672) */}
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-40 pointer-events-none backdrop-blur-xl transition-opacity duration-300 ${
          gamesHover ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Fixed Navigation Bar */}
      <header className="fixed top-0 left-0 right-0 z-50">
        {/* Top Promo Banner */}
        {showBanner && (
          <div
            className="relative text-white text-sm py-2.5 px-4 transition-colors duration-300"
            style={{ backgroundColor: "var(--button-primary)" }}
          >
            <div className="max-w-7xl mx-auto px-2 sm:px-4">
              <div className="flex items-center justify-between">
                <div className="flex-1 flex items-center justify-center space-x-2 sm:space-x-3">
                  <div className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xs font-bold">%</span>
                  </div>
                  <span className="text-xs sm:text-sm text-white font-medium">
                    Limited Time Offer: Save 10% on All RexaCloud VPS, VDS &amp; Game Servers
                  </span>
                  <button
                    onClick={handleCopyCoupon}
                    className="bg-white/20 hover:bg-white/30 px-2 sm:px-3 py-0.5 rounded text-xs font-bold transition-colors cursor-pointer whitespace-nowrap flex-shrink-0 text-white border border-white/30 hover:border-white/50"
                  >
                    WELCOME
                  </button>
                </div>
                <button
                  className="text-white hover:text-white/80 transition-colors flex-shrink-0 ml-2 cursor-pointer"
                  onClick={() => setShowBanner(false)}
                  aria-label="Close banner"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        <nav
          className={`bg-white/90 dark:bg-[#10121b]/75 backdrop-blur-md border-b border-gray-200/60 dark:border-white/10 transition-all duration-300 ${
            scrolled ? "shadow-lg shadow-black/5 dark:shadow-black/30" : ""
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between">
              {/* Brand Logo */}
              <Link href="/" className="flex items-center space-x-2.5 py-3 flex-shrink-0 group">
                <Image
                  src="/meta/Logo.png"
                  alt="RexaCloud Logo"
                  width={42}
                  height={42}
                  className="w-9 h-9 object-contain transition-transform duration-300 group-hover:scale-105"
                />
                <span className="text-lg sm:text-xl font-bold tracking-wider text-gray-900 dark:text-white orbitron-font">
                  REXA<span className="icon-text-primary">CLOUD</span>
                </span>
              </Link>

              {/* Desktop Navigation Links */}
              <div className="hidden lg:flex items-center space-x-0.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    item.href === "/games"
                      ? pathname.startsWith("/games") || pathname.startsWith("/minecraft")
                      : pathname === item.href;

                  if (item.hasDropdown) {
                    const isGames = item.dropdownType === "games";
                    return (
                      <div
                        key={item.name}
                        className="relative group"
                        onMouseEnter={isGames ? () => setGamesHover(true) : undefined}
                        onMouseLeave={isGames ? () => setGamesHover(false) : undefined}
                      >
                        <Link
                          href={item.href}
                          className={`px-3.5 py-5 text-xs xl:text-sm font-medium relative text-gray-700 dark:text-slate-200 hover:text-icon-text-primary dark:hover:text-icon-text-primary transition-colors flex items-center space-x-1.5 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[2px] after:bg-[var(--button-primary)] after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-300 after:origin-center hover:hover-gradient ${
                            isActive
                              ? "text-icon-text-primary dark:text-icon-text-primary after:scale-x-100 hover-gradient"
                              : ""
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span>{item.name}</span>
                          <ChevronDown className="w-3.5 h-3.5 opacity-60 transition-transform duration-300 group-hover:rotate-180" />
                        </Link>

                        {/* Mega-Dropdown Content */}
                        {isGames ? (
                          <div className="absolute top-full left-0 z-20 pt-2 opacity-0 invisible -translate-y-1 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-200 ease-out">
                            <div className="w-[620px] rounded-2xl border border-primary bg-white/95 dark:bg-[#101218]/90 backdrop-blur-xl shadow-2xl shadow-black/20 dark:shadow-black/60 overflow-hidden">
                              <div className="grid grid-cols-3 gap-2 px-3 py-3">
                                {GAMES_CONFIG.games.map((g) => (
                                  <Link
                                    key={g.id}
                                    href={`/games?game=${g.id}`}
                                    className="group/game relative block aspect-[16/10] rounded-xl border border-transparent hover:border-secondary overflow-hidden transition-colors duration-200"
                                  >
                                    <Image
                                      src={g.banner}
                                      alt={`${g.displayName} banner`}
                                      fill
                                      sizes="200px"
                                      className="dark:opacity-45 object-cover transition-transform duration-300 group-hover/game:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10 transition-colors duration-200 group-hover/game:via-black/20 group-hover/game:to-transparent" />
                                    <div className="absolute bottom-0 left-0 right-0 flex items-end justify-between gap-2 p-2.5">
                                      <div className="min-w-0">
                                        <h3 className="text-white text-sm font-semibold truncate">
                                          {g.displayName}
                                        </h3>
                                        <p className="mt-0.5 text-white/75 text-[10px] leading-snug line-clamp-2">
                                          {g.description}
                                        </p>
                                      </div>
                                      <Image
                                        src={g.icon}
                                        alt={g.displayName}
                                        width={36}
                                        height={36}
                                        className="rounded-md object-cover flex-shrink-0 mb-0.5"
                                      />
                                    </div>
                                  </Link>
                                ))}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="absolute top-full left-0 z-20 pt-2 opacity-0 invisible -translate-y-1 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-200 ease-out">
                            <div className="w-[300px] rounded-2xl border border-primary bg-white/95 dark:bg-[#101218]/90 backdrop-blur-xl shadow-2xl p-2 space-y-1">
                              {item.dropdownItems?.map((sub) => {
                                const SubIcon = sub.icon;
                                return (
                                  <Link
                                    key={sub.name}
                                    href={sub.href}
                                    className="flex items-start gap-3 rounded-xl p-3 border border-transparent hover:border-secondary hover:hover-gradient transition-all duration-200"
                                  >
                                    <span className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border border-primary bg-white/60 dark:bg-white/5">
                                      <SubIcon className="w-4 h-4 icon-primary" />
                                    </span>
                                    <span className="min-w-0">
                                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                                        {sub.name}
                                      </h3>
                                      <p className="mt-0.5 text-xs leading-relaxed text-gray-600 dark:text-gray-400">
                                        {sub.description}
                                      </p>
                                    </span>
                                  </Link>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`px-3.5 py-5 text-xs xl:text-sm font-medium relative text-gray-700 dark:text-slate-200 hover:text-icon-text-primary dark:hover:text-icon-text-primary transition-colors flex items-center space-x-1.5 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[2px] after:bg-[var(--button-primary)] after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-300 after:origin-center hover:hover-gradient ${
                        isActive
                          ? "text-icon-text-primary dark:text-icon-text-primary after:scale-x-100 hover-gradient"
                          : ""
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </div>

              {/* Right Utility Actions */}
              <div className="hidden lg:flex items-center space-x-2.5">
                {/* Language Indicator */}
                <button
                  type="button"
                  onClick={() =>
                    setLanguage(language === "en" ? "de" : language === "de" ? "fr" : "en")
                  }
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-primary text-xs font-medium text-gray-600 dark:text-gray-300 hover:border-secondary cursor-pointer"
                  title="Switch locale"
                >
                  <Globe className="w-3.5 h-3.5 icon-primary" />
                  <span className="uppercase">{language}</span>
                </button>

                {/* Theme Toggle */}
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-600 dark:text-gray-300 hover:text-icon-text-primary transition-colors cursor-pointer"
                  aria-label="Toggle theme"
                >
                  {theme === "light" ? (
                    <Moon className="h-4 w-4" />
                  ) : (
                    <Sun className="h-4 w-4" />
                  )}
                </button>

                {/* Client Space Button */}
                <Link
                  href="/client-area"
                  className="flex items-center space-x-2 button-primary text-button-primary border border-transparent px-4 py-2 rounded-lg orbitron-font text-xs sm:text-sm font-medium transition-all duration-300 hover:bg-[var(--hover-gradient)] hover:text-[var(--icon-text-primary)] hover:border-[var(--border-secondary)]"
                >
                  <User className="w-4 h-4" />
                  <span>CLIENT SPACE</span>
                </Link>
              </div>

              {/* Mobile Hamburger */}
              <div className="flex items-center py-2 lg:hidden ml-auto gap-2">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="p-2 rounded-md text-gray-600 dark:text-gray-300"
                  aria-label="Toggle theme"
                >
                  {theme === "light" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                </button>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((v) => !v)}
                  className="inline-flex items-center justify-center p-2 rounded-md text-icon-primary hover:text-icon-text-primary transition-colors"
                  aria-label="Toggle navigation menu"
                >
                  {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Drawer Menu */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="lg:hidden bg-white dark:bg-[#10121b] border-t border-gray-200 dark:border-gray-800 overflow-hidden"
              >
                <div className="px-4 py-3 space-y-2 max-h-[80vh] overflow-y-auto">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    if (item.hasDropdown && item.dropdownType === "games") {
                      const open = Boolean(mobileSubmenu.games);
                      return (
                        <div key={item.name} className="mb-2">
                          <div className="flex">
                            <Link
                              href={item.href}
                              onClick={() => setMobileMenuOpen(false)}
                              className="flex items-center space-x-3 flex-1 px-3 py-3 rounded-l-lg border border-primary border-r-0 text-gray-800 dark:text-gray-200"
                            >
                              <Icon className="w-5 h-5 icon-primary" />
                              <span className="font-medium">{item.name}</span>
                            </Link>
                            <button
                              type="button"
                              onClick={() =>
                                setMobileSubmenu((s) => ({ ...s, games: !s.games }))
                              }
                              className="px-3 py-3 rounded-r-lg border border-primary text-gray-700 dark:text-gray-200"
                            >
                              <ChevronRight
                                className={`w-4 h-4 transition-transform ${
                                  open ? "rotate-90" : ""
                                }`}
                              />
                            </button>
                          </div>
                          {open && (
                            <div className="grid grid-cols-2 gap-2 mt-2 pl-2">
                              {GAMES_CONFIG.games.map((g) => (
                                <Link
                                  key={g.id}
                                  href={`/games?game=${g.id}`}
                                  onClick={() => setMobileMenuOpen(false)}
                                  className="relative block aspect-[16/10] rounded-lg overflow-hidden border border-primary"
                                >
                                  <Image
                                    src={g.banner}
                                    alt={g.displayName}
                                    fill
                                    sizes="160px"
                                    className="object-cover"
                                  />
                                  <div className="absolute inset-0 bg-black/50" />
                                  <div className="absolute bottom-0 inset-x-0 p-2">
                                    <span className="text-white text-xs font-semibold">
                                      {g.displayName}
                                    </span>
                                  </div>
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    }
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center justify-between w-full px-3 py-3 rounded-lg transition-colors ${
                          isActive
                            ? "card-primary text-icon-text-primary border border-secondary"
                            : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800/40"
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <Icon className="w-5 h-5 icon-primary" />
                          <span className="font-medium">{item.name}</span>
                        </div>
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    );
                  })}

                  <div className="pt-3 border-t border-primary">
                    <Link
                      href="/client-area"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-center space-x-2 button-primary text-button-primary px-4 py-3 rounded-lg orbitron-font text-sm font-medium w-full"
                    >
                      <User className="w-4 h-4" />
                      <span>CLIENT SPACE</span>
                    </Link>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
      </header>
    </>
  );
}
