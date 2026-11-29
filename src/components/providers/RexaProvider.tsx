"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  ACCENT_COLORS,
  AccentColorPreset,
  CurrencyOption,
  SUPPORTED_CURRENCIES,
  OS_OPTIONS,
} from "@/lib/rexacloud-data";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  X,
  Server,
  Shield,
  CreditCard,
  Sparkles,
  ArrowRight,
  Cpu,
  HardDrive,
  Globe,
  Palette,
  Settings,
  Sun,
  Moon,
} from "lucide-react";
import { useRouter } from "next/navigation";

export interface OrderModalPayload {
  planCode: string;
  planName: string;
  category: string;
  priceNum: number;
  location?: string;
  cpu?: string;
  ram?: string;
  storage?: string;
  bandwidth?: string;
  osOrSoftware?: string;
}

interface RexaContextValue {
  theme: "dark" | "light";
  toggleTheme: () => void;
  accentColor: AccentColorPreset;
  setAccentColorByName: (name: string) => void;
  selectedCurrency: CurrencyOption;
  setSelectedCurrency: (c: CurrencyOption) => void;
  convertPrice: (priceInput: string | number) => string;
  featuresDesign: "bento" | "default";
  setFeaturesDesign: (d: "bento" | "default") => void;
  locationsVisual: "globe" | "map";
  setLocationsVisual: (v: "globe" | "map") => void;
  language: string;
  setLanguage: (l: string) => void;
  openOrderModal: (payload: OrderModalPayload) => void;
  closeOrderModal: () => void;
  sessionUser: SessionUser | null;
  sessionLoading: boolean;
  refreshSession: () => Promise<void>;
  signOut: () => Promise<void>;
}

export interface SessionUser {
  id: number;
  email: string;
  name: string;
  role: string;
}

const RexaContext = createContext<RexaContextValue | undefined>(undefined);

export function useRexa() {
  const ctx = useContext(RexaContext);
  if (!ctx) {
    throw new Error("useRexa must be used within RexaProvider");
  }
  return ctx;
}

