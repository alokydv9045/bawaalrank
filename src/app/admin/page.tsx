"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Check, Eye, EyeOff, Lock, LogOut, RefreshCw, Shield, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { PageShell } from "@/components/layout/PageShell";

interface AdminSubmission {
  id: string;
  rawText: string;
  transliteration: string;
  meaning: string;
  languageSlug: string;
  regionSlug: string;
  status: string;
  createdAt?: string;
}

export default function AdminModerationPage() {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<AdminSubmission[]>([]);
  const queryClient = useQueryClient();

  const fetchQueue = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/admin/submissions");
      const json = await res.json();
      if (!res.ok || !json.success) {
        setUnlocked(false);
        return;
      }
      setUnlocked(true);
      setItems(json.data ?? []);
    } catch {
      toast.error("एडमिन क्यू लोड नहीं हो सकी");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/v1/admin/session");
        const json = await res.json();
        if (active && json?.data?.authenticated) {
          setUnlocked(true);
          await fetchQueue();
        }
      } catch {
        // Stay locked
      } finally {
        if (active) setCheckingSession(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [fetchQueue]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/v1/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.message || "गलत Username या Password");
        return;
      }
      setPassword("");
      setUnlocked(true);
      toast.success("Admin Login सफल!");
      await fetchQueue();
    } catch {
      toast.error("लॉगिन में नेटवर्क समस्या");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/v1/admin/session", { method: "DELETE" });
    setUnlocked(false);
    setItems([]);
    toast.info("Admin Logout हो गया");
  };

  const handleDecision = async (submissionId: string, decision: "APPROVED" | "REJECTED") => {
    try {
      const res = await fetch("/api/v1/admin/submissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId, decision }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.message || "एक्शन विफल रहा");
        return;
      }
      if (decision === "REJECTED") {
        setItems((prev) => prev.filter((item) => item.id !== submissionId));
      } else {
        setItems((prev) =>
          prev.map((item) =>
            item.id === submissionId ? { ...item, status: "APPROVED" } : item
          )
        );
      }
      toast.success(
        decision === "APPROVED" ? "शब्द स्वीकृत किया गया" : "शब्द हटाया गया (Rejected)"
      );
      await queryClient.invalidateQueries({ queryKey: ["leaderboards"] });
      await queryClient.invalidateQueries({ queryKey: ["home-top-terms"] });
      await queryClient.invalidateQueries({ queryKey: ["explore-india"] });
      await queryClient.invalidateQueries({ queryKey: ["battle-pool"] });
      await queryClient.invalidateQueries({ queryKey: ["compare-live-terms"] });
    } catch {
      toast.error("नेटवर्क त्रुटि");
    }
  };

  return (
    <PageShell>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-[#FEF3C7] border border-[#09090B] text-[#09090B]">
              <Shield className="w-3.5 h-3.5 text-[#B45309]" />
              BawaalRank Governance
            </span>
            <h1 className="font-display text-3xl font-extrabold text-[#09090B]">
              Admin Moderation Panel
            </h1>
          </div>

          {unlocked && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={fetchQueue}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-[#09090B] text-xs font-bold border-2 border-[#09090B] cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                Refresh
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#09090B] text-[#FBBF24] text-xs font-bold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            </div>
          )}
        </div>

        {checkingSession ? (
          <div className="h-48 rounded-2xl bg-[#FEF3C7] border-2 border-[#09090B]/20 animate-pulse" />
        ) : !unlocked ? (
          <form onSubmit={handleLogin} className="bawaal-card rounded-2xl p-6 sm:p-8 space-y-4 max-w-md mx-auto">
            <div className="flex items-center gap-2 text-base font-extrabold text-[#09090B]">
              <Lock className="w-5 h-5 text-[#B45309]" />
              Admin Login
            </div>

            <label className="space-y-1.5 block">
              <span className="font-mono text-xs font-bold uppercase text-[#09090B]">
                Username
              </span>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFBEB] border-2 border-[#09090B] text-sm font-bold text-[#09090B]"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="font-mono text-xs font-bold uppercase text-[#09090B]">
                Password
              </span>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter ADMIN_ACCESS_SECRET"
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-[#FFFBEB] border-2 border-[#09090B] text-sm font-mono text-[#09090B]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#52525B] cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full px-5 py-2.5 rounded-xl bg-[#F59E0B] text-[#09090B] font-extrabold text-sm border-2 border-[#09090B] shadow-[3px_3px_0px_#09090B] hover:bg-[#FBBF24] cursor-pointer"
            >
              {loading ? "Logging in..." : "Login to Admin Panel"}
            </button>
          </form>
        ) : items.length === 0 ? (
          <div className="bawaal-card rounded-2xl p-8 text-center space-y-2">
            <p className="font-display text-xl font-extrabold text-[#09090B]">
              कोई नया सबमिशन नहीं मिला!
            </p>
            <p className="text-sm text-[#52525B]">
              जब यूज़र्स /submit से नए शब्द जोड़ेंगे, तो वे यहाँ दिखेंगे।
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="bawaal-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-display text-xl font-extrabold text-[#09090B]">
                      {item.rawText} ({item.transliteration})
                    </p>
                    <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[#FEF3C7] border border-[#09090B]">
                      {item.status}
                    </span>
                  </div>
                  <p className="text-sm text-[#27272A]">{item.meaning}</p>
                  <p className="font-mono text-xs text-[#52525B]">
                    {item.languageSlug} • {item.regionSlug}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {item.status !== "APPROVED" && (
                    <button
                      type="button"
                      onClick={() => handleDecision(item.id, "APPROVED")}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#F59E0B] text-[#09090B] font-bold text-xs border-2 border-[#09090B] cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      Approve
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDecision(item.id, "REJECTED")}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#FEE2E2] text-[#09090B] font-bold text-xs border-2 border-[#09090B] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}
