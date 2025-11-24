"use strict";

const $ = (sel) => document.querySelector(sel);

/* ---------- AUTH CONSTANTS ---------- */
const ROLE_KEY = "pra_role";
const USER_KEY = "pra_user";
const USERS_KEY = "pra_users";

/* ---------- DB CONSTANTS ---------- */
const DB_NAME = "pra_full_v2"; // new name so fresh seed
const DB_VERSION = 1;
let db = null;
let PRODUCTS = [];
let salesChart = null;
let currentRole = null;
let currentUser = "";

/* ---------- ENTRY ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page;
  if (page === "login") {
    initLoginPage();
  } else if (page === "register") {
    initRegisterPage();
  } else if (page === "otp") {
    initOtpPage();
  } else if (page === "dashboard") {
    initDashboardPage();
  }
});

/* ======================================================
   USER STORAGE HELPERS
   ====================================================== */
function getUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function findUserByUsername(username) {
  return getUsers().find((u) => u.username === username);
}

function findUserByPhone(phone) {
  return getUsers().find((u) => u.phone === phone);
}

/* ======================================================
   LOGIN PAGE
   ====================================================== */
function initLoginPage() {
  // fresh login every time
  localStorage.removeItem(ROLE_KEY);
  localStorage.removeItem(USER_KEY);

  const guestBtn = $("#guestLoginBtn");
  const regBtn = $("#registeredLoginBtn");
  const usernameInput = $("#regUsername");
  const passwordInput = $("#regPassword");
  const errorBox = $("#loginError");

  guestBtn.addEventListener("click", () => {
    localStorage.setItem(ROLE_KEY, "guest");
    window.location.href = "dashboard.html";
  });

  regBtn.addEventListener("click", () => {
    const username = (usernameInput.value || "").trim();
    const password = passwordInput.value || "";
    errorBox.textContent = "";

    if (!username) {
      errorBox.textContent = "Enter username.";
      return;
    }
    if (!password) {
      errorBox.textContent = "Enter password.";
      return;
    }

    const user = findUserByUsername(username);
    if (!user) {
      errorBox.textContent = "User not found. Please register first.";
      return;
    }
    if (user.password !== password) {
      errorBox.textContent = "Incorrect password.";
      return;
    }

    localStorage.setItem(ROLE_KEY, "registered");
    localStorage.setItem(USER_KEY, username);
    window.location.href = "dashboard.html";
  });
}

/* ======================================================
   REGISTER PAGE
   ====================================================== */
function initRegisterPage() {
  const usernameInput = $("#newUsername");
  const phoneInput = $("#newPhone");
  const passInput = $("#newPassword");
  const pass2Input = $("#newPasswordConfirm");
  const btn = $("#registerBtn");
  const errorBox = $("#registerError");
  const successBox = $("#registerSuccess");

  errorBox.textContent = "";
  successBox.textContent = "";

  btn.addEventListener("click", () => {
    const username = (usernameInput.value || "").trim();
    const phone = (phoneInput.value || "").trim();
    const pass = passInput.value || "";
    const pass2 = pass2Input.value || "";

    errorBox.textContent = "";
    successBox.textContent = "";

    if (!username) {
      errorBox.textContent = "Username is required.";
      return;
    }
    if (!phone) {
      errorBox.textContent = "Phone number is required.";
      return;
    }
    if (!/^\d{10}$/.test(phone)) {
      errorBox.textContent = "Phone number must be 10 digits.";
      return;
    }
    if (!pass) {
      errorBox.textContent = "Password is required.";
      return;
    }
    if (pass.length < 4) {
      errorBox.textContent = "Password must be at least 4 characters.";
      return;
    }
    if (pass !== pass2) {
      errorBox.textContent = "Passwords do not match.";
      return;
    }

    const users = getUsers();
    if (users.some((u) => u.username === username)) {
      errorBox.textContent = "Username already exists. Choose another.";
      return;
    }
    if (users.some((u) => u.phone === phone)) {
      errorBox.textContent = "This phone number is already registered.";
      return;
    }

    users.push({ username, password: pass, phone });
    saveUsers(users);

    successBox.textContent = "Registered successfully! Redirecting to login...";
    setTimeout(() => {
      window.location.href = "login.html";
    }, 1200);
  });
}

