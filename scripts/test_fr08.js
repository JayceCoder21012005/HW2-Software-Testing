// ============================================================
// Automated test cho FR-08 — Thanh toán (Checkout)
// Chạy: node test_fr08.js   (backend phải đang chạy ở :3000)
// ============================================================
const BASE = "http://localhost:3000";
const TEST_EMAIL = "test@eshop.com";
const TEST_PASS = "Test1234!";

let pass = 0,
  fail = 0;

function check(id, title, condition, expected, actual) {
  const status = condition ? "PASS" : "FAIL";
  if (condition) pass++;
  else fail++;
  console.log(`[${status}] ${id} — ${title}`);
  console.log(`        Expected: ${expected}`);
  console.log(`        Actual  : ${actual}\n`);
}

async function api(path, { method = "GET", token, body } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}

(async () => {
  console.log("==== FR-08 — CHECKOUT TEST ====\n");

  const login = await api("/api/login", {
    method: "POST",
    body: { email: TEST_EMAIL, password: TEST_PASS },
  });
  const token = login.body?.token;
  if (!token) {
    console.error("Không đăng nhập được. Dừng.", login.body);
    process.exit(1);
  }

  // ---------- TC-FR08-01: Chặn checkout khi chưa đăng nhập ----------
  const noAuth = await api("/api/checkout", {
    method: "POST",
    body: { total_amount: 100000, shipping_address: "x" },
  });
  check(
    "TC-FR08-01",
    "Chặn thanh toán khi chưa đăng nhập",
    noAuth.status === 401 || noAuth.status === 403,
    "trả về 401/403, không tạo đơn",
    `status=${noAuth.status}`,
  );

  // ---------- Chuẩn bị giỏ hàng: 1 x iPhone giá 30.000.000 ----------
  const PRICE = 30000000;
  await api("/api/cart", {
    method: "POST",
    token,
    body: { id: 1, name: "iPhone 15 Pro Max", price: PRICE, quantity: 1 },
  });
  const cartBefore = await api("/api/cart", { token });
  const cartTotal = (cartBefore.body || []).reduce(
    (s, it) => s + it.price * it.quantity,
    0,
  );

  // ---------- TC-FR08-02: Thanh toán thành công (happy path) ----------
  const ok = await api("/api/checkout", {
    method: "POST",
    token,
    body: { total_amount: cartTotal, shipping_address: "123 Le Loi" },
  });
  check(
    "TC-FR08-02",
    "Thanh toán thành công khi đã đăng nhập",
    ok.status === 200 && ok.body?.orderId,
    "tạo đơn hàng, trả về orderId",
    `status=${ok.status}, orderId=${ok.body?.orderId}`,
  );

  // ---------- TC-FR08-03: Backend tự tính lại tổng tiền ----------
  // Giỏ vẫn còn 30tr; gửi total_amount giả mạo = 1
  const FORGED = 1;
  const forged = await api("/api/checkout", {
    method: "POST",
    token,
    body: { total_amount: FORGED, shipping_address: "gian lan" },
  });
  const orders = await api("/api/orders/my-orders", { token });
  const forgedOrder = (orders.body || []).find(
    (o) => o.id === forged.body?.orderId,
  );
  check(
    "TC-FR08-03",
    "Backend tự tính lại tổng tiền (không tin total_amount client)",
    forgedOrder && forgedOrder.total_amount !== FORGED,
    `đơn hàng phải có total = ${cartTotal.toLocaleString()} (tính lại từ giỏ)`,
    `total_amount đã lưu = ${forgedOrder?.total_amount} (client gửi ${FORGED})`,
  );

  // ---------- TC-FR08-04: Giỏ hàng xóa sau thanh toán ----------
  const cartAfter = await api("/api/cart", { token });
  check(
    "TC-FR08-04",
    "Giỏ hàng được xóa sau khi thanh toán thành công",
    Array.isArray(cartAfter.body) && cartAfter.body.length === 0,
    "GET /api/cart trả về [] rỗng",
    `giỏ còn ${cartAfter.body?.length} sản phẩm`,
  );

  console.log("========================================");
  console.log(`TỔNG KẾT (API): ${pass} PASS / ${fail} FAIL (tổng ${pass + fail})`);
  console.log("Lưu ý: TC-FR08-05, 06 kiểm tra bằng đọc mã Checkout.jsx.");
  console.log("========================================");
})();
