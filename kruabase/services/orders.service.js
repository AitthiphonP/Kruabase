import { supabase, generateBillNo } from "../assets/js/supabase.js";

export async function createOrderWithItems(tableNo, cartItems) {
  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    throw new Error("ยังไม่มีรายการในบิล");
  }

  const subtotal = cartItems.reduce((sum, i) => sum + Number(i.price) * Number(i.qty), 0);
  const billNo = generateBillNo();

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      bill_no: billNo,
      table_no: tableNo || "TAKEAWAY",
      status: "OPEN",
      subtotal,
      total: subtotal
    })
    .select()
    .single();

  if (orderError) throw orderError;

  const rows = cartItems.map((item) => ({
    order_id: order.id,
    menu_id: item.id,
    qty: item.qty,
    unit_price: item.price,
    line_total: Number(item.price) * Number(item.qty)
  }));

  const { error: itemsError } = await supabase.from("order_items").insert(rows);
  if (itemsError) throw itemsError;

  return order;
}

export async function listOpenOrders() {
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(id, qty, unit_price, line_total, menu_items(name))")
    .eq("status", "OPEN")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function checkoutOrder(orderId, paymentMethod = "CASH") {
  const { error } = await supabase.rpc("checkout_order", {
    p_order_id: orderId,
    p_payment_method: paymentMethod
  });
  if (error) throw error;
}