/* ======================================================
   OTP PAGE (FRONTEND DEMO)
   ====================================================== */
function generateOtpCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function initOtpPage() {
  const phoneInput = $("#otpPhone");
  const sendBtn = $("#sendOtpBtn");
  const verifyBtn = $("#verifyOtpBtn");
  const resendBtn = $("#resendOtpBtn");
  const otpArea = $("#otpArea");
  const otpBoxes = document.querySelectorAll(".otpBox");
  const otpTimer = $("#otpTimer");

  let generatedOTP = "";
  let otpUser = null;
  let timerInterval;

  function startTimer() {
    let timeLeft = 60;
    resendBtn.style.display = "none";

    timerInterval = setInterval(() => {
      otpTimer.textContent = `OTP expires in ${timeLeft}s`;
      timeLeft--;

      if (timeLeft < 0) {
        clearInterval(timerInterval);
        otpTimer.textContent = "OTP expired.";
        resendBtn.style.display = "block";
      }
    }, 1000);
  }

  // auto move focus between OTP boxes
  otpBoxes.forEach((box, i) => {
    box.addEventListener("input", () => {
      if (box.value && i < otpBoxes.length - 1) otpBoxes[i + 1].focus();
    });
    box.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && !box.value && i > 0) {
        otpBoxes[i - 1].focus();
      }
    });
  });

  sendBtn.addEventListener("click", () => {
    const phone = phoneInput.value.trim();
    if (!/^\d{10}$/.test(phone)) {
      alert("Enter a valid 10-digit phone number.");
      return;
    }

    const user = findUserByPhone(phone);
    if (!user) {
      alert("No user registered with this phone. Please register first.");
      return;
    }

    otpUser = user;
    generatedOTP = generateOtpCode();

    // DEMO ONLY: show OTP in alert (no real SMS)
    alert("Demo OTP (frontend only): " + generatedOTP);

    otpArea.style.display = "block";
    otpBoxes.forEach((b) => (b.value = ""));
    otpBoxes[0].focus();

    clearInterval(timerInterval);
    startTimer();
  });

  resendBtn.addEventListener("click", () => {
    if (!otpUser) {
      alert("Enter phone and send OTP first.");
      return;
    }
    generatedOTP = generateOtpCode();
    alert("New OTP (frontend only): " + generatedOTP);

    otpBoxes.forEach((b) => (b.value = ""));
    otpBoxes[0].focus();

    clearInterval(timerInterval);
    startTimer();
  });

  verifyBtn.addEventListener("click", () => {
    if (!otpUser) {
      alert("Please request OTP first.");
      return;
    }
    const entered = Array.from(otpBoxes).map((b) => b.value).join("");

    if (entered === generatedOTP) {
      alert("OTP verified!");
      localStorage.setItem(ROLE_KEY, "registered");
      localStorage.setItem(USER_KEY, otpUser.username);
      window.location.href = "dashboard.html";
    } else {
      alert("Incorrect OTP.");
    }
  });
}

/* ======================================================
   DASHBOARD PAGE
   ====================================================== */
async function initDashboardPage() {
  currentRole = localStorage.getItem(ROLE_KEY);
  currentUser = localStorage.getItem(USER_KEY) || "";

  if (!currentRole) {
    window.location.href = "login.html";
    return;
  }

  const roleText = $("#roleText");
  const statusSubtitle = $("#statusSubtitle");

  if (currentRole === "registered") {
    roleText.textContent = currentUser ? `Registered (${currentUser})` : "Registered";
    statusSubtitle.textContent = "Full access: add, edit, delete, and review.";
  } else {
    roleText.textContent = "Guest";
    statusSubtitle.textContent = "View-only mode. Login as registered for full access.";
  }

  $("#logoutBtn").addEventListener("click", () => {
    localStorage.removeItem(ROLE_KEY);
    localStorage.removeItem(USER_KEY);
    window.location.href = "login.html";
  });

  await openDB();
  await seedIfEmpty();
  initYearSelect();
  wireDashboardEvents();
  await refreshProducts();
}

/* ======================================================
   INDEXEDDB
   ====================================================== */
function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains("products")) {
        db.createObjectStore("products", { keyPath: "id" });
      }
    };

    req.onsuccess = () => {
      db = req.result;
      resolve();
    };
    req.onerror = () => reject(req.error);
  });
}

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

