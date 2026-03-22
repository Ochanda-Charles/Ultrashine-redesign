"use client";

import { useState, useEffect, useCallback } from "react";
import {
  MessageCircle,
  Phone,
  Mail,
  Check,
  X,
  Loader2,
  LogIn,
  RefreshCw,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

// ─── Types ──────────────────────────────────────────────────────────────────

interface Lead {
  rowIndex: number;
  date: string;
  time: string;
  channel: string;
  sourcePage: string;
  serviceContext: string;
  device: string;
  customerName: string;
  converted: string;
  serviceBooked: string;
  dealValue: string;
  notes: string;
}

type FilterStatus = "all" | "pending" | "converted" | "not-converted";

// ─── Constants ──────────────────────────────────────────────────────────────

const CHANNEL_ICONS: Record<string, React.ReactNode> = {
  WhatsApp: <MessageCircle className="h-4 w-4" />,
  Phone: <Phone className="h-4 w-4" />,
  Email: <Mail className="h-4 w-4" />,
};

const CHANNEL_COLORS: Record<string, string> = {
  WhatsApp: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  Phone: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  Email: "bg-amber-500/10 text-amber-400 border-amber-500/20",
};

const SERVICE_OPTIONS = [
  "Ceramic Coating",
  "PPF",
  "Vinyl Wrap",
  "Paint Correction",
  "Window Tinting",
  "Interior Detailing",
  "Full Detail",
  "Bodywork Repair",
  "Velocity Forged Wheels",
  "Other",
];

// ─── Login Screen ───────────────────────────────────────────────────────────

function LoginScreen({ onLogin }: { onLogin: (password: string) => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(false);

    // Test the password by making a request
    const res = await fetch("/api/admin/leads", {
      headers: { Authorization: `Bearer ${password}` },
    });

    setLoading(false);
    if (res.ok) {
      onLogin(password);
    } else {
      setError(true);
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-charcoal-900 px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-2xl border border-charcoal-700 bg-charcoal-800 p-6"
      >
        <div className="mb-6 text-center">
          <h1 className="font-display text-xl font-bold text-white">
            Ultra<span className="text-brand-400">shine</span> Leads
          </h1>
          <p className="mt-1 text-sm text-charcoal-400">
            Enter password to access the dashboard
          </p>
        </div>

        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          className="w-full rounded-xl border border-charcoal-600 bg-charcoal-700 px-4 py-3 text-white placeholder-charcoal-400 outline-none focus:border-brand-400"
          autoFocus
        />

        {error && (
          <p className="mt-2 text-sm text-red-400">Incorrect password</p>
        )}

        <button
          type="submit"
          disabled={loading || !password}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 px-4 py-3 font-semibold text-white transition-colors hover:bg-brand-400 disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <LogIn className="h-4 w-4" />
          )}
          Sign In
        </button>
      </form>
    </div>
  );
}

// ─── Lead Card ──────────────────────────────────────────────────────────────

