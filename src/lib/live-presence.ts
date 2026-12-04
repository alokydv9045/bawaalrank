export interface LiveVisitorPing {
  visitorHash: string;
  regionSlug: string;
  page: string;
  lastSeenAt: number;
}

export interface LiveActivityEvent {
  id: string;
  type: "VOTE" | "SUBMISSION" | "BATTLE";
  label: string;
  regionSlug: string;
  timestamp: string;
}

const ACTIVE_TTL_MS = 60_000;
const visitors = new Map<string, LiveVisitorPing>();
const recentEvents: LiveActivityEvent[] = [];

export function recordVisitorHeartbeat(
  visitorHash: string,
  regionSlug: string,
  page: string
) {
  const now = Date.now();
  visitors.set(visitorHash, { visitorHash, regionSlug, page, lastSeenAt: now });
  pruneExpired(now);
}

export function recordLiveActivity(event: Omit<LiveActivityEvent, "id" | "timestamp">) {
  recentEvents.unshift({
    ...event,
    id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
  });
  if (recentEvents.length > 25) {
    recentEvents.length = 25;
  }
}

export function getLiveSnapshot(regionFilter = "all") {
  const now = Date.now();
  pruneExpired(now);

  const activeList = Array.from(visitors.values());
  const filteredVisitors =
    regionFilter === "all"
      ? activeList
      : activeList.filter((v) => v.regionSlug === regionFilter);

  const byRegion: Record<string, number> = {};
  for (const v of activeList) {
    byRegion[v.regionSlug] = (byRegion[v.regionSlug] ?? 0) + 1;
  }

  const events =
    regionFilter === "all"
      ? recentEvents.slice(0, 8)
      : recentEvents.filter((e) => e.regionSlug === regionFilter).slice(0, 8);

  return {
    activeUsers: Math.max(filteredVisitors.length, 1),
    totalActiveUsers: Math.max(activeList.length, 1),
    byRegion,
    recentEvents: events,
    updatedAt: new Date(now).toISOString(),
  };
}

function pruneExpired(now: number) {
  for (const [key, val] of visitors.entries()) {
    if (now - val.lastSeenAt > ACTIVE_TTL_MS) {
      visitors.delete(key);
    }
  }
}