async function dbAddOrUpdateProduct(p) {
  const tx = db.transaction(["products"], "readwrite");
  const store = tx.objectStore("products");
  return new Promise((res, rej) => {
    const req = store.put(p);
    req.onsuccess = () => res();
    req.onerror = () => rej(req.error);
  });
}

async function dbDeleteProduct(id) {
  const tx = db.transaction(["products"], "readwrite");
  const store = tx.objectStore("products");
  return new Promise((res, rej) => {
    const req = store.delete(id);
    req.onsuccess = () => res();
    req.onerror = () => rej(req.error);
  });
}

async function dbClearAll() {
  const tx = db.transaction(["products"], "readwrite");
  const store = tx.objectStore("products");
  return new Promise((res, rej) => {
    const req = store.clear();
    req.onsuccess = () => res();
    req.onerror = () => rej(req.error);
  });
}

async function dbGetAllProducts() {
  const tx = db.transaction(["products"], "readonly");
  const store = tx.objectStore("products");
  return new Promise((res, rej) => {
    const req = store.getAll();
    req.onsuccess = () => res(req.result || []);
    req.onerror = () => rej(req.error);
  });
}

/* ======================================================
   SEED DATA (10 categories × 10 products = 100)
   ====================================================== */
const PRICE_RANGE = {
  Smartphones: [10000, 120000],
  Laptops: [35000, 250000],
  Smartwatches: [2000, 50000],
  Headphones: [800, 40000],
  Televisions: [15000, 300000],
  Cameras: [15000, 350000],
  Tablets: [8000, 150000],
  "Gaming Consoles": [25000, 90000],
  Speakers: [1500, 80000],
  "Home Appliances": [3000, 200000]
};

const CATALOG = {
  Smartphones: [
    "iPhone 15 Pro Max",
    "Samsung Galaxy S24 Ultra",
    "Google Pixel 9 Pro",
    "OnePlus 12R",
    "Xiaomi 14 Ultra",
    "Realme GT 6 Pro",
    "Vivo X100 Pro",
    "Oppo Find X7 Ultra",
    "Motorola Edge 50 Ultra",
    "Asus ROG Phone 8"
  ],
  Laptops: [
    "MacBook Air M3",
    "MacBook Pro M3",
    "Dell XPS 15",
    "Lenovo ThinkPad X1 Carbon",
    "HP Spectre x360 16",
    "Asus ROG Strix G16",
    "Acer Predator Helios 16",
    "MSI Stealth 14 Studio",
    "Samsung Galaxy Book 4 Pro",
    "Microsoft Surface Laptop 6"
  ],
  Smartwatches: [
    "Apple Watch Series 9",
    "Samsung Galaxy Watch 6 Classic",
    "Boat Ultima Chronos",
    "Amazfit GTR 4",
    "Noise ColorFit Pro 5",
    "FireBoltt Invincible Plus",
    "Fossil Gen 6",
    "Garmin Forerunner 265",
    "OnePlus Watch 2",
    "Fitbit Versa 4"
  ],
  Headphones: [
    "Sony WH-1000XM5",
    "Bose QuietComfort 45",
    "Apple AirPods Max",
    "JBL Tour One M2",
    "Boat Nirvana 751",
    "Sennheiser HD 450BT",
    "Skullcandy Crusher Evo",
    "AKG Y600NC",
    "Marshall Monitor II ANC",
    "Anker Soundcore Life Q35"
  ],
  Televisions: [
    "Samsung Neo QLED 8K",
    "Sony Bravia XR A80L OLED",
    "LG C3 OLED Evo",
    "TCL C755 QLED",
    "OnePlus TV Q2 Pro",
    "Vu GloLED 4K",
    "Hisense U7K Mini-LED",
    "Mi X Pro QLED",
    "Realme 4K Smart TV",
    "Acer H Series 4K"
  ],
  Cameras: [
    "Canon EOS R6 Mark II",
    "Sony A7 IV",
    "Nikon Z6 II",
    "Fujifilm X-T5",
    "Panasonic Lumix GH6",
    "Canon EOS R8",
    "Sony A7C II",
    "Nikon Z8",
    "Fujifilm X-S20",
    "GoPro Hero 12 Black"
  ],
  Tablets: [
    "iPad Pro M2 12.9",
    "Samsung Galaxy Tab S9 Ultra",
    "Lenovo Tab P12 Pro",
    "Xiaomi Pad 6 Pro",
    "Realme Pad X",
    "iPad Air M2",
    "OnePlus Pad",
    "Huawei MatePad Pro",
    "Oppo Pad 2",
    "Amazon Fire Max 11"
  ],
  "Gaming Consoles": [
    "PlayStation 5 Slim",
    "Xbox Series X",
    "Nintendo Switch OLED",
    "Steam Deck OLED",
    "Asus ROG Ally",
    "Xbox Series S",
    "Logitech G Cloud",
    "AYANEO 2S",
    "Lenovo Legion Go",
    "Nintendo Switch Lite"
  ],
  Speakers: [
    "Sony SRS-XE300",
    "JBL Charge 5",
    "Boat Stone 1500",
    "Marshall Acton III",
    "Bose SoundLink Flex",
    "Sony HT-S40R Soundbar",
    "JBL Bar 9.1",
    "Boat Aavante Bar 2500",
    "Sonos One Gen 2",
    "Blaupunkt BTW300 Bluetooth Speaker"
  ],
  "Home Appliances": [
    "LG 1.5 Ton Dual Inverter AC",
    "Samsung 8kg Front Load Washing Machine",
    "Whirlpool 265L Double Door Refrigerator",
    "Philips Air Fryer XL",
    "Dyson V12 Detect Slim Vacuum Cleaner",
    "Bosch 13 Place Dishwasher",
    "IFB 6kg Fully Automatic Washing Machine",
    "Prestige Induction Cooktop 2200W",
    "Crompton SilentPro Ceiling Fan",
    "Havells Instanio 3L Water Geyser"
  ]
};