export function RexaProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [accentColor, setAccentColor] = useState<AccentColorPreset>(ACCENT_COLORS[0]);
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyOption>(SUPPORTED_CURRENCIES[0]);
  const [liveRates, setLiveRates] = useState<Record<string, number>>({});
  const [featuresDesign, setFeaturesDesign] = useState<"bento" | "default">("bento");
  const [locationsVisual, setLocationsVisual] = useState<"globe" | "map">("globe");
  const [language, setLanguage] = useState<string>("en");
  const [customizerOpen, setCustomizerOpen] = useState(false);

  // Session (real auth)
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { credentials: "same-origin", cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setSessionUser(data.user ?? null);
      } else {
        setSessionUser(null);
      }
    } catch {
      setSessionUser(null);
    } finally {
      setSessionLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
    } catch {
      // best effort
    }
    setSessionUser(null);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/auth/me", { credentials: "same-origin", cache: "no-store" });
        if (cancelled) return;
        if (res.ok) {
          const data = await res.json();
          setSessionUser(data.user ?? null);
        } else {
          setSessionUser(null);
        }
      } catch {
        if (!cancelled) setSessionUser(null);
      } finally {
        if (!cancelled) setSessionLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Inline auth form (shown inside the checkout modal when signed out)
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError(null);
    try {
      const endpoint = authMode === "login" ? "/api/auth/login" : "/api/auth/signup";
      const res = await fetch(endpoint, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          authMode === "login"
            ? { email: authEmail, password: authPassword }
            : { name: authName, email: authEmail, password: authPassword }
        ),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.status !== "ok") {
        setAuthError(data.message ?? "Authentication failed. Please try again.");
        return;
      }
      setSessionUser(data.user ?? null);
      setAuthPassword("");
    } catch {
      setAuthError("Network error. Please try again.");
    } finally {
      setAuthBusy(false);
    }
  };

  // Order Modal State
  const [orderPayload, setOrderPayload] = useState<OrderModalPayload | null>(null);
  const [hostname, setHostname] = useState("node01.rexacloud.io");
  const [selectedLocation, setSelectedLocation] = useState("Germany");
  const [selectedOs, setSelectedOs] = useState("Ubuntu 24.04 LTS");
  const [billingCycle, setBillingCycle] = useState<"monthly" | "quarterly" | "annual">("monthly");
  const [couponInput, setCouponInput] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"card" | "paypal" | "crypto">("card");
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [orderSuccess, setOrderSuccess] = useState<{
    orderNumber: string;
    totalAmount: number;
    currency: string;
    orderStatus: string;
    message: string;
  } | null>(null);

  // Sync theme and accent CSS variables
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
      root.style.colorScheme = "dark";
    } else {
      root.classList.remove("dark");
      root.style.colorScheme = "light";
    }

    root.style.setProperty("--icon-primary", accentColor.hex);
    root.style.setProperty("--button-primary", accentColor.hex);
    root.style.setProperty("--text-secondary", accentColor.hex);
    root.style.setProperty("--icon-text-primary", accentColor.hex);
    root.style.setProperty(
      "--border-secondary",
      theme === "dark" ? accentColor.borderSecondaryDark : accentColor.borderSecondaryLight
    );
    root.style.setProperty(
      "--hover-gradient",
      `radial-gradient(50% 50% at 50% 100%, ${
        theme === "dark" ? accentColor.hoverRgbaDark : accentColor.hoverRgbaLight
      } 0%, transparent 100%)`
    );
  }, [theme, accentColor]);

  // Fetch live exchange rates with fallback
  useEffect(() => {
    (async () => {
      try {
        const cached = localStorage.getItem("rexacloud_fx_rates");
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed.rates && Date.now() - parsed.ts < 86400000) {
            setLiveRates(parsed.rates);
            return;
          }
        }
        const res = await fetch("https://open.er-api.com/v6/latest/USD");
        if (res.ok) {
          const data = await res.json();
          if (data?.rates) {
            setLiveRates(data.rates);
            localStorage.setItem(
              "rexacloud_fx_rates",
              JSON.stringify({ rates: data.rates, ts: Date.now() })
            );
          }
        }
      } catch {
        // Fallback rates in SUPPORTED_CURRENCIES are used automatically
      }
    })();
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const setAccentColorByName = useCallback((name: string) => {
    const found = ACCENT_COLORS.find((c) => c.name === name);
    if (found) setAccentColor(found);
  }, []);

  const convertPrice = useCallback(
    (priceInput: string | number) => {
      const numeric =
        typeof priceInput === "number"
          ? priceInput
          : parseFloat(String(priceInput).replace(/[^0-9.]/g, ""));
      if (isNaN(numeric)) return `${selectedCurrency.symbol}0.00`;
      const rate = liveRates[selectedCurrency.code] ?? selectedCurrency.rate;
      const converted = numeric * rate;
      if (selectedCurrency.code === "JPY") {
        return `${selectedCurrency.symbol}${Math.round(converted)}`;
      }
      return `${selectedCurrency.symbol}${converted.toFixed(2)}`;
    },
    [selectedCurrency, liveRates]
  );

  const openOrderModal = useCallback((payload: OrderModalPayload) => {
    setOrderPayload(payload);
    setOrderSuccess(null);
    setOrderError(null);
    setSelectedLocation(payload.location || "Germany");
    setSelectedOs(
      payload.osOrSoftware ||
        (payload.category === "minecraft" || payload.category === "game"
          ? "PaperMC 1.21.4 / Pterodactyl"
          : "Ubuntu 24.04 LTS")
    );
    setHostname(`${payload.planCode.toLowerCase()}.rexacloud.io`);
  }, []);

  const closeOrderModal = useCallback(() => {
    setOrderPayload(null);
    setOrderSuccess(null);
  }, []);

  const handleCompleteOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderPayload) return;
    if (!sessionUser) {
      setOrderError("Please sign in or create an account to place your order.");
      return;
    }
    setSubmittingOrder(true);
    setOrderError(null);
    try {
      // Server is the source of truth for pricing; the client sends only the
      // configuration choices (never a client-calculated total).
      const res = await fetch("/api/orders", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planCode: orderPayload.planCode,
          location: selectedLocation,
          osOrSoftware: selectedOs,
          hostname,
          billingCycle,
          couponCode: couponInput.trim() || undefined,
          currency: selectedCurrency.code,
          paymentMethod,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setSessionUser(null);
        setOrderError("Your session expired. Please sign in again.");
        return;
      }
      if (!res.ok || data.status !== "ok") {
        setOrderError(data.message ?? "Could not create your order. Please try again.");
        return;
      }
      setOrderSuccess({
        orderNumber: data.order.orderNumber,
        totalAmount: data.order.totalAmount,
        currency: data.order.currency,
        orderStatus: data.order.status,
        message:
          data.message ??
          "Order created. Complete payment verification to provision your service.",
      });
    } catch {
      setOrderError("Network error while creating your order. Please try again.");
    } finally {
      setSubmittingOrder(false);
    }
  };

  return (
    <RexaContext.Provider
      value={{
        theme,
        toggleTheme,
        accentColor,
        setAccentColorByName,
        selectedCurrency,
        setSelectedCurrency,
        convertPrice,
        featuresDesign,
        setFeaturesDesign,
        locationsVisual,
        setLocationsVisual,
        language,
        setLanguage,
        openOrderModal,
        closeOrderModal,
        sessionUser,
        sessionLoading,
        refreshSession,
        signOut,
      }}
    >
      {children}

      {/* Floating Bottom-Left Theme & Layout Switcher (Reference Module 63275 & 41635) */}
      <div className="fixed bottom-6 left-6 z-50">
        <AnimatePresence>
          {customizerOpen && (
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="mb-3 w-72 rounded-2xl border border-primary bg-white/95 dark:bg-[#101218]/95 backdrop-blur-xl p-4 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-primary">
                <div className="flex items-center gap-2">
                  <Palette className="w-4 h-4 icon-primary" />
                  <span className="text-xs font-bold uppercase tracking-wider orbitron-font text-gray-900 dark:text-white">
                    RexaCloud UI Studio
                  </span>
                </div>
                <button
                  onClick={() => setCustomizerOpen(false)}
                  className="text-gray-400 hover:text-gray-700 dark:hover:text-white"
                  aria-label="Close UI customizer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <span className="block text-gray-500 dark:text-gray-400 mb-1.5 font-medium">
                    Accent Color (8 Reference Presets)
                  </span>
                  <div className="grid grid-cols-4 gap-2">
                    {ACCENT_COLORS.map((c) => (
                      <button
                        key={c.name}
                        onClick={() => setAccentColorByName(c.name)}
                        className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg border text-[11px] font-medium capitalize transition-all ${
                          accentColor.name === c.name
                            ? "border-secondary bg-white/10 text-gray-900 dark:text-white shadow-sm"
                            : "border-primary text-gray-600 dark:text-gray-400 hover:border-secondary"
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{ backgroundColor: c.hex }}
                        />
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-gray-600 dark:text-gray-300 font-medium">Color Mode</span>
                  <button
                    onClick={toggleTheme}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-primary text-gray-800 dark:text-gray-200 hover:border-secondary"
                  >
                    {theme === "dark" ? <Moon className="w-3.5 h-3.5 icon-primary" /> : <Sun className="w-3.5 h-3.5 icon-primary" />}
                    <span className="capitalize">{theme}</span>
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-300 font-medium">Features Layout</span>
                  <div className="flex rounded-lg border border-primary overflow-hidden">
                    {(["bento", "default"] as const).map((mode) => (
                      <button
                        key={mode}
                        onClick={() => setFeaturesDesign(mode)}
                        className={`px-2.5 py-1 capitalize transition-colors ${
                          featuresDesign === mode
                            ? "button-primary text-button-primary"
                            : "text-gray-600 dark:text-gray-400"
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-300 font-medium">Locations Visual</span>
                  <div className="flex rounded-lg border border-primary overflow-hidden">
                    {(["globe", "map"] as const).map((vis) => (
                      <button
                        key={vis}
                        onClick={() => setLocationsVisual(vis)}
                        className={`px-2.5 py-1 capitalize transition-colors ${
                          locationsVisual === vis
                            ? "button-primary text-button-primary"
                            : "text-gray-600 dark:text-gray-400"
                        }`}
                      >
                        {vis}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={() => setCustomizerOpen((v) => !v)}
          className="w-11 h-11 rounded-full button-primary text-button-primary shadow-lg flex items-center justify-center hover:scale-105 transition-transform border border-white/20"
          aria-label="Open Theme & UI Preferences"
          title="Theme & Layout Preferences"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>

      {/* Global Instant Provisioning & Order Checkout Modal */}
      <AnimatePresence>
        {orderPayload && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9998] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ type: "spring", damping: 24, stiffness: 280 }}
              className="relative w-full max-w-2xl rounded-3xl border border-secondary bg-white dark:bg-[#10121b] p-6 sm:p-8 shadow-2xl text-gray-900 dark:text-white my-8"
            >
              <button
                onClick={closeOrderModal}
                className="absolute top-5 right-5 w-9 h-9 rounded-full border border-primary flex items-center justify-center text-gray-500 hover:text-gray-900 dark:hover:text-white"
                aria-label="Close checkout modal"
              >
                <X className="w-4 h-4" />
              </button>

              {orderSuccess ? (
                <div className="text-center py-6">
                  <div className="w-16 h-16 rounded-full card-primary border border-secondary flex items-center justify-center mx-auto mb-4">
                    <Check className="w-8 h-8 icon-primary" />
                  </div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-tl-xl rounded-br-xl button-primary text-xs mb-3 orbitron-font">
                    ORDER RECEIVED — PENDING PAYMENT
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold orbitron-font mb-2">
                    Order Created
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300 max-w-md mx-auto mb-6">
                    {orderSuccess.message} Your order is reserved while you complete payment
                    verification in the Client Area. Nothing is provisioned until payment clears.
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-left p-4 rounded-2xl border border-primary bg-gray-50 dark:bg-white/[0.03] mb-6">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-gray-400 block">
                        Order ID
                      </span>
                      <span className="font-mono text-sm font-bold icon-text-primary">
                        {orderSuccess.orderNumber}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-gray-400 block">
                        Status
                      </span>
                      <span className="font-mono text-sm font-semibold">
                        {orderSuccess.orderStatus}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-gray-400 block">
                        Total Due
                      </span>
                      <span className="orbitron-font text-sm font-bold">
                        {orderSuccess.totalAmount.toFixed(2)} {orderSuccess.currency}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <button
                      onClick={() => {
                        closeOrderModal();
                        router.push("/client-area");
                      }}
                      className="orbitron-font button-primary text-button-primary px-6 py-3 rounded-xl font-medium flex items-center justify-center gap-2"
                    >
                      <Server className="w-4 h-4" />
                      Open Client Area &amp; Pay Invoice
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={closeOrderModal}
                      className="px-6 py-3 rounded-xl border border-primary text-sm font-medium hover:border-secondary"
                    >
                      Continue Browsing
                    </button>
                  </div>
                </div>
              ) : !sessionUser ? (
                <form onSubmit={handleAuthSubmit} className="space-y-5">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-tl-xl rounded-br-xl button-primary text-xs mb-2 orbitron-font">
                      <Shield className="w-3.5 h-3.5" />
                      SIGN IN TO ORDER
                    </div>
                    <h3 className="text-2xl font-bold orbitron-font">
                      {authMode === "login" ? "Sign in to" : "Create account for"}{" "}
                      <span className="icon-text-primary">{orderPayload.planName}</span>
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Orders are tied to your RexaCloud account so invoices, provisioning and support stay linked.
                    </p>
                  </div>

                  {authMode === "signup" && (
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1.5">
                        Your Name
                      </label>
                      <input
                        type="text"
                        required
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-primary bg-white dark:bg-[#161822] text-sm"
                        autoComplete="name"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1.5">
                      Account Email
                    </label>
                    <input
                      type="email"
                      required
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-primary bg-white dark:bg-[#161822] text-sm"
                      autoComplete="email"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1.5">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-primary bg-white dark:bg-[#161822] text-sm"
                      autoComplete={authMode === "login" ? "current-password" : "new-password"}
                    />
                    {authMode === "signup" && (
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">Minimum 8 characters.</p>
                    )}
                  </div>
                  {authError && (
                    <p className="text-xs text-red-500 bg-red-500/10 border border-red-500/30 rounded-xl px-3 py-2">
                      {authError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={authBusy || sessionLoading}
                    className="orbitron-font w-full button-primary text-button-primary px-6 py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <Shield className="w-4 h-4" />
                    {authBusy ? "Please wait..." : authMode === "login" ? "Sign In & Continue" : "Create Account & Continue"}
                  </button>
                  <p className="text-xs text-center text-gray-500 dark:text-gray-400">
                    {authMode === "login" ? "No account yet?" : "Already have an account?"}{" "}
                    <button
                      type="button"
                      className="icon-text-primary font-semibold hover:underline"
                      onClick={() => {
                        setAuthMode(authMode === "login" ? "signup" : "login");
                        setAuthError(null);
                      }}
                    >
                      {authMode === "login" ? "Create one" : "Sign in instead"}
                    </button>
                  </p>
                  <p className="text-[10px] text-center text-gray-400 dark:text-gray-500">
                    Demo accounts: demo@rexacloud.io / RexaDemo!2026 (customer) · admin@rexacloud.io / RexaAdmin!2026 (admin)
                  </p>
                </form>
              ) : (
                <form onSubmit={handleCompleteOrder} className="space-y-5">
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-tl-xl rounded-br-xl button-primary text-xs orbitron-font">
                        <Sparkles className="w-3.5 h-3.5" />
                        REXACLOUD SECURE CHECKOUT
                      </div>
                      <button
                        type="button"
                        onClick={signOut}
                        title={`Sign out ${sessionUser.email}`}
                        className="text-[10px] font-mono px-2.5 py-1 rounded-lg border border-primary text-gray-500 dark:text-gray-400 hover:border-secondary hover:text-gray-700 dark:hover:text-white truncate max-w-[45%]"
                      >
                        {sessionUser.email} · sign out
                      </button>
                    </div>
                    <h3 className="text-2xl font-bold orbitron-font">
                      Configure &amp; Order{" "}
                      <span className="icon-text-primary">{orderPayload.planName}</span>
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Your server is provisioned automatically after payment is verified. Full root/panel access included.
                    </p>
                  </div>

                  {/* Hardware Summary Bar */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-2xl border border-primary bg-gray-50/80 dark:bg-white/[0.03]">
                    <div className="flex items-center gap-2">
                      <Cpu className="w-4 h-4 icon-primary flex-shrink-0" />
                      <div>
                        <span className="block text-[10px] uppercase text-gray-400">CPU</span>
                        <span className="text-xs font-bold">{orderPayload.cpu || "Ryzen 9 9950X"}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Server className="w-4 h-4 icon-primary flex-shrink-0" />
                      <div>
                        <span className="block text-[10px] uppercase text-gray-400">Memory</span>
                        <span className="text-xs font-bold">{orderPayload.ram || "8 GB DDR5"}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <HardDrive className="w-4 h-4 icon-primary flex-shrink-0" />
                      <div>
                        <span className="block text-[10px] uppercase text-gray-400">Storage</span>
                        <span className="text-xs font-bold">{orderPayload.storage || "100 GB NVMe"}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 icon-primary flex-shrink-0" />
                      <div>
                        <span className="block text-[10px] uppercase text-gray-400">Base Price</span>
                        <span className="text-xs font-bold orbitron-font icon-text-primary">
                          {convertPrice(orderPayload.priceNum)}/mo
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1.5">
                        1. Datacenter Location
                      </label>
                      <select
                        value={selectedLocation}
                        onChange={(e) => setSelectedLocation(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-primary bg-white dark:bg-[#161822] text-sm focus:outline-none focus:border-secondary"
                      >
                        <option value="USA (Dallas / Ashburn)">USA (Dallas / Ashburn)</option>
                        <option value="Germany (Frankfurt)">Germany (Frankfurt)</option>
                        <option value="Singapore (APAC)">Singapore (APAC)</option>
                        <option value="Netherlands (Amsterdam)">Netherlands (Amsterdam)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1.5">
                        2. Operating System / Image
                      </label>
                      <select
                        value={selectedOs}
                        onChange={(e) => setSelectedOs(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-primary bg-white dark:bg-[#161822] text-sm focus:outline-none focus:border-secondary"
                      >
                        {OS_OPTIONS.map((os) => (
                          <option key={os.id} value={`${os.name} ${os.version}`}>
                            {os.name} ({os.version})
                          </option>
                        ))}
                        <option value="Minecraft Paper 1.21.4 (Pterodactyl)">
                          Minecraft Paper 1.21.4 (Pterodactyl)
                        </option>
                        <option value="Proxmox VE 8.3 Hypervisor">Proxmox VE 8.3 Hypervisor</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1.5">
                        Server Hostname
                      </label>
                      <input
                        type="text"
                        required
                        pattern="[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+"
                        title="Valid hostname, e.g. node01.example.com"
                        value={hostname}
                        onChange={(e) => setHostname(e.target.value.toLowerCase())}
                        className="w-full px-3.5 py-2 rounded-xl border border-primary bg-white dark:bg-[#161822] text-sm"
                      />
                    </div>
                    <div className="flex flex-col justify-end">
                      <span className="block text-[10px] uppercase tracking-wide text-gray-400 mb-1">Billing To</span>
                      <span className="text-sm font-semibold truncate" title={sessionUser.email}>{sessionUser.name}</span>
                      <span className="text-[11px] font-mono text-gray-500 dark:text-gray-400 truncate">{sessionUser.email}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1.5">
                        Billing Cycle
                      </label>
                      <select
                        value={billingCycle}
                        onChange={(e) =>
                          setBillingCycle(e.target.value as "monthly" | "quarterly" | "annual")
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-primary bg-white dark:bg-[#161822] text-sm"
                      >
                        <option value="monthly">Monthly (Standard)</option>
                        <option value="quarterly">Quarterly (5% Off)</option>
                        <option value="annual">Annual (2 Months Free)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1.5">
                        Promo Coupon Code
                      </label>
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="WELCOME (10% Off)"
                        className="w-full px-3.5 py-2 rounded-xl border border-secondary hover-gradient text-sm font-mono uppercase"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1.5">
                        Payment Method
                      </label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(["card", "paypal", "crypto"] as const).map((pm) => (
                          <button
                            key={pm}
                            type="button"
                            onClick={() => setPaymentMethod(pm)}
                            className={`py-2 px-2 rounded-xl border text-xs font-semibold uppercase transition-all ${
                              paymentMethod === pm
                                ? "button-primary text-button-primary border-transparent"
                                : "border-primary text-gray-600 dark:text-gray-300"
                            }`}
                          >
                            {pm}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {orderError && (
                    <p className="text-xs text-red-500 bg-red-500/10 border border-red-500/30 rounded-xl px-3 py-2">
                      {orderError}
                    </p>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-primary">
                    <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                      <Shield className="w-4 h-4 icon-primary" />
                      <span>Provisioned after payment verification · 2.4 Tbps DDoS protection</span>
                    </div>
                    <button
                      type="submit"
                      disabled={submittingOrder}
                      className="orbitron-font button-primary text-button-primary px-6 py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-95 transition-all cursor-pointer disabled:opacity-50"
                    >
                      <CreditCard className="w-4 h-4" />
                      {submittingOrder ? "Creating Order..." : "Create Order & Get Invoice"}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </RexaContext.Provider>
  );
}
