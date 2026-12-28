<!doctype html>
<html lang="th">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Kruabase — จัดการสต็อก</title>
  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
  <style>
    body { font-family: system-ui, sans-serif; margin: 0; background: #f8fafc; color: #0f172a; }
    header { display: flex; justify-content: space-between; align-items: center; padding: 14px 20px; background: #0f172a; color: #fff; }
    nav a { color: #e2e8f0; margin-left: 14px; text-decoration: none; }
    main { max-width: 1040px; margin: 24px auto; padding: 0 16px; }
    .panel { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px; margin-bottom: 16px; }
    .form-grid { display: grid; grid-template-columns: 2fr 1fr 1fr 1fr auto; gap: 8px; }
    input, select, button { padding: 8px 10px; border-radius: 8px; border: 1px solid #cbd5e1; }
    button { background: #0f766e; color: #fff; border: 0; cursor: pointer; }
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; padding: 10px; border-bottom: 1px solid #e2e8f0; }
  </style>
</head>
<body>
  <header>
    <strong>Kruabase Stock</strong>
    <nav>
      <a href="../index.html">หน้าร้าน</a>
      <a href="./pos.html">POS คิดเงิน</a>
      <a href="./stock.html">สต็อก</a>
    </nav>
  </header>

  <main>
    <section class="panel">
      <h2>เพิ่มเมนู / วัตถุดิบ</h2>
      <form id="add-form" class="form-grid">
        <input id="name" placeholder="ชื่อเมนู เช่น ผัดไทยกุ้งสด" required />
        <select id="category">
          <option value="main">main</option>
          <option value="drink">drink</option>
          <option value="snack">snack</option>
        </select>
        <input id="price" type="number" step="0.01" min="0" placeholder="ราคา" required />
        <input id="stock" type="number" step="1" min="0" placeholder="สต็อกเริ่มต้น" value="20" required />
        <button type="submit">+ เพิ่ม</button>
      </form>
    </section>

    <section class="panel">
      <h2>รายการสต็อกทั้งหมด</h2>
      <table>
        <thead>
          <tr>
            <th>เมนู</th>
            <th>หมวด</th>
            <th>ราคา</th>
            <th>คงเหลือ</th>
            <th>สถานะ</th>
            <th>บันทึก</th>
          </tr>
        </thead>
        <tbody id="stock-rows"><tr><td colspan="6">กำลังโหลด...</td></tr></tbody>
      </table>
    </section>
  </main>

  <script type="module">
    import { listInventory, addMenuItem, updateStockAndStatus } from "../services/inventory.service.js";
    import { formatMoney } from "../assets/js/supabase.js";

    const tbody = document.getElementById("stock-rows");

    async function render() {
      const rows = await listInventory();
      tbody.innerHTML = rows.map((r) => `
        <tr data-id="${r.id}">
          <td><strong>${r.name}</strong></td>
          <td>${r.category}</td>
          <td>${formatMoney(r.price)}</td>
          <td><input class="qty" type="number" min="0" value="${r.stock_qty}" style="width:84px;" /></td>
          <td>
            <select class="avail">
              <option value="true" ${r.is_available ? "selected" : ""}>เปิดขาย</option>
              <option value="false" ${!r.is_available ? "selected" : ""}>ปิดขาย</option>
            </select>
          </td>
          <td><button class="save">บันทึก</button></td>
        </tr>
      `).join("");

      tbody.querySelectorAll("tr").forEach((tr) => {
        tr.querySelector(".save").onclick = async () => {
          const id = tr.dataset.id;
          const stock_qty = tr.querySelector(".qty").value;
          const is_available = tr.querySelector(".avail").value === "true";
          await updateStockAndStatus(id, { stock_qty, is_available });
          await render();
        };
      });
    }

    document.getElementById("add-form").onsubmit = async (e) => {
      e.preventDefault();
      await addMenuItem({
        name: document.getElementById("name").value,
        category: document.getElementById("category").value,
        price: document.getElementById("price").value,
        stock_qty: document.getElementById("stock").value
      });
      e.target.reset();
      document.getElementById("stock").value = "20";
      await render();
    };

    await render();
  </script>
</body>
</html>