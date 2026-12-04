"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Server,
  Play,
  Square,
  RotateCw,
  Terminal,
  Shield,
  CreditCard,
  MessageSquare,
  Plus,
  Send,
  Cpu,
  HardDrive,
  Activity,
  RefreshCw,
  LogIn,
  LogOut,
  FileText,
  XCircle,
  BadgeCheck,
  AlertCircle,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useRexa } from "@/components/providers/RexaProvider";
import { CountryFlagSvg } from "@/components/ui/CurrencySelector";

interface ServerRecord {
  id: number;
  instanceId: string;
  name: string;
  hostname: string;
  category: string;
  planCode: string;
  panelType: string;
  osOrSoftware: string;
  location: string;
  countryCode: string;
  ipAddress: string | null;
  ipv6Address: string | null;
  status: string;
  cpuSpecs: string;
  ramSpecs: string;
  storageSpecs: string;
  bandwidthSpecs: string;
  cpuLoadPercent: number;
  ramUsedPercent: number;
  ddosMitigationPps: number;
  priceMonthly: number;
  ownerEmail: string;
  provider: string;
  providerRef: string | null;
}

interface OrderRecord {
  id: number;
  orderNumber: string;
  planCode: string;
  planName: string;
  category: string;
  location: string;
  osOrSoftware: string;
  hostname: string;
  billingCycle: string;
  couponCode: string | null;
  discountAmount: number;
  totalAmount: number;
  paymentMethod: string;
  status: string;
  currency: string;
  provisionedInstanceId: string | null;
  createdAt: string;
}

interface TicketRecord {
  id: number;
  ticketNumber: string;
  subject: string;
  department: string;
  priority: string;
  status: string;
  instanceId: string | null;
  messages: Array<{ sender: "user" | "support"; author: string; text: string; timestamp: string }>;
}