function randomInRange(min, max) {
  return Math.round(min + Math.random() * (max - min));
}

function randomRating() {
  return 3 + Math.floor(Math.random() * 3); // 3–5
}

function imgFor(category, model) {
  const keywords = `${category},${model}`;
  return `https://source.unsplash.com/160x160/?${encodeURIComponent(keywords)}`;
}

async function seedIfEmpty() {
  const existing = await dbGetAllProducts();
  if (existing.length) return;

  for (const [cat, models] of Object.entries(CATALOG)) {
    const [min, max] = PRICE_RANGE[cat] || [20000, 80000];
    for (const m of models) {
      const baseRating = randomRating();
      const product = {
        id: uid(),
        name: m,
        category: cat,
        description: `${cat} model`,
        price: randomInRange(min, max),
        link: "",
        image: imgFor(cat, m),
        rating: baseRating,
        reviews: [
          {
            id: uid(),
            rating: baseRating,
            text: "Good value for the price.",
            date: Date.now() - Math.floor(Math.random() * 1e7)
          }
        ]
      };
      await dbAddOrUpdateProduct(product);
    }
  }
}

/* ======================================================
   PRODUCTS / REVIEWS
   ====================================================== */
async function refreshProducts() {
  PRODUCTS = await dbGetAllProducts();
  fillCategoryOptions();
  renderProducts();
}

function getReviews(p) {
  return Array.isArray(p.reviews) ? p.reviews : [];
}

function computeAggregator(p) {
  const reviews = getReviews(p);
  if (reviews.length) {
    const sum = reviews.reduce((acc, r) => acc + (Number(r.rating) || 0), 0);
    return Math.round((sum / reviews.length) * 10) / 10;
  }
  if (typeof p.rating === "number") {
    return Math.round(p.rating * 10) / 10;
  }
  return 0;
}

function ratingStars(n) {
  const r = Math.max(0, Math.min(5, Math.round(n)));
  return "★".repeat(r) + "☆".repeat(5 - r);
}

function formatDate(ts) {
  if (!ts) return "";
  return new Date(ts).toLocaleDateString();
}

/* ======================================================
   FILTERS & RENDER
   ====================================================== */
const FUI = {
  search: () => $("#search"),
  category: () => $("#filterCategory"),
  min: () => $("#filterMin"),
  max: () => $("#filterMax"),
  rating: () => $("#filterRating"),
  sort: () => $("#sortBy")
};

