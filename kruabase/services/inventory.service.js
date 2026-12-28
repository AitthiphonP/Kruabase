import { supabase } from "../assets/js/supabase.js";

export async function listInventory() {
  const { data, error } = await supabase
    .from("menu_items")
    .select("*")
    .order("category", { ascending: true })
    .order("name", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function addMenuItem({ name, category, price, stock_qty }) {
  const { data, error } = await supabase
    .from("menu_items")
    .insert({
      name: name.trim(),
      category: category || "main",
      price: Number(price),
      stock_qty: Number(stock_qty || 0),
      is_available: true
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateStockAndStatus(id, { stock_qty, is_available }) {
  const { error } = await supabase
    .from("menu_items")
    .update({
      stock_qty: Number(stock_qty),
      is_available: Boolean(is_available)
    })
    .eq("id", id);

  if (error) throw error;
}