export default function ClientAreaPage() {
  const { convertPrice, openOrderModal, sessionUser, sessionLoading, refreshSession, signOut } = useRexa();
  const [unauthenticated, setUnauthenticated] = useState(false);
  const [banner, setBanner] = useState<{ kind: "ok" | "error" | "info"; text: string } | null>(null);
  const [payingOrder, setPayingOrder] = useState<string | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<OrderRecord | null>(null);

  // Inline auth form state (shown when no session exists)
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<"servers" | "billing" | "tickets">("servers");
  const [servers, setServers] = useState<ServerRecord[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [tickets, setTickets] = useState<TicketRecord[]>([]);
  const [selectedServerId, setSelectedServerId] = useState<string>("");
  const [loadingAction, setLoadingAction] = useState<string | null>(null);

  // Interactive Shell State
  const [shellInput, setShellInput] = useState("");
  const [shellLogs, setShellLogs] = useState<string[]>([
    "RexaCloud Demo Console (browser-local simulation).",
    "No command typed here is sent to your hypervisor, panel, or container.",
    "Values shown (CPU, pps, status) come from the database record, not a live probe.",
    "Type 'help' to list simulated commands.",
  ]);

  // New Ticket Form
  const [newTicketSubject, setNewTicketSubject] = useState("");
  const [newTicketDept, setNewTicketDept] = useState("Technical Support");
  const [newTicketMessage, setNewTicketMessage] = useState("");
  const [replyInputs, setReplyInputs] = useState<Record<string, string>>({});

  const fetchAll = useCallback(async () => {
    const [srvRes, ordRes, tktRes] = await Promise.all([
      fetch("/api/servers", { credentials: "same-origin" }),
      fetch("/api/orders", { credentials: "same-origin" }),
      fetch("/api/tickets", { credentials: "same-origin" }),
    ]);
    const srvData = await srvRes.json().catch(() => ({}));
    const ordData = await ordRes.json().catch(() => ({}));
    const tktData = await tktRes.json().catch(() => ({}));

    if (srvRes.status === 401 || ordRes.status === 401 || tktRes.status === 401) {
      setUnauthenticated(true);
      setServers([]);
      setOrders([]);
      setTickets([]);
      return;
    }
    setUnauthenticated(false);
    if (srvData.servers) {
      setServers(srvData.servers);
      setSelectedServerId(
        (prev) => prev || srvData.servers[0]?.instanceId || ""
      );
    }
    if (ordData.orders) setOrders(ordData.orders);
    if (tktData.tickets) setTickets(tktData.tickets);
  }, []);

  useEffect(() => {
    if (sessionLoading) return;
    let cancelled = false;
    (async () => {
      if (!sessionUser) {
        if (!cancelled) setUnauthenticated(true);
        return;
      }
      await fetchAll();
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchAll, sessionUser, sessionLoading]);

  const activeServer =
    servers.find((s) => s.instanceId === selectedServerId) || servers[0];

  const handleServerAction = async (instanceId: string, action: string) => {
    setLoadingAction(`${instanceId}-${action}`);
    setBanner(null);
    try {
      const res = await fetch("/api/servers", {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ instanceId, action }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setUnauthenticated(true);
        return;
      }
      if (!res.ok || data.status !== "ok") {
        const msg = data.message ?? `Action '${action}' was not applied.`;
        setBanner({ kind: "error", text: msg });
        setShellLogs((prev) => [...prev, `[DENIED] ${action.toUpperCase()} on ${instanceId}: ${msg}`]);
        return;
      }
      setServers((prev) =>
        prev.map((srv) => (srv.instanceId === instanceId ? data.server : srv))
      );
      const prefix = data.simulated ? "[SIMULATED]" : "[PROVIDER]";
      setShellLogs((prev) => [
        ...prev,
        `${prefix} '${action.toUpperCase()}' on ${instanceId} -> status=${data.server.status.toUpperCase()}${
          data.simulated ? " (no real infrastructure was changed)" : ""
        }`,
      ]);
      if (data.simulated) {
        setBanner({
          kind: "info",
          text: "REXA_PROVIDER=simulated — the power action was simulated and no real infrastructure was changed.",
        });
      }
    } finally {
      setLoadingAction(null);
    }
  };

  const handlePayOrder = async (orderNumber: string, mode: "simulate_payment" | "admin_confirm") => {
    setPayingOrder(orderNumber);
    setBanner(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderNumber)}/pay`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: mode }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setUnauthenticated(true);
        return;
      }
      if (!res.ok || data.status !== "ok") {
        setBanner({ kind: "error", text: data.message ?? "Payment could not be completed." });
        return;
      }
      setBanner({
        kind: data.simulated ? "info" : "ok",
        text: `${data.message ?? "Payment recorded."} (order ${data.orderNumber}, status ${data.orderStatus})`,
      });
      await fetchAll();
    } finally {
      setPayingOrder(null);
    }
  };

  const handleCancelOrder = async (orderNumber: string) => {
    setPayingOrder(orderNumber);
    setBanner(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderNumber)}/cancel`, {
        method: "POST",
        credentials: "same-origin",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.status !== "ok") {
        setBanner({ kind: "error", text: data.message ?? "Order could not be cancelled." });
        return;
      }
      setBanner({ kind: "ok", text: `Order ${orderNumber} cancelled before payment.` });
      await fetchAll();
    } finally {
      setPayingOrder(null);
    }
  };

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
        setAuthError(data.message ?? "Authentication failed.");
        return;
      }
      setAuthPassword("");
      await refreshSession();
      setUnauthenticated(false);
      await fetchAll();
    } catch {
      setAuthError("Network error. Please try again.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleRunShellCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = shellInput.trim();
    if (!cmd || !activeServer) return;
    setShellInput("");

    let response = `root@${activeServer.hostname}:~# ${cmd}\n`;
    if (cmd === "help") {
      response +=
        "Available commands: status, neofetch, ddos, tps, ip, reboot";
    } else if (cmd === "neofetch") {
      response += `OS: ${activeServer.osOrSoftware}\nHost: RexaCloud ${activeServer.panelType}\nCPU: ${activeServer.cpuSpecs}\nRAM: ${activeServer.ramSpecs} (${activeServer.ramUsedPercent}% used)\nIPv4: ${activeServer.ipAddress}`;
    } else if (cmd === "ddos") {
      response += `RexaShield XDP Status: CLEAN | Scrubbed PPS: ${activeServer.ddosMitigationPps.toLocaleString()} pps | Latency overhead: 0.14ms`;
    } else if (cmd === "tps" || cmd === "status") {
      response += `Node Status: ${activeServer.status.toUpperCase()} | TPS: 20.00 | CPU Load: ${activeServer.cpuLoadPercent}% | Memory: ${activeServer.ramUsedPercent}%`;
    } else {
      response += `Executed '${cmd}' on ${activeServer.instanceId} (${activeServer.ipAddress}) — Exit code 0`;
    }
    setShellLogs((prev) => [...prev, ...response.split("\n")]);
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTicketSubject.trim() || !newTicketMessage.trim()) return;
    setBanner(null);
    const res = await fetch("/api/tickets", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subject: newTicketSubject,
        department: newTicketDept,
        message: newTicketMessage,
        instanceId: activeServer?.instanceId || null,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) {
      setUnauthenticated(true);
      return;
    }
    if (data.ticket) {
      setTickets((prev) => [data.ticket, ...prev]);
      setNewTicketSubject("");
      setNewTicketMessage("");
      setBanner({ kind: "ok", text: `Ticket ${data.ticket.ticketNumber} opened.` });
    } else {
      setBanner({ kind: "error", text: data.message ?? "Could not open the ticket." });
    }
  };

  const handleReplyTicket = async (ticketNumber: string) => {
    const text = replyInputs[ticketNumber]?.trim();
    if (!text) return;
    const res = await fetch("/api/tickets", {
      method: "PATCH",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticketNumber, replyText: text }),
    });
    const data = await res.json().catch(() => ({}));
    if (data.ticket) {
      setTickets((prev) =>
        prev.map((t) => (t.ticketNumber === ticketNumber ? data.ticket : t))
      );
      setReplyInputs((prev) => ({ ...prev, [ticketNumber]: "" }));
    } else {
      setBanner({ kind: "error", text: data.message ?? "Reply failed." });
    }
  };

  if (sessionLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0a0b0f]">
        <Navbar />
        <div className="pt-40 pb-40 text-center text-sm text-gray-500 dark:text-gray-400 orbitron-font">
          Checking your session…
        </div>
      </div>
    );
  }

  if (unauthenticated || !sessionUser) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0a0b0f] transition-colors duration-300">
        <Navbar />
        <div className="pt-36 pb-24 px-4 sm:px-6 lg:px-8 max-w-md mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-tl-2xl rounded-br-2xl mb-4 button-primary">
            <LogIn className="w-3.5 h-3.5" />
            <span className="text-xs font-semibold orbitron-font">REXACLOUD CLIENT AREA</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white orbitron-font mb-2">
            Sign in to your <span className="icon-text-primary">Cloud Space</span>
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
            Servers, invoices and support tickets are tied to your account. Demo logins:{" "}
            <span className="font-mono">demo@rexacloud.io / RexaDemo!2026</span> (customer) ·{" "}
            <span className="font-mono">admin@rexacloud.io / RexaAdmin!2026</span> (admin).
          </p>

          <form
            onSubmit={handleAuthSubmit}
            className="p-6 rounded-2xl border border-primary bg-white/30 dark:bg-white/[0.03] space-y-4"
          >
            {authMode === "signup" && (
              <div>
                <label className="block text-xs text-gray-500 mb-1">Name</label>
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
              <label className="block text-xs text-gray-500 mb-1">Email</label>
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
              <label className="block text-xs text-gray-500 mb-1">Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-primary bg-white dark:bg-[#161822] text-sm"
                autoComplete={authMode === "login" ? "current-password" : "new-password"}
              />
            </div>
            {authError && (
              <p className="text-xs text-red-500 bg-red-500/10 border border-red-500/30 rounded-xl px-3 py-2">
                {authError}
              </p>
            )}
            <button
              type="submit"
              disabled={authBusy}
              className="orbitron-font w-full button-primary text-button-primary py-3 rounded-xl font-semibold text-sm disabled:opacity-50"
            >
              {authBusy ? "Please wait…" : authMode === "login" ? "Sign In" : "Create Account"}
            </button>
            <p className="text-xs text-center text-gray-500 dark:text-gray-400">
              {authMode === "login" ? "No account yet?" : "Already registered?"}{" "}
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
          </form>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0b0f] transition-colors duration-300">
      <Navbar />

      <div className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-tl-2xl rounded-br-2xl mb-3 button-primary">
              <span className="text-xs font-semibold orbitron-font">
                REXACLOUD CLIENT SPACE &amp; CONTROL PANEL
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white orbitron-font">
              Cloud &amp; Game <span className="icon-text-primary">Infrastructure</span>
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
              Manage your KVM VPS, Dedicated VDS, Bare Metal nodes, Pterodactyl Game Servers, Orders, and 24/7 Support Tickets.
            </p>
          </div>

          <div className="flex flex-col items-end gap-2">
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1.5 rounded-lg border border-primary text-gray-500 dark:text-gray-400 hover:border-secondary max-w-[240px] truncate"
              title={`Sign out ${sessionUser.email}`}
            >
              <LogOut className="w-3.5 h-3.5 flex-shrink-0" />
              {sessionUser.email}
            </button>
            {sessionUser.role === "admin" && (
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-amber-500/15 text-amber-500">
                Admin view — all customers
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                openOrderModal({
                  planCode: "PVPS3",
                  planName: "PVPS3 (AMD Ryzen 9)",
                  category: "vps",
                  priceNum: 14.9,
                  location: "Germany",
                  cpu: "2 Core(s) AMD Ryzen 9 9950X",
                  ram: "8 GB DDR5",
                  storage: "100 GB NVMe SSD",
                  bandwidth: "3 Terrabyte(s)",
                })
              }
              className="orbitron-font button-primary text-button-primary px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Deploy New Server</span>
            </button>
          </div>
        </div>

        {banner && (
          <div
            className={`mb-5 flex items-start gap-2 text-xs rounded-xl border px-4 py-3 ${
              banner.kind === "error"
                ? "border-red-500/40 bg-red-500/10 text-red-500"
                : banner.kind === "info"
                  ? "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                  : "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
            }`}
            role="status"
          >
            {banner.kind === "error" ? (
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            ) : (
              <BadgeCheck className="w-4 h-4 mt-0.5 flex-shrink-0" />
            )}
            <span>{banner.text}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 mb-8 border-b border-primary pb-4">
          {[
            { id: "servers", label: `Active Servers (${servers.length})`, icon: Server },
            { id: "billing", label: `Orders & Invoices (${orders.length})`, icon: CreditCard },
            { id: "tickets", label: `24/7 Support Tickets (${tickets.length})`, icon: MessageSquare },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as "servers" | "billing" | "tickets")}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold orbitron-font transition-all cursor-pointer ${
                  active
                    ? "button-primary text-button-primary shadow-md"
                    : "border border-primary bg-white/20 dark:bg-white/[0.03] text-gray-700 dark:text-gray-300 hover:border-secondary"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: ACTIVE SERVERS & LIVE CONTROL PANEL */}
        {activeTab === "servers" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Server Selector List */}
            <div className="lg:col-span-4 space-y-3">
              {servers.length === 0 && (
                <div className="p-6 rounded-2xl border border-dashed border-primary text-center text-xs text-gray-500 dark:text-gray-400">
                  No servers yet. Place an order — provisioning completes after payment verification.
                </div>
              )}
              {servers.map((srv) => {
                const isSelected = activeServer?.instanceId === srv.instanceId;
                return (
                  <div
                    key={srv.instanceId}
                    onClick={() => setSelectedServerId(srv.instanceId)}
                    className={`cursor-pointer p-4 rounded-2xl border transition-all duration-200 ${
                      isSelected
                        ? "border-secondary hover-gradient shadow-md"
                        : "border-primary bg-white/20 dark:bg-white/[0.02] hover:border-secondary"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] font-mono text-gray-400">
                        {srv.instanceId}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          srv.status === "running"
                            ? "bg-emerald-500/15 text-emerald-500"
                            : "bg-red-500/15 text-red-400"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            srv.status === "running" ? "bg-emerald-500 animate-pulse" : "bg-red-500"
                          }`}
                        />
                        {srv.status}
                      </span>
                    </div>
                    <h3 className="font-bold text-gray-900 dark:text-white text-sm truncate orbitron-font">
                      {srv.name}
                    </h3>
                    <div className="flex items-center justify-between mt-2 text-[10px] text-gray-400">
                      <span className="uppercase tracking-wide">provider: {srv.provider}</span>
                      {srv.provider === "simulated" && (
                        <span className="font-bold text-amber-500">SIMULATED</span>
                      )}
                      {srv.provider === "seed" && <span className="text-gray-500">DEMO DATA</span>}
                    </div>
                    <div className="flex items-center justify-between mt-1 text-xs text-gray-500 dark:text-gray-400">
                      <span className="flex items-center gap-1.5">
                        <CountryFlagSvg code={srv.countryCode} className="w-4 h-3" />
                        {srv.location}
                      </span>
                      <span className="font-mono">{srv.ipAddress ?? "IP pending provider"}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Active Server Control & Shell Console */}
            {activeServer && (
              <div className="lg:col-span-8 space-y-6">
                <motion.div
                  key={activeServer.instanceId}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-6 rounded-2xl border border-secondary bg-white/30 dark:bg-white/[0.03] backdrop-blur-sm"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-primary">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2.5 py-0.5 rounded-md button-primary text-[10px] font-bold uppercase orbitron-font">
                          {activeServer.panelType}
                        </span>
                        <span className="text-xs font-mono text-gray-400">
                          {activeServer.hostname}
                        </span>
                      </div>
                      <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white orbitron-font">
                        {activeServer.name}
                      </h2>
                    </div>

                    {/* Power Action Buttons */}
                    {activeServer.status === "awaiting_provider" && (
                      <div className="w-full mb-3 text-[11px] text-amber-500 bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2">
                        This instance is paid and queued but no infrastructure provider is configured (status{" "}
                        <span className="font-mono">awaiting_provider</span>). Power actions will be denied until a
                        provider is configured, and no IP is assigned yet.
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={loadingAction !== null}
                        onClick={() => handleServerAction(activeServer.instanceId, "start")}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        Start
                      </button>
                      <button
                        type="button"
                        disabled={loadingAction !== null}
                        onClick={() => handleServerAction(activeServer.instanceId, "restart")}
                        className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                        Restart
                      </button>
                      <button
                        type="button"
                        disabled={loadingAction !== null}
                        onClick={() => handleServerAction(activeServer.instanceId, "stop")}
                        className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Square className="w-3.5 h-3.5" />
                        Stop
                      </button>
                      <button
                        type="button"
                        disabled={loadingAction !== null}
                        onClick={() =>
                          handleServerAction(activeServer.instanceId, "mitigate_ddos")
                        }
                        className="px-3.5 py-2 rounded-xl border border-secondary text-xs font-semibold flex items-center gap-1.5 icon-text-primary hover:hover-gradient cursor-pointer"
                      >
                        <Shield className="w-3.5 h-3.5" />
                        Scrub DDoS
                      </button>
                    </div>
                  </div>

                  {/* Telemetry Metrics Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-5">
                    <div className="p-3.5 rounded-xl border border-primary bg-white/40 dark:bg-black/20">
                      <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                        <span>CPU Load</span>
                        <Cpu className="w-4 h-4 icon-primary" />
                      </div>
                      <p className="text-xl font-bold orbitron-font text-gray-900 dark:text-white">
                        {activeServer.cpuLoadPercent}%
                      </p>
                      <p className="text-[11px] text-gray-500 truncate mt-0.5">
                        {activeServer.cpuSpecs}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl border border-primary bg-white/40 dark:bg-black/20">
                      <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                        <span>Memory Usage</span>
                        <Activity className="w-4 h-4 icon-primary" />
                      </div>
                      <p className="text-xl font-bold orbitron-font text-gray-900 dark:text-white">
                        {activeServer.ramUsedPercent}%
                      </p>
                      <p className="text-[11px] text-gray-500 truncate mt-0.5">
                        {activeServer.ramSpecs}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl border border-primary bg-white/40 dark:bg-black/20">
                      <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                        <span>NVMe Storage</span>
                        <HardDrive className="w-4 h-4 icon-primary" />
                      </div>
                      <p className="text-sm font-bold text-gray-900 dark:text-white truncate mt-1">
                        {activeServer.storageSpecs}
                      </p>
                      <p className="text-[11px] text-gray-500 truncate mt-1">
                        OS: {activeServer.osOrSoftware}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl border border-primary bg-white/40 dark:bg-black/20">
                      <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                        <span>DDoS Scrubbed</span>
                        <Shield className="w-4 h-4 text-emerald-500" />
                      </div>
                      <p className="text-lg font-bold font-mono text-emerald-500">
                        {activeServer.ddosMitigationPps.toLocaleString()} pps
                      </p>
                      <p className="text-[11px] text-gray-500 truncate mt-0.5">
                        IPv4: {activeServer.ipAddress}
                      </p>
                    </div>
                  </div>

                  {/* Interactive KVM / Pterodactyl Web Shell */}
                  <div className="rounded-xl border border-primary bg-[#090b10] p-4 font-mono text-xs text-gray-200">
                    <div className="flex items-center justify-between pb-2 mb-3 border-b border-white/10">
                      <div className="flex items-center gap-2">
                        <Terminal className="w-4 h-4 icon-primary" />
                        <span className="font-semibold text-white">
                          RexaCloud Demo Shell — {activeServer.hostname} ({activeServer.ipAddress ?? "no IP assigned"})
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wide">
                        Simulated console — no live session
                      </span>
                    </div>

                    <div className="space-y-1 max-h-48 overflow-y-auto mb-3 text-[11px] leading-relaxed">
                      {shellLogs.map((line, i) => (
                        <div key={i} className="text-gray-300">
                          {line}
                        </div>
                      ))}
                    </div>

                    <form onSubmit={handleRunShellCommand} className="flex gap-2">
                      <span className="text-emerald-400 self-center">root@rexa:~#</span>
                      <input
                        type="text"
                        value={shellInput}
                        onChange={(e) => setShellInput(e.target.value)}
                        placeholder="Type command (neofetch, status, ddos, tps, help)..."
                        className="flex-1 bg-transparent text-white focus:outline-none text-xs"
                      />
                      <button
                        type="submit"
                        className="px-3 py-1 rounded button-primary text-white text-xs font-sans font-medium cursor-pointer"
                      >
                        Execute
                      </button>
                    </form>
                  </div>
                </motion.div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ORDERS & INVOICES */}
        {activeTab === "billing" && invoiceOrder && (
          <div className="mb-6 rounded-2xl border border-secondary bg-white dark:bg-[#11131c] p-6 print:shadow-none" id="invoice-print">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold orbitron-font text-gray-900 dark:text-white">
                  Invoice {invoiceOrder.orderNumber}
                </h3>
                <p className="text-[11px] text-gray-500">RexaCloud — billed to {sessionUser.email}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-lg border border-primary text-xs font-semibold hover:border-secondary"
                >
                  Print / Save PDF
                </button>
                <button
                  type="button"
                  onClick={() => setInvoiceOrder(null)}
                  className="px-3 py-1.5 rounded-lg border border-primary text-xs font-semibold hover:border-secondary"
                  aria-label="Close invoice"
                >
                  Close
                </button>
              </div>
            </div>
            <table className="w-full text-xs mb-4">
              <thead className="text-[10px] uppercase text-gray-500 dark:text-gray-400">
                <tr className="border-b border-primary">
                  <th className="text-left py-2">Item</th>
                  <th className="text-left py-2">Cycle</th>
                  <th className="text-left py-2">Hostname</th>
                  <th className="text-right py-2">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-primary/50">
                  <td className="py-2">
                    {invoiceOrder.planName}{" "}
                    <span className="text-gray-400 font-mono">({invoiceOrder.planCode})</span>
                  </td>
                  <td className="py-2 uppercase">{invoiceOrder.billingCycle}</td>
                  <td className="py-2 font-mono">{invoiceOrder.hostname}</td>
                  <td className="py-2 text-right font-mono">
                    {invoiceOrder.totalAmount.toFixed(2)} {invoiceOrder.currency}
                  </td>
                </tr>
              </tbody>
            </table>
            <div className="flex justify-end">
              <div className="text-xs space-y-1 w-56">
                <div className="flex justify-between">
                  <span className="text-gray-500">Discount</span>
                  <span className="font-mono">-{invoiceOrder.discountAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t border-primary pt-1">
                  <span className="font-bold">Total</span>
                  <span className="font-bold font-mono orbitron-font">
                    {invoiceOrder.totalAmount.toFixed(2)} {invoiceOrder.currency}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Payment method</span>
                  <span className="uppercase">{invoiceOrder.paymentMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Status</span>
                  <span className="uppercase font-semibold">{invoiceOrder.status}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "billing" && (
          <div className="rounded-2xl border border-primary bg-white/20 dark:bg-white/[0.02] overflow-hidden">
            <div className="p-5 border-b border-primary flex items-center justify-between">
              <h2 className="text-lg font-bold orbitron-font text-gray-900 dark:text-white">
                Order &amp; Invoice Ledger
              </h2>
              <button
                type="button"
                onClick={fetchAll}
                className="inline-flex items-center gap-1.5 text-xs icon-text-primary cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase bg-gray-100/70 dark:bg-white/[0.04] text-gray-500 dark:text-gray-400 orbitron-font">
                  <tr>
                    <th className="px-4 py-3">Order #</th>
                    <th className="px-4 py-3">Plan &amp; Hostname</th>
                    <th className="px-4 py-3">Location / OS</th>
                    <th className="px-4 py-3">Coupon</th>
                    <th className="px-4 py-3">Total</th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200/50 dark:divide-white/10">
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-xs text-gray-500">
                        No orders yet. Deploy a server or game instance to see your invoices here.
                      </td>
                    </tr>
                  )}
                  {orders.map((ord) => (
                    <tr key={ord.orderNumber}>
                      <td className="px-4 py-3.5 font-mono font-bold icon-text-primary">
                        {ord.orderNumber}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-gray-900 dark:text-white">
                          {ord.planName}
                        </div>
                        <div className="text-xs text-gray-500 font-mono">{ord.hostname}</div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-gray-600 dark:text-gray-300">
                        <div>{ord.location}</div>
                        <div className="text-gray-400">{ord.osOrSoftware}</div>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-mono">
                        {ord.couponCode ? (
                          <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500 font-bold">
                            {ord.couponCode} (-{ord.discountAmount.toFixed(2)} {ord.currency})
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-4 py-3.5 font-bold orbitron-font">
                        {ord.totalAmount.toFixed(2)} {ord.currency}
                      </td>
                      <td className="px-4 py-3.5 uppercase text-xs font-semibold">
                        {ord.paymentMethod}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                            ord.status === "provisioned" || ord.status === "paid"
                              ? "bg-emerald-500/15 text-emerald-500"
                              : ord.status === "pending_payment"
                                ? "bg-amber-500/15 text-amber-500"
                                : ord.status === "cancelled" || ord.status === "refunded"
                                  ? "bg-red-500/15 text-red-400"
                                  : "bg-gray-500/15 text-gray-400"
                          }`}
                        >
                          {ord.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setInvoiceOrder(ord)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-primary text-[10px] font-semibold hover:border-secondary"
                          >
                            <FileText className="w-3 h-3" />
                            Invoice
                          </button>
                          {ord.status === "pending_payment" && (
                            <>
                              <button
                                type="button"
                                disabled={payingOrder === ord.orderNumber}
                                onClick={() => handlePayOrder(ord.orderNumber, "simulate_payment")}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-semibold disabled:opacity-50"
                                title="Demo payment capture (requires REXA_PSP=simulated on the server)"
                              >
                                <CreditCard className="w-3 h-3" />
                                Pay (Demo)
                              </button>
                              {sessionUser.role === "admin" && (
                                <button
                                  type="button"
                                  disabled={payingOrder === ord.orderNumber}
                                  onClick={() => handlePayOrder(ord.orderNumber, "admin_confirm")}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-semibold disabled:opacity-50"
                                >
                                  <BadgeCheck className="w-3 h-3" />
                                  Confirm (Admin)
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={payingOrder === ord.orderNumber}
                                onClick={() => handleCancelOrder(ord.orderNumber)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-red-500/50 text-red-400 text-[10px] font-semibold hover:bg-red-500/10 disabled:opacity-50"
                              >
                                <XCircle className="w-3 h-3" />
                                Cancel
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: 24/7 SUPPORT TICKETS */}
        {activeTab === "tickets" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Create Ticket Form */}
            <div className="lg:col-span-4">
              <form
                onSubmit={handleCreateTicket}
                className="p-5 rounded-2xl border border-primary bg-white/20 dark:bg-white/[0.02] space-y-4"
              >
                <h3 className="text-base font-bold orbitron-font text-gray-900 dark:text-white">
                  Open 24/7 Support Ticket
                </h3>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Subject</label>
                  <input
                    type="text"
                    required
                    value={newTicketSubject}
                    onChange={(e) => setNewTicketSubject(e.target.value)}
                    placeholder="e.g., Custom Reverse DNS / PTR Record"
                    className="w-full px-3.5 py-2 rounded-xl border border-primary bg-white dark:bg-[#161822] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Department</label>
                  <select
                    value={newTicketDept}
                    onChange={(e) => setNewTicketDept(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-primary bg-white dark:bg-[#161822] text-sm"
                  >
                    <option value="Technical Support">Technical Support</option>
                    <option value="DDoS / Network NOC">DDoS / Network NOC</option>
                    <option value="Billing & Sales">Billing &amp; Sales</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Message</label>
                  <textarea
                    rows={4}
                    required
                    value={newTicketMessage}
                    onChange={(e) => setNewTicketMessage(e.target.value)}
                    placeholder="Describe your request..."
                    className="w-full px-3.5 py-2 rounded-xl border border-primary bg-white dark:bg-[#161822] text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="orbitron-font w-full button-primary text-button-primary py-2.5 rounded-xl text-sm font-medium cursor-pointer"
                >
                  Submit Ticket
                </button>
              </form>
            </div>

            {/* Ticket Threads */}
            <div className="lg:col-span-8 space-y-4">
              {tickets.length === 0 && (
                <div className="p-8 rounded-2xl border border-dashed border-primary text-center text-xs text-gray-500 dark:text-gray-400">
                  No tickets yet. Open one on the left — our engineers reply during business hours.
                </div>
              )}
              {tickets.map((tkt) => (
                <div
                  key={tkt.ticketNumber}
                  className="p-5 rounded-2xl border border-primary bg-white/20 dark:bg-white/[0.02]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-primary">
                    <div>
                      <span className="text-xs font-mono icon-text-primary font-bold mr-2">
                        {tkt.ticketNumber}
                      </span>
                      <span className="font-bold text-gray-900 dark:text-white orbitron-font text-sm">
                        {tkt.subject}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="px-2.5 py-0.5 rounded-full border border-primary text-gray-500">
                        {tkt.department}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 font-semibold">
                        {tkt.status}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3 mb-4">
                    {tkt.messages.map((msg, i) => (
                      <div
                        key={i}
                        className={`p-3.5 rounded-xl text-xs ${
                          msg.sender === "support"
                            ? "border border-secondary hover-gradient"
                            : "border border-primary bg-white/40 dark:bg-white/5"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1 font-semibold">
                          <span
                            className={
                              msg.sender === "support"
                                ? "icon-text-primary"
                                : "text-gray-900 dark:text-white"
                            }
                          >
                            {msg.author}
                          </span>
                          <span className="text-[10px] text-gray-400">{msg.timestamp}</span>
                        </div>
                        <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                          {msg.text}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={replyInputs[tkt.ticketNumber] || ""}
                      onChange={(e) =>
                        setReplyInputs((prev) => ({
                          ...prev,
                          [tkt.ticketNumber]: e.target.value,
                        }))
                      }
                      placeholder="Write a reply to NOC engineer..."
                      className="flex-1 px-3.5 py-2 rounded-xl border border-primary bg-white dark:bg-[#161822] text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleReplyTicket(tkt.ticketNumber)}
                      className="px-4 py-2 rounded-xl button-primary text-button-primary text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Reply
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