function LeadCard({
  lead,
  token,
  onUpdate,
}: {
  lead: Lead;
  token: string;
  onUpdate: () => void;
}) {
  const [expanded, setExpanded] = useState(lead.converted === "Pending");
  const [saving, setSaving] = useState(false);
  const [customerName, setCustomerName] = useState(lead.customerName);
  const [serviceBooked, setServiceBooked] = useState(lead.serviceBooked);
  const [dealValue, setDealValue] = useState(lead.dealValue);
  const [notes, setNotes] = useState(lead.notes);

  const isPending = lead.converted === "Pending";
  const isConverted = lead.converted === "Yes";

  const statusColor = isPending
    ? "border-l-amber-400"
    : isConverted
      ? "border-l-emerald-400"
      : "border-l-red-400";

  const save = useCallback(
    async (converted: string) => {
      setSaving(true);
      try {
        await fetch("/api/admin/leads", {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            rowIndex: lead.rowIndex,
            customerName,
            converted,
            serviceBooked,
            dealValue,
            notes,
          }),
        });
        onUpdate();
      } finally {
        setSaving(false);
      }
    },
    [token, lead.rowIndex, customerName, serviceBooked, dealValue, notes, onUpdate],
  );

  const channelColor =
    CHANNEL_COLORS[lead.channel] ||
    "bg-charcoal-700/50 text-charcoal-300 border-charcoal-600";

  return (
    <div
      className={`rounded-xl border border-charcoal-700 bg-charcoal-800 border-l-4 ${statusColor} overflow-hidden`}
    >
      {/* Header — always visible */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center gap-3 px-4 py-3 text-left"
      >
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${channelColor}`}
        >
          {CHANNEL_ICONS[lead.channel] || (
            <MessageCircle className="h-4 w-4" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-white">
              {lead.serviceContext || lead.sourcePage || lead.channel}
            </span>
            {!isPending && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  isConverted
                    ? "bg-emerald-500/10 text-emerald-400"
                    : "bg-red-500/10 text-red-400"
                }`}
              >
                {isConverted ? "Converted" : "Lost"}
              </span>
            )}
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-xs text-charcoal-400">
            <span>{lead.date}</span>
            <span>{lead.time}</span>
            <span className="capitalize">{lead.device}</span>
          </div>
        </div>

        {lead.dealValue && (
          <span className="text-sm font-semibold text-emerald-400">
            KES {Number(lead.dealValue).toLocaleString()}
          </span>
        )}

        {expanded ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-charcoal-400" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-charcoal-400" />
        )}
      </button>

      {/* Expanded content */}
      {expanded && (
        <div className="border-t border-charcoal-700 px-4 pb-4 pt-3">
          {/* Info row */}
          <div className="mb-3 flex flex-wrap gap-2 text-xs">
            <span className="rounded-md bg-charcoal-700 px-2 py-1 text-charcoal-300">
              {lead.channel}
            </span>
            <span className="rounded-md bg-charcoal-700 px-2 py-1 text-charcoal-300">
              /{lead.sourcePage}
            </span>
            {lead.serviceContext && (
              <span className="rounded-md bg-brand-500/10 px-2 py-1 text-brand-400">
                {lead.serviceContext}
              </span>
            )}
          </div>

          {/* Editable fields */}
          <div className="space-y-3">
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Customer name"
              className="w-full rounded-lg border border-charcoal-600 bg-charcoal-700 px-3 py-2 text-sm text-white placeholder-charcoal-400 outline-none focus:border-brand-400"
            />

            <select
              value={serviceBooked}
              onChange={(e) => setServiceBooked(e.target.value)}
              className="w-full rounded-lg border border-charcoal-600 bg-charcoal-700 px-3 py-2 text-sm text-white outline-none focus:border-brand-400"
            >
              <option value="">Service booked...</option>
              {SERVICE_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-charcoal-400">
                KES
              </span>
              <input
                type="number"
                value={dealValue}
                onChange={(e) => setDealValue(e.target.value)}
                placeholder="0"
                className="w-full rounded-lg border border-charcoal-600 bg-charcoal-700 py-2 pl-12 pr-3 text-sm text-white placeholder-charcoal-400 outline-none focus:border-brand-400"
              />
            </div>

            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notes (optional)"
              className="w-full rounded-lg border border-charcoal-600 bg-charcoal-700 px-3 py-2 text-sm text-white placeholder-charcoal-400 outline-none focus:border-brand-400"
            />
          </div>

          {/* Action buttons */}
          <div className="mt-4 flex gap-2">
            <button
              onClick={() => save("Yes")}
              disabled={saving}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Check className="h-4 w-4" />
              )}
              Converted
            </button>
            <button
              onClick={() => save("No")}
              disabled={saving}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-charcoal-600 py-2.5 text-sm font-semibold text-charcoal-300 transition-colors hover:bg-charcoal-700 disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <X className="h-4 w-4" />
              )}
              Not Converted
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Stats Bar ──────────────────────────────────────────────────────────────

