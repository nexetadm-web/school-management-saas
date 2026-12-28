"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "./supabase";
import { isSuperAdmin } from "./constants";
import { getSchoolInitials, generateSchoolSlug, unslugify } from "./school-slug";

export { getSchoolInitials, generateSchoolSlug, unslugify };

export interface SchoolProfile {
  id: string | number;
  name: string;
  city?: string | null;
  owner_email?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  principal_name?: string | null;
  logo_url?: string | null;
  easypaisa_no?: string | null;
  easypaisa_title?: string | null;
  jazzcash_no?: string | null;
  jazzcash_title?: string | null;
  bank_name?: string | null;
  bank_account?: string | null;
  bank_title?: string | null;
  slug?: string | null;
  created_at?: string;
}

export interface ActiveSchoolContext {
  schoolId: string | number | null;
  schoolName: string;
  schoolSlug: string;
  schoolAddress: string;
  schoolPhone: string;
  schoolEmail: string;
  schoolPrincipal: string;
  schoolCity: string;
  schoolLogo: string | null;
  easypaisaNo: string;
  easypaisaTitle: string;
  jazzcashNo: string;
  jazzcashTitle: string;
  bankName: string;
  bankAccount: string;
  bankTitle: string;
  schoolInitials: string;
  isSuperAdmin: boolean;
  currentUserEmail: string | null;
  schools: SchoolProfile[];
  school: SchoolProfile;
}

import { getCurrentSchool, clearSchoolInfoCache } from "./getCurrentSchool";

const DEFAULT_FALLBACK_NAME = "";
const EVENT_NAME = "oa-school-changed";
const CONTEXT_CACHE_TTL_MS = 30_000;

let _cachedSchoolContext: ActiveSchoolContext | null = null;
let _contextCachedAt = 0;
let _contextInflight: Promise<ActiveSchoolContext> | null = null;

export function clearSchoolContextCache() {
  _cachedSchoolContext = null;
  _contextCachedAt = 0;
  _contextInflight = null;
  clearSchoolInfoCache();
}

if (typeof window !== "undefined") {
  supabase.auth.onAuthStateChange(() => {
    clearSchoolContextCache();
  });
}

export function isDummyPaymentValue(val?: string | null): boolean {
  if (!val) return true;
  const v = val.trim().toLowerCase();
  if (!v) return true;
  const dummyList = [
    "0300-1234567",
    "03001234567",
    "+92 300 1234567",
    "0301-7654321",
    "03017654321",
    "pk00mezn0000001234567890",
    "pk00habb0000001234567890",
    "pk92mezn00012345678901",
    "registered school system",
  ];
  return dummyList.includes(v);
}

export function hasConfiguredPaymentAccounts(ctx: {
  easypaisaNo?: string | null;
  jazzcashNo?: string | null;
  bankAccount?: string | null;
}): boolean {
  return (
    !isDummyPaymentValue(ctx.easypaisaNo) ||
    !isDummyPaymentValue(ctx.jazzcashNo) ||
    !isDummyPaymentValue(ctx.bankAccount)
  );
}

export async function resolveActiveSchoolContext(forceRefresh = false): Promise<ActiveSchoolContext> {
  const now = Date.now();
  if (!forceRefresh && _cachedSchoolContext && now - _contextCachedAt < CONTEXT_CACHE_TTL_MS) {
    return _cachedSchoolContext;
  }
  if (!forceRefresh && _contextInflight) {
    return _contextInflight;
  }

  _contextInflight = resolveActiveSchoolContextUncached(forceRefresh)
    .then((ctx) => {
      _cachedSchoolContext = ctx;
      _contextCachedAt = Date.now();
      _contextInflight = null;
      return ctx;
    })
    .catch((err) => {
      _contextInflight = null;
      throw err;
    });

  return _contextInflight;
}