function fillCategoryOptions() {
  const select = FUI.category();
  const categories = Array.from(
    new Set(PRODUCTS.map((p) => p.category).filter(Boolean))
  ).sort();
  select.innerHTML =
    '<option value="">All</option>' +
    categories.map((c) => `<option value="${c}">${c}</option>`).join("");
}

function applyFilters() {
  const searchVal = (FUI.search().value || "").toLowerCase().trim();
  const cat = FUI.category().value || "";
  const min = parseFloat(FUI.min().value || "0") || 0;
  const max =
    FUI.max().value && !isNaN(parseFloat(FUI.max().value))
      ? parseFloat(FUI.max().value)
      : Infinity;
  const minRating = parseInt(FUI.rating().value || "0", 10) || 0;
  const sortBy = FUI.sort().value || "name-asc";

  let list = PRODUCTS.slice();

  list = list.filter((p) => {
    if (cat && p.category !== cat) return false;

    const combined = (p.name + " " + (p.description || "")).toLowerCase();
    if (searchVal && !combined.includes(searchVal)) return false;

    const price = typeof p.price === "number" ? p.price : 0;
    if (price < min || price > max) return false;

    const agg = computeAggregator(p);
    if (agg < minRating) return false;

    return true;
  });

  if (sortBy === "name-asc") {
    list.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortBy === "name-desc") {
    list.sort((a, b) => b.name.localeCompare(a.name));
  } else if (sortBy === "price-asc") {
    list.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
  } else if (sortBy === "price-desc") {
    list.sort((a, b) => (b.price ?? -Infinity) - (a.price ?? -Infinity));
  }

  return list;
}

function renderProducts() {
  const container = $("#products");
  container.innerHTML = "";

  const filtered = applyFilters();

  if (!filtered.length) {
    const empty = document.createElement("div");
    empty.className = "tiny muted";
    empty.textContent = "No products match your filters.";
    container.appendChild(empty);
    updateSalesChart(filtered);
    return;
  }

  filtered.forEach((p) => {
    const card = document.createElement("div");
    card.className = "product-card";

    // thumbnail
    const thumb = document.createElement("div");
    thumb.className = "product-thumb";
    const img = document.createElement("img");
    img.loading = "lazy";
    img.alt = p.name;
    img.src = p.image || "";
    img.onerror = () => {
      img.src =
        "data:image/svg+xml;utf8," +
        encodeURIComponent(
          "<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><rect width='100%' height='100%' fill='#e5e7eb'/><text x='50%' y='50%' font-size='14' text-anchor='middle' dominant-baseline='middle' fill='#6b7280'>No image</text></svg>"
        );
    };
    thumb.appendChild(img);

    // main content
    const main = document.createElement("div");
    main.className = "product-main";

    const h3 = document.createElement("h3");
    h3.textContent = p.name;
    main.appendChild(h3);

    if (p.category) {
      const cat = document.createElement("div");
      cat.className = "category-pill";
      cat.textContent = p.category;
      main.appendChild(cat);
    }

    const agg = computeAggregator(p);
    const priceRating = document.createElement("div");
    priceRating.className = "price-rating";
    priceRating.textContent = `₹${p.price.toLocaleString()} • ${agg.toFixed(1)}★`;
    main.appendChild(priceRating);

    if (p.description) {
      const desc = document.createElement("div");
      desc.className = "desc";
      desc.textContent = p.description;
      main.appendChild(desc);
    }

    // reviews
    const reviewsWrap = document.createElement("div");
    reviewsWrap.className = "reviews-wrap";

    const reviews = getReviews(p);
    if (reviews.length) {
      reviews
        .slice()
        .sort((a, b) => (b.date || 0) - (a.date || 0))
        .slice(0, 4)
        .forEach((r) => {
          const item = document.createElement("div");
          item.className = "review-item";
          item.innerHTML = `<span class="review-stars">${ratingStars(
            r.rating
          )}</span> — ${r.text} <span class="muted tiny">(${formatDate(
            r.date
          )})</span>`;
          reviewsWrap.appendChild(item);
        });
    } else {
      const item = document.createElement("div");
      item.className = "review-item muted tiny";
      item.textContent = "No reviews yet.";
      reviewsWrap.appendChild(item);
    }

    main.appendChild(reviewsWrap);

    // actions
    const acts = document.createElement("div");
    acts.className = "product-actions";

    const reviewBtn = document.createElement("button");
    reviewBtn.className = "btn ghost small";
    reviewBtn.textContent = "Add review";
    reviewBtn.addEventListener("click", async () => {
      if (currentRole !== "registered") {
        alert("Only registered users can add reviews.");
        return;
      }
      const ratingStr = prompt("Rating (1–5)", "5");
      if (!ratingStr) return;
      const rating = parseInt(ratingStr, 10);
      if (!(rating >= 1 && rating <= 5)) {
        alert("Rating must be between 1 and 5.");
        return;
      }
      const text = prompt("Review text", "");
      if (!text) return;

      const updated = {
        ...p,
        reviews: [...getReviews(p), { id: uid(), rating, text, date: Date.now() }]
      };
      await dbAddOrUpdateProduct(updated);
      await refreshProducts();
    });
    acts.appendChild(reviewBtn);

    const editBtn = document.createElement("button");
    editBtn.className = "btn ghost small";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", async () => {
      if (currentRole !== "registered") {
        alert("Only registered users can edit products.");
        return;
      }
      const name = prompt("Product name", p.name) || p.name;
      const desc =
        prompt("Description", p.description || "") || p.description || "";
      const priceStr =
        prompt("Price (₹)", String(p.price)) || String(p.price);
      const price = parseFloat(priceStr) || p.price;
      const link = prompt("Product link URL", p.link || "") || p.link || "";

      const updated = { ...p, name, description: desc, price, link };
      await dbAddOrUpdateProduct(updated);
      await refreshProducts();
    });
    acts.appendChild(editBtn);

    const delBtn = document.createElement("button");
    delBtn.className = "btn ghost small";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", async () => {
      if (currentRole !== "registered") {
        alert("Only registered users can delete products.");
        return;
      }
      if (!confirm("Delete this product and its reviews?")) return;
      await dbDeleteProduct(p.id);
      await refreshProducts();
    });
    acts.appendChild(delBtn);

    card.appendChild(thumb);
    card.appendChild(main);
    card.appendChild(acts);

    container.appendChild(card);
  });

  updateSalesChart(filtered);
}