function StatsBar({ leads }: { leads: Lead[] }) {
  const pending = leads.filter((l) => l.converted === "Pending").length;
  const converted = leads.filter((l) => l.converted === "Yes").length;
  const totalRevenue = leads
    .filter((l) => l.converted === "Yes" && l.dealValue)
    .reduce((sum, l) => sum + (Number(l.dealValue) || 0), 0);

  return (
    <div className="grid grid-cols-3 gap-2">
      <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-center">
        <p className="text-lg font-bold text-amber-400">{pending}</p>
        <p className="text-[10px] uppercase tracking-wider text-charcoal-400">
          Pending
        </p>
      </div>
      <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-center">
        <p className="text-lg font-bold text-emerald-400">{converted}</p>
        <p className="text-[10px] uppercase tracking-wider text-charcoal-400">
          Converted
        </p>
      </div>
      <div className="rounded-xl border border-brand-500/20 bg-brand-500/5 p-3 text-center">
        <p className="text-lg font-bold text-brand-400">
          {totalRevenue > 0 ? `${(totalRevenue / 1000).toFixed(0)}K` : "0"}
        </p>
        <p className="text-[10px] uppercase tracking-wider text-charcoal-400">
          Revenue
        </p>
      </div>
    </div>
  );
}

// ─── Main Dashboard ─────────────────────────────────────────────────────────

export function LeadsDashboard() {
  const [token, setToken] = useState<string | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<FilterStatus>("pending");

  const fetchLeads = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/leads", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setLeads(data.leads);
      }
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const handleLogin = (password: string) => {
    setToken(password);
    // Save to sessionStorage so refreshing doesn't log out
    try {
      sessionStorage.setItem("admin_token", password);
    } catch {
      // ignore
    }
  };

  // Restore session on mount
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("admin_token");
      if (saved) setToken(saved);
    } catch {
      // ignore
    }
  }, []);

  if (!token) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  const filteredLeads = leads.filter((lead) => {
    if (filter === "all") return true;
    if (filter === "pending") return lead.converted === "Pending";
    if (filter === "converted") return lead.converted === "Yes";
    if (filter === "not-converted") return lead.converted === "No";
    return true;
  });

  const filterButtons: { label: string; value: FilterStatus; count: number }[] =
    [
      { label: "Pending", value: "pending", count: leads.filter((l) => l.converted === "Pending").length },
      { label: "All", value: "all", count: leads.length },
      { label: "Won", value: "converted", count: leads.filter((l) => l.converted === "Yes").length },
      { label: "Lost", value: "not-converted", count: leads.filter((l) => l.converted === "No").length },
    ];

  return (
    <div className="min-h-dvh bg-charcoal-900">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-charcoal-800 bg-charcoal-900/95 px-4 py-3 backdrop-blur-sm">
        <div className="mx-auto flex max-w-lg items-center justify-between">
          <h1 className="font-display text-lg font-bold text-white">
            Ultra<span className="text-brand-400">shine</span>{" "}
            <span className="text-charcoal-400 font-normal">Leads</span>
          </h1>
          <button
            onClick={fetchLeads}
            disabled={loading}
            className="rounded-lg p-2 text-charcoal-400 transition-colors hover:bg-charcoal-800 hover:text-white"
          >
            <RefreshCw
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-lg px-4 py-4">
        {/* Stats */}
        <StatsBar leads={leads} />

        {/* Filter tabs */}
        <div className="mt-4 flex gap-1 rounded-xl bg-charcoal-800 p-1">
          {filterButtons.map((btn) => (
            <button
              key={btn.value}
              onClick={() => setFilter(btn.value)}
              className={`flex-1 rounded-lg px-2 py-2 text-xs font-medium transition-colors ${
                filter === btn.value
                  ? "bg-charcoal-700 text-white"
                  : "text-charcoal-400 hover:text-charcoal-200"
              }`}
            >
              {btn.label}
              {btn.count > 0 && (
                <span className="ml-1 text-[10px] opacity-60">
                  {btn.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Lead cards */}
        <div className="mt-4 space-y-3">
          {loading && leads.length === 0 && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-charcoal-400" />
            </div>
          )}

          {!loading && filteredLeads.length === 0 && (
            <div className="py-12 text-center text-sm text-charcoal-400">
              {filter === "pending"
                ? "No pending leads — all caught up!"
                : "No leads match this filter."}
            </div>
          )}

          {filteredLeads.map((lead) => (
            <LeadCard
              key={`${lead.rowIndex}-${lead.converted}`}
              lead={lead}
              token={token}
              onUpdate={fetchLeads}
            />
          ))}
        </div>
      </main>
    </div>
  );
}