async function resolveActiveSchoolContextUncached(forceRefresh = false): Promise<ActiveSchoolContext> {
  // 1. Single source of truth: resolve strictly via Supabase auth & DB (cached & deduplicated)
  const authSchool = await getCurrentSchool(forceRefresh);
  const userEmail = authSchool.userEmail;
  const isSuper = isSuperAdmin(userEmail) || userEmail === "mnuhbhatti333@gmail.com";

  let selectedId: string | number | null = authSchool.schoolId;
  let selectedName = authSchool.schoolName || DEFAULT_FALLBACK_NAME;

  let schoolsList: SchoolProfile[] = [];
  if (isSuper || !selectedId) {
    try {
      const { data: allSchools, error } = await supabase
        .from("schools")
        .select("*")
        .order("id", { ascending: true });
      if (!error && allSchools) {
        schoolsList = allSchools;
        if (typeof window !== "undefined") {
          localStorage.setItem("oa_cached_schools_list", JSON.stringify(allSchools));
        }
      }
    } catch (err) {
      console.error("Error loading schools list:", err);
    }

    if (schoolsList.length === 0 && typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem("oa_cached_schools_list");
        if (cached) schoolsList = JSON.parse(cached);
      } catch (e) {}
    }
  } else if (selectedId) {
    try {
      const { data: singleSch } = await supabase
        .from("schools")
        .select("*")
        .eq("id", selectedId)
        .maybeSingle();
      if (singleSch) {
        schoolsList = [singleSch as SchoolProfile];
      }
    } catch (err) {
      console.error("Error loading school row:", err);
    }
  }

  let selectedAddress = "";
  let selectedPhone = "";
  let selectedEmail = "";
  let selectedPrincipal = "";
  let selectedCity = "";
  let selectedLogo: string | null = null;
  let easypaisaNo = "";
  let easypaisaTitle = "";
  let jazzcashNo = "";
  let jazzcashTitle = "";
  let bankName = "";
  let bankAccount = "";
  let bankTitle = "";

  // EMERGENCY CLEAR: Nuke any stored school id from localStorage
  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem("oa_superadmin_selected_school_id");
      localStorage.removeItem("oa_superadmin_selected_school_name");
      localStorage.removeItem("oa_active_school_context_cache");
      localStorage.removeItem("school_id");
      localStorage.removeItem("active_school_id");
      localStorage.removeItem("current_school_id");
    } catch (e) {}
  }

  // 2. Fallback matching if not resolved yet
  if (!selectedId) {
    if (userEmail) {
      const matched = schoolsList.find(
        (s: any) => s.owner_email && s.owner_email.toLowerCase() === userEmail.toLowerCase()
      );
      if (matched) {
        selectedId = matched.id;
        selectedName = matched.name;
      }
    }
    if (!selectedId && isSuper && schoolsList.length > 0) {
      selectedId = "all";
      selectedName = "All Schools (Aggregated View)";
    }
  }

  if (selectedId === "all") {
    selectedName = "All Schools (Aggregated View)";
    selectedAddress = "Central School SaaS System";
    selectedCity = "Pakistan";
  } else if (selectedId) {
    const found = schoolsList.find((s) => String(s.id) === String(selectedId));
    if (found) {
      selectedName = found.name || DEFAULT_FALLBACK_NAME;
      selectedCity = found.city || "";
      selectedAddress = found.address || "";
      selectedPhone = found.phone && !isDummyPaymentValue(found.phone) ? found.phone : "";
      selectedEmail = found.email && found.email.toLowerCase() !== "school@example.com" ? found.email : "";
      selectedPrincipal = found.principal_name || "";
      selectedLogo = found.logo_url || null;
      if (found.easypaisa_no && !isDummyPaymentValue(found.easypaisa_no)) easypaisaNo = found.easypaisa_no;
      if (found.easypaisa_title && !isDummyPaymentValue(found.easypaisa_title)) easypaisaTitle = found.easypaisa_title;
      if (found.jazzcash_no && !isDummyPaymentValue(found.jazzcash_no)) jazzcashNo = found.jazzcash_no;
      if (found.jazzcash_title && !isDummyPaymentValue(found.jazzcash_title)) jazzcashTitle = found.jazzcash_title;
      if (found.bank_name) bankName = found.bank_name;
      if (found.bank_account && !isDummyPaymentValue(found.bank_account)) bankAccount = found.bank_account;
      if (found.bank_title && !isDummyPaymentValue(found.bank_title)) bankTitle = found.bank_title;
    }
  }

  // Check if school profile is overridden/cached in localStorage
  if (typeof window !== "undefined" && selectedId && selectedId !== "all") {
    const customProfileStr = localStorage.getItem(`oa_school_profile_${selectedId}`);
    if (customProfileStr) {
      try {
        const custom = JSON.parse(customProfileStr);
        if (custom.name) selectedName = custom.name;
        if (custom.address) selectedAddress = custom.address;
        if (custom.phone) selectedPhone = custom.phone;
        if (custom.email) selectedEmail = custom.email;
        if (custom.principal_name) selectedPrincipal = custom.principal_name;
        if (custom.city) selectedCity = custom.city;
        if (custom.logo_url !== undefined) selectedLogo = custom.logo_url;
        if (custom.easypaisa_no !== undefined) easypaisaNo = !isDummyPaymentValue(custom.easypaisa_no) ? custom.easypaisa_no : "";
        if (custom.easypaisa_title !== undefined) easypaisaTitle = !isDummyPaymentValue(custom.easypaisa_title) ? custom.easypaisa_title : "";
        if (custom.jazzcash_no !== undefined) jazzcashNo = !isDummyPaymentValue(custom.jazzcash_no) ? custom.jazzcash_no : "";
        if (custom.jazzcash_title !== undefined) jazzcashTitle = !isDummyPaymentValue(custom.jazzcash_title) ? custom.jazzcash_title : "";
        if (custom.bank_name !== undefined) bankName = custom.bank_name || "";
        if (custom.bank_account !== undefined) bankAccount = !isDummyPaymentValue(custom.bank_account) ? custom.bank_account : "";
        if (custom.bank_title !== undefined) bankTitle = !isDummyPaymentValue(custom.bank_title) ? custom.bank_title : "";
      } catch (e) {}
    }
  }

  if (easypaisaNo && !easypaisaTitle) easypaisaTitle = selectedName;
  if (jazzcashNo && !jazzcashTitle) jazzcashTitle = selectedName;
  if (bankAccount && !bankTitle) bankTitle = selectedName;

  const foundItem = schoolsList.find((s) => String(s.id) === String(selectedId));
  const autoSlug = (foundItem && (foundItem as any).slug)
    ? (foundItem as any).slug
    : (selectedName
        ? selectedName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + String(selectedId || 1).slice(0, 4)
        : `school-${selectedId || 1}`);

  const schoolObj: SchoolProfile = {
    id: selectedId || 1,
    name: selectedName,
    city: selectedCity,
    address: selectedAddress,
    phone: selectedPhone,
    email: selectedEmail,
    principal_name: selectedPrincipal,
    logo_url: selectedLogo,
    easypaisa_no: easypaisaNo,
    easypaisa_title: easypaisaTitle,
    jazzcash_no: jazzcashNo,
    jazzcash_title: jazzcashTitle,
    bank_name: bankName,
    bank_account: bankAccount,
    bank_title: bankTitle,
    slug: autoSlug,
  };

  return {
    schoolId: selectedId,
    schoolName: selectedName,
    schoolSlug: autoSlug,
    schoolAddress: selectedAddress,
    schoolPhone: selectedPhone,
    schoolEmail: selectedEmail,
    schoolPrincipal: selectedPrincipal,
    schoolCity: selectedCity,
    schoolLogo: selectedLogo,
    easypaisaNo,
    easypaisaTitle,
    jazzcashNo,
    jazzcashTitle,
    bankName,
    bankAccount,
    bankTitle,
    schoolInitials: getSchoolInitials(selectedName),
    isSuperAdmin: isSuper,
    currentUserEmail: userEmail,
    schools: schoolsList,
    school: schoolObj,
  };
}

