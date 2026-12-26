import { events, tables, type AppSchema } from "@/src/livestore/schema";
import type { Store } from "@livestore/livestore";
import { getDeviceId } from "./device";

export type UserTier = "free" | "pro";

export interface UsageCheckResult {
  allowed: boolean;
  remaining: number;
  tier: UserTier;
}

export interface UsageStats {
  count: number;
  month: string;
  tier: UserTier;
}

const FREE_TIER_LIMIT = 3;

function getCurrentMonth(): string {
  let now = new Date();
  let year = now.getFullYear();
  let month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function getUsageId(deviceId: string, month: string): string {
  return `${deviceId}-${month}`;
}

function isValidTier(tier: string): tier is UserTier {
  return tier === "free" || tier === "pro";
}

function getOrCreateUser(
  store: Store<AppSchema>,
  deviceId: string
): { id: string; tier: UserTier } {
  let users = store.query(tables.user.where({ id: deviceId }));
  let user = users[0];

  if (!user) {
    let defaultTier: UserTier = "free";
    store.commit(
      events.userCreated({
        id: deviceId,
        tier: defaultTier,
        syncEnabled: false,
        createdAt: Date.now(),
      })
    );
    return { id: deviceId, tier: defaultTier };
  }

  let tier: UserTier = isValidTier(user.tier) ? user.tier : "free";
  return { id: user.id, tier };
}

function getCurrentMonthUsage(store: Store<AppSchema>, usageId: string): number {
  let usageRecords = store.query(tables.usage.where({ id: usageId }));
  let usage = usageRecords[0];

  return usage?.count ?? 0;
}

export async function canGenerateName(store: Store<AppSchema>): Promise<UsageCheckResult> {
  let deviceId = getDeviceId();
  let user = getOrCreateUser(store, deviceId);

  if (user.tier === "pro") {
    return {
      allowed: true,
      remaining: -1,
      tier: "pro",
    };
  }

  let currentMonth = getCurrentMonth();
  let usageId = getUsageId(deviceId, currentMonth);
  let count = getCurrentMonthUsage(store, usageId);
  let remaining = Math.max(0, FREE_TIER_LIMIT - count);

  return {
    allowed: remaining > 0,
    remaining,
    tier: "free",
  };
}

export async function incrementUsage(store: Store<AppSchema>): Promise<void> {
  let deviceId = getDeviceId();
  let user = getOrCreateUser(store, deviceId);
  let currentMonth = getCurrentMonth();
  let usageId = getUsageId(deviceId, currentMonth);

  let currentCount = getCurrentMonthUsage(store, usageId);
  let newCount = currentCount + 1;

  store.commit(
    events.usageRecorded({
      id: usageId,
      userId: user.id,
      month: currentMonth,
      count: newCount,
      createdAt: Date.now(),
    })
  );
}

export async function getCurrentUsage(store: Store<AppSchema>): Promise<UsageStats> {
  let deviceId = getDeviceId();
  let user = getOrCreateUser(store, deviceId);
  let currentMonth = getCurrentMonth();
  let usageId = getUsageId(deviceId, currentMonth);

  let count = getCurrentMonthUsage(store, usageId);

  return {
    count,
    month: currentMonth,
    tier: user.tier,
  };
}

export async function resetMonthlyUsage(store: Store<AppSchema>): Promise<void> {
  let deviceId = getDeviceId();
  let user = getOrCreateUser(store, deviceId);
  let currentMonth = getCurrentMonth();
  let usageId = getUsageId(deviceId, currentMonth);

  store.commit(
    events.usageRecorded({
      id: usageId,
      userId: user.id,
      month: currentMonth,
      count: 0,
      createdAt: Date.now(),
    })
  );
}
