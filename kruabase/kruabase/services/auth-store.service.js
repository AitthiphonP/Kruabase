import { supabase } from "../assets/js/supabase.js";

const ACTIVE_STORE_KEY = "kruabase_active_store_id";

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data.user;
}

export async function signOut() {
  localStorage.removeItem(ACTIVE_STORE_KEY);
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getSessionUser() {
  const { data, error } = await supabase.auth.getUser();
  if (error) return null;
  return data.user ?? null;
}

export function evaluateSubscription(store) {
  const now = Date.now();
  const exp = new Date(store.expires_at).getTime();
  const graceMs = Number(store.grace_days || 0) * 86400000;
  const isStatusAllowed = ["TRIAL", "ACTIVE"].includes(store.subscription_status);
  const isNotExpired = exp + graceMs > now;
  const daysLeft = Math.ceil((exp - now) / 86400000);

  return {
    active: isStatusAllowed && isNotExpired,
    daysLeft,
    reason: !isStatusAllowed
      ? `สถานะการเช่า: ${store.subscription_status}`
      : !isNotExpired
      ? "หมดอายุการเช่าแล้ว"
      : "ใช้งานได้"
  };
}

export async function listMyStores() {
  const user = await getSessionUser();
  if (!user) throw new Error("ยังไม่ได้เข้าสู่ระบบ");

  const { data, error } = await supabase
    .from("store_members")
    .select("role, stores(*)")
    .eq("user_id", user.id);

  if (error) throw error;

  return (data ?? [])
    .filter((row) => row.stores)
    .map((row) => ({
      role: row.role,
      ...row.stores,
      sub: evaluateSubscription(row.stores)
    }));
}

export function setActiveStoreId(storeId) {
  localStorage.setItem(ACTIVE_STORE_KEY, storeId);
}

export function getActiveStoreId() {
  return localStorage.getItem(ACTIVE_STORE_KEY);
}