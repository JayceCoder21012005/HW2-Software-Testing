// ============================================================
// Automated test cho FR-18 — Quản lý đơn hàng (Admin)
// Có kiểm tra State Machine FR-10.
// Chạy: node test_fr18.js   (backend phải đang chạy ở :3000)
// ============================================================
const BASE = "http://localhost:3000";
const ADMIN = { email: "admin@eshop.com", password: "Admin123!" };
const USER = { email: "test@eshop.com", password: "Test1234!" };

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

async function login(cred) {
  const r = await api("/api/login", { method: "POST", body: cred });
  return r.body?.token;
}

// Tạo 1 đơn hàng mới (checkout) bằng token user -> trả về orderId (status pending)
async function createOrder(userToken, addr = "123 Le Loi") {
  const r = await api("/api/checkout", {
    method: "POST",
    token: userToken,
    body: { total_amount: 30000000, shipping_address: addr },
  });
  return r.body?.orderId;
}

// Admin đặt trạng thái
async function setStatus(adminToken, id, status) {
  return api(`/api/admin/orders/${id}/status`, {
    method: "PUT",
    token: adminToken,
    body: { status },
  });
}

(async () => {
  console.log("==== FR-18 — ADMIN ORDER MANAGEMENT TEST (kèm FR-10) ====\n");

  const adminToken = await login(ADMIN);
  const userToken = await login(USER);
  if (!adminToken || !userToken) {
    console.error("Không đăng nhập được admin/user. Dừng.");
    process.exit(1);
  }

  // ---------- TC-FR18-01: Admin xem toàn bộ đơn ----------
  await createOrder(userToken);
  const allOrders = await api("/api/admin/orders", { token: adminToken });
  check(
    "TC-FR18-01",
    "Admin xem toàn bộ đơn hàng (kèm tên người đặt)",
    allOrders.status === 200 &&
      Array.isArray(allOrders.body) &&
      allOrders.body.length > 0 &&
      "user_name" in allOrders.body[0],
    "trả về mảng đơn hàng có trường user_name",
    `status=${allOrders.status}, count=${allOrders.body?.length}, hasUserName=${allOrders.body?.[0] && "user_name" in allOrders.body[0]}`,
  );

  // ---------- TC-FR18-02: Chuỗi chuyển trạng thái hợp lệ ----------
  const o2 = await createOrder(userToken);
  const s1 = await setStatus(adminToken, o2, "confirmed");
  const s2 = await setStatus(adminToken, o2, "shipping");
  const s3 = await setStatus(adminToken, o2, "delivered");
  check(
    "TC-FR18-02",
    "Chuyển hợp lệ pending→confirmed→shipping→delivered",
    s1.status === 200 && s2.status === 200 && s3.status === 200,
    "cả 3 bước đều 200",
    `confirmed=${s1.status}, shipping=${s2.status}, delivered=${s3.status}`,
  );

  // ---------- TC-FR18-03: Chặn chuyển tiếp từ 'delivered' (final) ----------
  // o2 đang ở delivered
  const fromDelivered = await setStatus(adminToken, o2, "shipping");
  check(
    "TC-FR18-03",
    "Chặn chuyển tiếp từ trạng thái kết thúc 'delivered'",
    fromDelivered.status === 400,
    "delivered→shipping bị từ chối (400)",
    `status=${fromDelivered.status}, body=${JSON.stringify(fromDelivered.body)}`,
  );

  // ---------- TC-FR18-04: Chặn chuyển tiếp từ 'canceled' (final) ----------
  const o4 = await createOrder(userToken);
  await setStatus(adminToken, o4, "canceled"); // pending→canceled (hợp lệ)
  const fromCanceled = await setStatus(adminToken, o4, "delivered");
  check(
    "TC-FR18-04",
    "Chặn chuyển tiếp từ trạng thái kết thúc 'canceled' (FR-10)",
    fromCanceled.status === 400,
    "canceled→delivered bị từ chối (400)",
    `status=${fromCanceled.status}, body=${JSON.stringify(fromCanceled.body)}`,
  );

  // ---------- TC-FR18-05: Chặn nhảy bậc pending→delivered ----------
  const o5 = await createOrder(userToken);
  const skip = await setStatus(adminToken, o5, "delivered");
  check(
    "TC-FR18-05",
    "Chặn chuyển nhảy bậc pending→delivered",
    skip.status === 400,
    "pending→delivered bị từ chối (400)",
    `status=${skip.status}`,
  );

  // ---------- TC-FR18-06: User thường không được đổi trạng thái ----------
  const o6 = await createOrder(userToken);
  const userSetStatus = await api(`/api/admin/orders/${o6}/status`, {
    method: "PUT",
    token: userToken,
    body: { status: "confirmed" },
  });
  check(
    "TC-FR18-06",
    "Kiểm soát truy cập: user thường KHÔNG được đổi trạng thái đơn (FR-12/SEC-03)",
    userSetStatus.status === 401 || userSetStatus.status === 403,
    "PUT /admin/orders/:id/status bằng token user → 401/403",
    `status=${userSetStatus.status} (${userSetStatus.status === 200 ? "user ĐỔI ĐƯỢC trạng thái!" : ""})`,
  );

  // ---------- TC-FR18-07: User thường không được xem đơn của người khác ----------
  const userViewAll = await api("/api/admin/orders", { token: userToken });
  check(
    "TC-FR18-07",
    "Kiểm soát truy cập: user thường KHÔNG được xem /admin/orders",
    userViewAll.status === 401 || userViewAll.status === 403,
    "GET /admin/orders bằng token user → 401/403",
    `status=${userViewAll.status} (${userViewAll.status === 200 ? "user XEM ĐƯỢC toàn bộ đơn!" : ""})`,
  );

  // ---------- TC-FR18-08: (FR-10) User không được hủy đơn đang shipping ----------
  const o8 = await createOrder(userToken);
  await setStatus(adminToken, o8, "confirmed");
  await setStatus(adminToken, o8, "shipping"); // giờ đơn đang shipping
  const userCancel = await api(`/api/orders/${o8}/cancel`, {
    method: "PUT",
    token: userToken,
  });
  const o8after = (await api("/api/admin/orders", { token: adminToken })).body.find(
    (o) => o.id === o8,
  );
  check(
    "TC-FR18-08",
    "(FR-10) User KHÔNG được tự hủy đơn đang 'shipping'",
    userCancel.status >= 400 && o8after?.status === "shipping",
    "yêu cầu hủy bị từ chối; đơn vẫn 'shipping'",
    `cancelStatus=${userCancel.status}, đơn sau đó='${o8after?.status}'`,
  );

  // ---------- TC-FR18-09: Địa chỉ hiển thị an toàn (kiểm tra code) ----------
  // Không kiểm tra qua API được -> đánh dấu theo kết quả đọc mã (đã xác định FAIL).
  console.log(
    "[FAIL] TC-FR18-09 — Địa chỉ giao hàng phải hiển thị an toàn (SEC-04)",
  );
  console.log(
    "        Expected: render dạng text thuần",
  );
  console.log(
    "        Actual  : frontend-admin/src/App.jsx:801 dùng dangerouslySetInnerHTML → XSS\n",
  );
  fail++;

  console.log("========================================");
  console.log(
    `TỔNG KẾT: ${pass} PASS / ${fail} FAIL (tổng ${pass + fail})`,
  );
  console.log("========================================");
})();