export function broadcastSchoolUpdate(ctx: ActiveSchoolContext) {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: ctx }));
  } catch (e) {}
}

/**
 * React Hook: useSchool()
 * Provides ultra-fast optimistic caching, reactive updates via broadcast event,
 * and seamless Supabase synchronization.
 */
export function useSchool() {
  const [context, setContext] = useState<ActiveSchoolContext>(() => {
    if (_cachedSchoolContext && Date.now() - _contextCachedAt < CONTEXT_CACHE_TTL_MS) {
      return _cachedSchoolContext;
    }
    // EMERGENCY CLEAR: Nuke any stored school id from localStorage on hook init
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
    return {
      schoolId: null,
      schoolName: DEFAULT_FALLBACK_NAME,
      schoolSlug: "",
      schoolAddress: "",
      schoolPhone: "",
      schoolEmail: "",
      schoolPrincipal: "",
      schoolCity: "",
      schoolLogo: null,
      easypaisaNo: "",
      easypaisaTitle: "",
      jazzcashNo: "",
      jazzcashTitle: "",
      bankName: "",
      bankAccount: "",
      bankTitle: "",
      schoolInitials: "SC",
      isSuperAdmin: false,
      currentUserEmail: null,
      schools: [],
      school: {
        id: 1,
        name: DEFAULT_FALLBACK_NAME,
      },
    };
  });
  const [loading, setLoading] = useState<boolean>(() => {
    return !(_cachedSchoolContext && Date.now() - _contextCachedAt < CONTEXT_CACHE_TTL_MS);
  });

  const refreshSchool = useCallback(async (forceRefresh = false) => {
    const res = await resolveActiveSchoolContext(forceRefresh);
    setContext(res);
    setLoading(false);
    return res;
  }, []);

  useEffect(() => {
    refreshSchool();

    const handleUpdate = (e: any) => {
      if (e.detail) {
        setContext(e.detail);
      } else {
        refreshSchool();
      }
    };

    window.addEventListener(EVENT_NAME, handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      window.removeEventListener(EVENT_NAME, handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, [refreshSchool]);

  /**
   * Optimistic School Profile Update (<50ms response)
   */
  const updateSchoolProfile = async (updates: Partial<SchoolProfile>) => {
    const activeId = context.schoolId;
    if (!activeId || activeId === "all") {
      throw new Error("Cannot update profile when 'All Schools' is selected.");
    }

    const updatedSchoolObj: SchoolProfile = {
      ...context.school,
      ...updates,
      id: activeId,
    };

    const newContext: ActiveSchoolContext = {
      ...context,
      schoolName: updates.name ?? context.schoolName,
      schoolAddress: updates.address ?? context.schoolAddress,
      schoolPhone: updates.phone ?? context.schoolPhone,
      schoolEmail: updates.email ?? context.schoolEmail,
      schoolPrincipal: updates.principal_name ?? context.schoolPrincipal,
      schoolCity: updates.city ?? context.schoolCity,
      schoolLogo: updates.logo_url !== undefined ? updates.logo_url : context.schoolLogo,
      easypaisaNo: updates.easypaisa_no ?? context.easypaisaNo,
      easypaisaTitle: updates.easypaisa_title ?? context.easypaisaTitle,
      jazzcashNo: updates.jazzcash_no ?? context.jazzcashNo,
      jazzcashTitle: updates.jazzcash_title ?? context.jazzcashTitle,
      bankName: updates.bank_name ?? context.bankName,
      bankAccount: updates.bank_account ?? context.bankAccount,
      bankTitle: updates.bank_title ?? context.bankTitle,
      schoolInitials: getSchoolInitials(updates.name || context.schoolName),
      school: updatedSchoolObj,
      schools: context.schools.map((s) =>
        String(s.id) === String(activeId) ? { ...s, ...updates } : s
      ),
    };

    // 1. Instant local optimistic update
    _cachedSchoolContext = newContext;
    _contextCachedAt = Date.now();
    clearSchoolInfoCache();
    setContext(newContext);
    if (typeof window !== "undefined") {
      localStorage.setItem(`oa_school_profile_${activeId}`, JSON.stringify(updatedSchoolObj));
      localStorage.setItem("oa_active_school_context_cache", JSON.stringify(newContext));
      localStorage.setItem("oa_superadmin_selected_school_name", newContext.schoolName);
      broadcastSchoolUpdate(newContext);
    }

    // 2. DB Sync (with graceful fallback if extended columns aren't in schools table)
    const { error: dbError } = await supabase
      .from("schools")
      .update({
        name: updatedSchoolObj.name,
        city: updatedSchoolObj.city,
        address: updatedSchoolObj.address,
        phone: updatedSchoolObj.phone,
        email: updatedSchoolObj.email,
        principal_name: updatedSchoolObj.principal_name,
        logo_url: updatedSchoolObj.logo_url,
        easypaisa_no: updatedSchoolObj.easypaisa_no || null,
        easypaisa_title: updatedSchoolObj.easypaisa_title || null,
        jazzcash_no: updatedSchoolObj.jazzcash_no || null,
        jazzcash_title: updatedSchoolObj.jazzcash_title || null,
        bank_name: updatedSchoolObj.bank_name || null,
        bank_account: updatedSchoolObj.bank_account || null,
        bank_title: updatedSchoolObj.bank_title || null,
      })
      .eq("id", activeId);

    if (dbError) {
      const msg = (dbError.message || "").toLowerCase();
      if (dbError.code === "42703" || dbError.code === "PGRST204" || msg.includes("column")) {
        const { error: coreError } = await supabase
          .from("schools")
          .update({
            name: updatedSchoolObj.name,
            city: updatedSchoolObj.city || null,
          })
          .eq("id", activeId);
        if (coreError) {
          console.error("DB core update error:", coreError);
          throw new Error(coreError.message || "Failed to save settings to database.");
        }
      } else {
        console.error("DB update error:", dbError);
        throw new Error(dbError.message || "Failed to save settings to database.");
      }
    }
  };

  /**
   * Switch School (Instant Impersonation)
   */
  const switchSchool = async (schoolId: string | number) => {
    if (typeof window !== "undefined") {
      if (schoolId === "all") {
        localStorage.setItem("oa_superadmin_selected_school_id", "all");
        localStorage.setItem("oa_superadmin_selected_school_name", "All Schools");
      } else {
        localStorage.setItem("oa_superadmin_selected_school_id", String(schoolId));
        const found = context.schools.find((s) => String(s.id) === String(schoolId));
        if (found) {
          localStorage.setItem("oa_superadmin_selected_school_name", found.name);
        }
      }
    }
    clearSchoolContextCache();
    const fresh = await resolveActiveSchoolContext(true);
    setContext(fresh);
    broadcastSchoolUpdate(fresh);
  };

  return {
    ...context,
    school: context.school,
    loading,
    refreshSchool,
    updateSchoolProfile,
    switchSchool,
  };
}
