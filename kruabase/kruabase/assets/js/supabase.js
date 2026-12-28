import { APP_CONFIG } from "./config.js";

if (!window.supabase) {
  throw new Error("Supabase SDK ยังไม่ถูกโหลด");
}

export const supabase = window.supabase.createClient(
  APP_CONFIG.supabaseUrl,
  APP_CONFIG.supabaseAnonKey
);

export function formatMoney(amount) {
  const num = Number(amount || 0);
  return `฿${num.toLocaleString("th-TH", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export function generateBillNo() {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `KB${y}${m}${d}-${rand}`;
}