/* ======================================================
   EXPORT / IMPORT
   ====================================================== */
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function exportCSV() {
  const rows = applyFilters();
  const header = ["name", "category", "price", "aggregatorScore", "description", "link"];
  const lines = [
    header.join(","),
    ...rows.map((p) => {
      const agg = computeAggregator(p);
      const vals = [
        p.name || "",
        p.category || "",
        typeof p.price === "number" ? p.price : "",
        agg,
        (p.description || "").replace(/\r?\n/g, " "),
        p.link || ""
      ];
      return vals
        .map((v) => {
          const s = String(v);
          if (s.includes(",") || s.includes('"') || s.includes("\n")) {
            return `"${s.replace(/"/g, '""')}"`;
          }
          return s;
        })
        .join(",");
    })
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
  downloadBlob(blob, "products.csv");
}

function exportJSON() {
  const blob = new Blob([JSON.stringify(PRODUCTS, null, 2)], {
    type: "application/json;charset=utf-8"
  });
  downloadBlob(blob, "products.json");
}

async function importJSONFile(file) {
  const text = await file.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    alert("Invalid JSON file.");
    return;
  }
  if (!Array.isArray(data)) {
    alert("JSON must be an array of products.");
    return;
  }
  await dbClearAll();
  for (const p of data) {
    const prod = {
      id: p.id || uid(),
      name: p.name || "Untitled",
      category: p.category || "",
      description: p.description || "",
      price: typeof p.price === "number" ? p.price : parseFloat(p.price) || 0,
      link: p.link || "",
      image: p.image || imgFor(p.category || "Misc", p.name || "Product"),
      rating: typeof p.rating === "number" ? p.rating : 0,
      reviews: Array.isArray(p.reviews) ? p.reviews : []
    };
    await dbAddOrUpdateProduct(prod);
  }
  await refreshProducts();
}

/* ======================================================
   CHART
   ====================================================== */
function initYearSelect() {
  const select = $("#salesYear");
  const label = $("#salesYearLabel");
  const current = new Date().getFullYear();
  const years = [current, current - 1, current - 2];
  select.innerHTML = years.map((y) => `<option value="${y}">${y}</option>`).join("");
  select.value = String(current);
  label.textContent = String(current);
}

