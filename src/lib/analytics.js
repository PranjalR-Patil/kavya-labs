import { getDatabase, getDatabaseName, isMongoConfigured } from "@/lib/mongodb";
import { isGoogleAuthConfigured } from "@/auth";
import { USERS_COLLECTION } from "@/lib/users";
import { ACTIVITY_EVENTS_COLLECTION } from "@/lib/events";
import { INQUIRIES_COLLECTION } from "@/lib/inquiries";
import { isBootstrapAdminEmail, normalizeRole, normalizeStatus } from "@/lib/roles";

const RANGE_DAYS = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
};

function formatDateKey(date) {
  return date.toISOString().slice(0, 10);
}

function buildDailyBuckets(days) {
  const buckets = [];
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setUTCDate(today.getUTCDate() - i);
    buckets.push({
      date: formatDateKey(d),
      label: d.toLocaleDateString("en-IN", { month: "short", day: "numeric", timeZone: "UTC" }),
      newUsers: 0,
      signIns: 0,
      inquiries: 0,
    });
  }
  return buckets;
}

/**
 * Computes real analytics from MongoDB collections (`users`, `activity_events`, `inquiries`).
 * Never fabricates operational metrics or fake user activity.
 */
export async function getAnalyticsSnapshot(range = "30d") {
  const days = RANGE_DAYS[range] || 30;
  const now = new Date();
  const startDate = new Date(now);
  startDate.setUTCHours(0, 0, 0, 0);
  startDate.setUTCDate(startDate.getUTCDate() - (days - 1));

  const mongoConfigured = isMongoConfigured();
  let dbPingMs = null;
  let dbStatus = mongoConfigured ? "connected" : "not_configured";

  if (!mongoConfigured) {
    return {
      range,
      days,
      summary: {
        totalUsers: 0,
        activeUsers: 0,
        deactivatedUsers: 0,
        newUsersInRange: 0,
        signInsInRange: 0,
        inquiriesInRange: 0,
      },
      growthSeries: buildDailyBuckets(days),
      featureUsage: [],
      roleDistribution: [],
      statusDistribution: [],
      dayHourActivity: [],
      systemHealth: {
        mongodbStatus: "not_configured",
        database: null,
        pingLatencyMs: null,
        googleAuthConfigured: isGoogleAuthConfigured(),
        checkedAt: now.toISOString(),
      },
    };
  }

  const db = await getDatabase();

  try {
    const pingStart = Date.now();
    await db.command({ ping: 1 });
    dbPingMs = Date.now() - pingStart;
  } catch {
    dbStatus = "unreachable";
  }

  const usersCol = db.collection(USERS_COLLECTION);
  const eventsCol = db.collection(ACTIVITY_EVENTS_COLLECTION);
  const inquiriesCol = db.collection(INQUIRIES_COLLECTION);

  const [allUsers, eventsInRange, inquiriesInRange] = await Promise.all([
    usersCol
      .find(
        {},
        {
          projection: {
            email: 1,
            role: 1,
            status: 1,
            createdAt: 1,
            lastLoginAt: 1,
          },
        }
      )
      .toArray(),
    eventsCol
      .find(
        { createdAt: { $gte: startDate } },
        { projection: { eventType: 1, feature: 1, createdAt: 1 } }
      )
      .toArray(),
    inquiriesCol
      .find(
        { createdAt: { $gte: startDate } },
        { projection: { createdAt: 1 } }
      )
      .toArray(),
  ]);

  // Role & status distributions + total/active/new counts
  const roleCounts = { admin: 0, analyst: 0, viewer: 0 };
  const statusCounts = { active: 0, deactivated: 0 };
  let newUsersInRange = 0;

  const buckets = buildDailyBuckets(days);
  const bucketMap = new Map(buckets.map((b) => [b.date, b]));

  for (const u of allUsers) {
    const effectiveRole = isBootstrapAdminEmail(u.email)
      ? "admin"
      : normalizeRole(u.role);
    const effectiveStatus = normalizeStatus(u.status);

    roleCounts[effectiveRole] = (roleCounts[effectiveRole] || 0) + 1;
    statusCounts[effectiveStatus] = (statusCounts[effectiveStatus] || 0) + 1;

    if (u.createdAt && u.createdAt >= startDate) {
      newUsersInRange += 1;
      const key = formatDateKey(new Date(u.createdAt));
      const bucket = bucketMap.get(key);
      if (bucket) bucket.newUsers += 1;
    }
  }

  // Events in range: sign-ins, feature usage, and day-of-week activity
  const featureCounts = new Map();
  const dayCounts = new Map([
    ["Sun", 0],
    ["Mon", 0],
    ["Tue", 0],
    ["Wed", 0],
    ["Thu", 0],
    ["Fri", 0],
    ["Sat", 0],
  ]);
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  let signInsInRange = 0;

  for (const ev of eventsInRange) {
    const featureKey = ev.feature || "other";
    featureCounts.set(featureKey, (featureCounts.get(featureKey) || 0) + 1);

    if (ev.eventType === "sign_in") {
      signInsInRange += 1;
      if (ev.createdAt) {
        const bucket = bucketMap.get(formatDateKey(new Date(ev.createdAt)));
        if (bucket) bucket.signIns += 1;
      }
    }

    if (ev.createdAt) {
      const dayName = dayNames[new Date(ev.createdAt).getUTCDay()];
      dayCounts.set(dayName, (dayCounts.get(dayName) || 0) + 1);
    }
  }

  for (const inq of inquiriesInRange) {
    if (inq.createdAt) {
      const bucket = bucketMap.get(formatDateKey(new Date(inq.createdAt)));
      if (bucket) bucket.inquiries += 1;
    }
  }

  const FEATURE_LABELS = {
    auth: "Google OAuth Sign-In",
    inquiry_form: "Lead Inquiry Form",
    workspace: "User Workspace",
    admin_dashboard: "Admin Dashboard",
    admin_analytics: "Analytics & Exports",
    admin_users: "User Management",
    admin_inquiries: "Lead Inquiries",
    taskflow: "TaskFlow Tasks",
  };

  const featureUsage = Array.from(featureCounts.entries())
    .map(([feature, count]) => ({
      feature,
      label: FEATURE_LABELS[feature] || feature,
      events: count,
    }))
    .sort((a, b) => b.events - a.events);

  const roleDistribution = [
    { name: "Admin", key: "admin", value: roleCounts.admin },
    { name: "Analyst", key: "analyst", value: roleCounts.analyst },
    { name: "Viewer", key: "viewer", value: roleCounts.viewer },
  ].filter((item) => item.value > 0);

  const statusDistribution = [
    { name: "Active", key: "active", value: statusCounts.active },
    { name: "Deactivated", key: "deactivated", value: statusCounts.deactivated },
  ].filter((item) => item.value > 0);

  const dayHourActivity = dayNames.map((day) => ({
    day,
    events: dayCounts.get(day) || 0,
  }));

  return {
    range,
    days,
    summary: {
      totalUsers: allUsers.length,
      activeUsers: statusCounts.active,
      deactivatedUsers: statusCounts.deactivated,
      newUsersInRange,
      signInsInRange,
      inquiriesInRange: inquiriesInRange.length,
    },
    growthSeries: buckets,
    featureUsage,
    roleDistribution,
    statusDistribution,
    dayHourActivity,
    systemHealth: {
      mongodbStatus: dbStatus,
      database: getDatabaseName(),
      pingLatencyMs: dbPingMs,
      googleAuthConfigured: isGoogleAuthConfigured(),
      checkedAt: now.toISOString(),
    },
  };
}
