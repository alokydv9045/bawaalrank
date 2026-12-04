"use client";

import { useQuery } from "@tanstack/react-query";
import { Activity, Users } from "lucide-react";
import { motion } from "motion/react";

interface LivePulseBarProps {
  region?: string;
  page?: string;
}

export function LivePulseBar({ region = "all", page = "/" }: LivePulseBarProps) {
  const { data } = useQuery({
    queryKey: ["live-pulse", region, page],
    queryFn: async () => {
      const params = new URLSearchParams({ region, page });
      const res = await fetch(`/api/v1/live?${params.toString()}`);
      if (!res.ok) throw new Error("Live pulse unavailable");
      return res.json() as Promise<{
        success: boolean;
        data: {
          activeUsers: number;
          totalActiveUsers: number;
          recentEvents: Array<{ id: string; label: string; regionSlug: string }>;
        };
      }>;
    },
    refetchInterval: 8000,
  });

  const activeUsers = data?.data?.activeUsers ?? 1;
  const latestEvent = data?.data?.recentEvents?.[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      className="inline-flex flex-wrap items-center gap-2 sm:gap-3 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-[#09090B] text-[#FBBF24] border-2 border-[#09090B] shadow-[3px_3px_0px_#F59E0B] text-[11px] sm:text-xs font-mono font-bold max-w-full"
    >
      <span className="inline-flex items-center gap-1.5">
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FBBF24] opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#F59E0B]" />
        </span>
        <Users className="w-3.5 h-3.5" />
        <span>
          {activeUsers} Live {region === "all" ? "on BawaalRank" : `in ${region}`}
        </span>
      </span>

      {latestEvent && (
        <span className="inline-flex items-center gap-1 text-[#FFFBEB] border-l border-[#FBBF24]/30 pl-3">
          <Activity className="w-3.5 h-3.5 text-[#F59E0B]" />
          {latestEvent.label}
        </span>
      )}
    </motion.div>
  );
}
