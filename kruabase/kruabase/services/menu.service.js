import { supabase } from "../assets/js/supabase.js";

export async function getAvailableMenu() {
  const { data, error } = await supabase
    .from("menu_items")
    .select("*")
    .eq("is_available", true)
    .order("category", { ascending: true })
    .order("name", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function getAllMenu() {
  const { data, error } = await supabase
    .from("menu_items")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function upsertMenuItem(payload) {
  const { data, error } = await supabase
    .from("menu_items")
    .upsert(payload)
    .select()
    .single();

  if (error) throw error;
  return data;
}