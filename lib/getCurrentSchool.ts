import { supabase } from "./supabase";

// EMERGENCY CLEAR: Nuke any corrupted/stale fake IDs from localStorage immediately
if (typeof window !== "undefined") {
  try {
    localStorage.removeItem("oa_superadmin_selected_school_id");
    localStorage.removeItem("oa_active_school_context_cache");
    localStorage.removeItem("school_id");
    localStorage.removeItem("active_school_id");
    localStorage.removeItem("current_school_id");
    localStorage.removeItem("oa_superadmin_selected_school_name");
  } catch (e) {}
}

export interface ResolvedSchoolInfo {
  schoolId: string | null;
  schoolName: string;
  userEmail: string | null;
  userId: string | null;
}

const CACHE_TTL_MS = 30_000;
let _cachedSchoolInfo: ResolvedSchoolInfo | null = null;
let _cachedAt = 0;
let _inflightPromise: Promise<ResolvedSchoolInfo> | null = null;

export function clearSchoolInfoCache() {
  _cachedSchoolInfo = null;
  _cachedAt = 0;
  _inflightPromise = null;
}

if (typeof window !== "undefined") {
  supabase.auth.onAuthStateChange(() => {
    clearSchoolInfoCache();
  });
}

async function getAuthenticatedUser() {
  try {
    const { data: sessionData } = await supabase.auth.getSession();
    if (sessionData?.session?.user) {
      return sessionData.session.user;
    }
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (!error && user) return user;
  } catch (e) {}
  return null;
}

async function fetchCurrentSchoolUncached(): Promise<ResolvedSchoolInfo> {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return { schoolId: null, schoolName: "", userEmail: null, userId: null };
    }

    const userEmailTrimmed = user.email?.trim() || "";

    // 1. Primary lookup: owner_email (actual column in schools table)
    if (userEmailTrimmed) {
      try {
        const { data } = await supabase
          .from("schools")
          .select("id, name")
          .ilike("owner_email", userEmailTrimmed)
          .maybeSingle();

        if (data?.id) {
          return {
            schoolId: String(data.id),
            schoolName: data.name || "",
            userEmail: user.email || null,
            userId: user.id || null,
          };
        }
      } catch (e) {}
    }

    // 2. Fallback: owner_id (in case schema includes owner_id)
    try {
      const { data } = await supabase
        .from("schools")
        .select("id, name")
        .eq("owner_id", user.id)
        .maybeSingle();

      if (data?.id) {
        return {
          schoolId: String(data.id),
          schoolName: data.name || "",
          userEmail: user.email || null,
          userId: user.id || null,
        };
      }
    } catch (e) {}

    return {
      schoolId: null,
      schoolName: "",
      userEmail: user.email || null,
      userId: user.id || null,
    };
  } catch (err) {
    console.error("Error in getCurrentSchool:", err);
    return { schoolId: null, schoolName: "", userEmail: null, userId: null };
  }
}

/**
 * Bulletproof single source of truth for the active School ID across ALL devices.
 * Cached in-memory for 30s and deduplicated across concurrent callers.
 */
export async function getCurrentSchoolId(): Promise<string | null> {
  const info = await getCurrentSchool();
  return info.schoolId;
}

export async function getCurrentSchool(forceRefresh = false): Promise<ResolvedSchoolInfo> {
  const now = Date.now();
  if (!forceRefresh && _cachedSchoolInfo && now - _cachedAt < CACHE_TTL_MS) {
    return _cachedSchoolInfo;
  }

  if (!forceRefresh && _inflightPromise) {
    return _inflightPromise;
  }

  _inflightPromise = fetchCurrentSchoolUncached().then((res) => {
    _cachedSchoolInfo = res;
    _cachedAt = Date.now();
    _inflightPromise = null;
    return res;
  }).catch((err) => {
    _inflightPromise = null;
    throw err;
  });

  return _inflightPromise;
}

export default getCurrentSchool;
