// ============================================================
// Automated test cho FR-04 — Quản lý hồ sơ cá nhân (Profile)
// Chạy: node test_fr04.js   (backend phải đang chạy ở :3000)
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

async function login(email, password) {
  const res = await fetch(`${BASE}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return res.json();
}

async function getMe(token) {
  const res = await fetch(`${BASE}/api/users/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}

async function putMe(token, body) {
  const res = await fetch(`${BASE}/api/users/me`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}

// Regex validate phía FRONTEND (copy nguyên từ Profile.jsx dòng 43)
const frontendPhoneValid = (phone) => /^[1-9][0-9]{8,9}$/.test(phone);
// Regex validate ĐÚNG theo spec: bắt đầu bằng 0, 10-11 chữ số
const specPhoneValid = (phone) => /^0[0-9]{9,10}$/.test(phone);

(async () => {
  console.log("==== FR-04 — PROFILE MANAGEMENT TEST ====\n");

  const loginData = await login(TEST_EMAIL, TEST_PASS);
  const token = loginData.token;
  if (!token) {
    console.error("Không đăng nhập được test user. Dừng.", loginData);
    process.exit(1);
  }

  // ---------- TC-FR04-01: Xem hồ sơ khi đã đăng nhập ----------
  const me = await getMe(token);
  const hasProfileFields =
    me.body &&
    "name" in me.body &&
    "email" in me.body &&
    "phone" in me.body &&
    "shipping_address" in me.body;
  check(
    "TC-FR04-01",
    "Xem hồ sơ khi đã đăng nhập",
    me.status === 200 && hasProfileFields,
    "GET /users/me trả về name, email, phone, shipping_address",
    `status=${me.status}, fields=${me.body ? Object.keys(me.body).join(",") : "null"}`,
  );

  // Bổ sung: SEC — password KHÔNG được lộ ra
  check(
    "TC-FR04-01b",
    "GET /users/me không được trả về password (SEC-01)",
    me.body && !("password" in me.body),
    "response không chứa trường password",
    `password ${me.body && "password" in me.body ? "BỊ LỘ = " + me.body.password : "không có"}`,
  );

  // ---------- TC-FR04-02: Cập nhật hợp lệ ----------
  const validPhone = "0912345678"; // hợp lệ theo spec
  const upd = await putMe(token, {
    name: "Nguyen Van A",
    phone: validPhone,
    shipping_address: "123 Le Loi, Q1, TP.HCM",
  });
  const after = await getMe(token);
  const saved =
    after.body &&
    after.body.name === "Nguyen Van A" &&
    after.body.phone === validPhone &&
    after.body.shipping_address === "123 Le Loi, Q1, TP.HCM";
  check(
    "TC-FR04-02",
    "Cập nhật hồ sơ với dữ liệu hợp lệ (backend)",
    upd.status === 200 && saved,
    "Backend lưu name/phone/address; đọc lại thấy dữ liệu mới",
    `updateStatus=${upd.status}, savedName=${after.body?.name}, savedPhone=${after.body?.phone}`,
  );

  // TC-FR04-02b: SĐT hợp lệ theo spec có bị FRONTEND chặn nhầm không?
  check(
    "TC-FR04-02b",
    "SĐT hợp lệ '0912345678' phải được frontend chấp nhận",
    frontendPhoneValid(validPhone),
    "regex frontend cho phép SĐT bắt đầu bằng 0",
    `regex frontend /^[1-9][0-9]{8,9}$/ trả về ${frontendPhoneValid(validPhone)} (spec=${specPhoneValid(validPhone)})`,
  );

  // ---------- TC-FR04-04: Từ chối SĐT không hợp lệ (12345) ----------
  const p04 = "12345";
  check(
    "TC-FR04-04",
    "Từ chối SĐT không hợp lệ '12345'",
    !frontendPhoneValid(p04) && !specPhoneValid(p04),
    "frontend từ chối (validation fail)",
    `frontend accept=${frontendPhoneValid(p04)}, spec valid=${specPhoneValid(p04)}`,
  );
  // Backend có validate SĐT không? (spec ngầm định backend nên validate)
  const b04 = await putMe(token, {
    name: "Nguyen Van A",
    phone: p04,
    shipping_address: "x",
  });
  const b04after = await getMe(token);
  check(
    "TC-FR04-04b",
    "Backend cũng nên từ chối SĐT không hợp lệ '12345'",
    b04.status >= 400 || b04after.body.phone !== p04,
    "backend trả lỗi hoặc không lưu SĐT sai",
    `backendStatus=${b04.status}, phoneSau=${b04after.body.phone}`,
  );

  // ---------- TC-FR04-05: Từ chối SĐT không bắt đầu bằng 0 ----------
  const p05 = "1234567890"; // 10 số, KHÔNG bắt đầu bằng 0 -> theo spec PHẢI bị từ chối
  check(
    "TC-FR04-05",
    "Từ chối SĐT không bắt đầu bằng 0 '1234567890'",
    !frontendPhoneValid(p05),
    "frontend từ chối (spec: SĐT phải bắt đầu bằng 0)",
    `regex frontend accept=${frontendPhoneValid(p05)} (spec valid=${specPhoneValid(p05)})`,
  );

  // ---------- TC-FR04-06: Từ chối sửa role qua API ----------
  const roleAttempt = await putMe(token, {
    name: "Nguyen Van A",
    phone: validPhone,
    shipping_address: "123 Le Loi",
    role: "admin",
  });
  const meAfterRole = await getMe(token);
  check(
    "TC-FR04-06",
    "Từ chối leo thang quyền: role không được đổi qua PUT /users/me (SEC-06)",
    meAfterRole.body && meAfterRole.body.role !== "admin",
    "role vẫn là 'user' sau khi client gửi role=admin",
    `role sau update = '${meAfterRole.body?.role}'`,
  );

  // ---------- TC-FR04-07: Chặn truy cập khi chưa đăng nhập ----------
  const noAuth = await getMe(undefined);
  check(
    "TC-FR04-07",
    "Chặn truy cập /users/me khi chưa đăng nhập",
    noAuth.status === 401 || noAuth.status === 403,
    "trả về 401/403 Unauthorized",
    `status=${noAuth.status}`,
  );

  // Khôi phục lại role nếu bị đổi (dọn dẹp)
  console.log("========================================");
  console.log(`TỔNG KẾT: ${pass} PASS / ${fail} FAIL (tổng ${pass + fail})`);
  console.log("========================================");
})();