function generateMonthlySales(filtered) {
  const baseCount = filtered.length || 1;
  const months = [
    "Jan","Feb","Mar","Apr","May","Jun",
    "Jul","Aug","Sep","Oct","Nov","Dec"
  ];
  const values = months.map(
    () => 30000 + Math.round(Math.random() * 15000 * baseCount)
  );
  return { labels: months, values };
}

function createSalesChart(filtered) {
  const ctx = document.getElementById("salesChart").getContext("2d");
  const { labels, values } = generateMonthlySales(filtered);

  if (window.ChartDataLabels) {
    Chart.register(window.ChartDataLabels);
  }

  salesChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [{ label: "Revenue (₹)", data: values }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        datalabels: {
          anchor: "end",
          align: "end",
          formatter: (v) => `₹${(v / 1000).toFixed(0)}k`,
          clamp: true
        }
      },
      scales: {
        y: {
          ticks: {
            callback: (v) => `₹${(v / 1000).toFixed(0)}k`
          }
        }
      }
    }
  });
}

function updateSalesChart(filtered) {
  const yearSelect = $("#salesYear");
  const label = $("#salesYearLabel");
  label.textContent = yearSelect.value;

  if (!salesChart) {
    createSalesChart(filtered);
    return;
  }
  const { labels, values } = generateMonthlySales(filtered);
  salesChart.data.labels = labels;
  salesChart.data.datasets[0].data = values;
  salesChart.update();
}

function downloadChartPNG() {
  if (!salesChart) return;
  const url = salesChart.toBase64Image("image/png", 1.0);
  const a = document.createElement("a");
  a.href = url;
  a.download = "sales-chart.png";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/* ======================================================
   DASHBOARD EVENTS
   ====================================================== */
function wireDashboardEvents() {
  // filters
  ["input", "change"].forEach((evt) => {
    $("#search").addEventListener(evt, renderProducts);
    $("#filterCategory").addEventListener(evt, renderProducts);
    $("#filterMin").addEventListener(evt, renderProducts);
    $("#filterMax").addEventListener(evt, renderProducts);
    $("#filterRating").addEventListener(evt, renderProducts);
    $("#sortBy").addEventListener(evt, renderProducts);
  });

  $("#resetFilters").addEventListener("click", () => {
    $("#search").value = "";
    $("#filterCategory").value = "";
    $("#filterMin").value = "0";
    $("#filterMax").value = "200000";
    $("#filterRating").value = "0";
    $("#sortBy").value = "name-asc";
    renderProducts();
  });

  // add product
  $("#addProduct").addEventListener("click", async () => {
    if (currentRole !== "registered") {
      alert("Only registered users can add products.");
      return;
    }
    const name = $("#productName").value.trim();
    if (!name) {
      alert("Enter product name.");
      return;
    }
    const desc = $("#productDesc").value.trim();
    const link = $("#productLink").value.trim();
    const category = prompt("Category (e.g. Smartphones, Laptops)", "Custom") || "Custom";
    const price = parseFloat(prompt("Price (₹)", "0") || "0") || 0;

    const prod = {
      id: uid(),
      name,
      category,
      description: desc,
      price,
      link,
      image: imgFor(category, name),
      rating: 0,
      reviews: []
    };
    await dbAddOrUpdateProduct(prod);

    $("#productName").value = "";
    $("#productDesc").value = "";
    $("#productLink").value = "";

    await refreshProducts();
  });

  // clear all
  $("#clearAll").addEventListener("click", async () => {
    if (currentRole !== "registered") {
      alert("Only registered users can clear data.");
      return;
    }
    if (!confirm("Delete ALL products and reviews from this browser?")) return;
    await dbClearAll();
    await refreshProducts();
  });

  // export / import
  $("#exportCSV").addEventListener("click", exportCSV);
  $("#exportJSON").addEventListener("click", exportJSON);
  $("#importBtn").addEventListener("click", () => $("#importFile").click());
  $("#importFile").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    await importJSONFile(file);
    e.target.value = "";
  });

  // chart events
  $("#regenerateSales").addEventListener("click", () => {
    updateSalesChart(applyFilters());
  });
  $("#salesYear").addEventListener("change", () => {
    updateSalesChart(applyFilters());
  });
  $("#downloadChart").addEventListener("click", downloadChartPNG);
}
