// SKYFLY - Flight Booking System

const CITY = { // kode: [nama, faktor harga, foto]
    CGK: ["Jakarta", 1, "img/jakarta.jpg"],
    DPS: ["Bali", 1, "img/bali.jpg"],
    SUB: ["Surabaya", 0.7, "img/surabaya.jpg"],
    YIA: ["Yogyakarta", 0.6, "img/yogyakarta.jpg"],
    KNO: ["Medan", 1.4, "img/medan.jpg"],
    UPG: ["Makassar", 1.5, "img/makkasar.jpg"]
};

const AIRLINES = [
    { key: "garuda", fn: "GA", name: "Garuda Indonesia", tag: "The Airline of Indonesia", dep: 480, mins: 135, price: 1235000, logo: "img/garuda.png" },
    { key: "lion", fn: "JT", name: "Lion Air", tag: "We make people fly", dep: 570, mins: 140, price: 1150000, logo: "img/lion.png" },
    { key: "batik", fn: "ID", name: "Batik Air", tag: "Fly with Style", dep: 680, mins: 145, price: 1180000, logo: "img/batik.png" }
];

const POPULAR_ROUTES = [
    ["CGK", "DPS", "1.2M"],
    ["CGK", "SUB", "850K"],
    ["CGK", "YIA", "720K"],
    ["SUB", "DPS", "650K"],
    ["KNO", "CGK", "1.3M"],
    ["UPG", "SUB", "1.1M"],
    ["DPS", "YIA", "800K"],
    ["KNO", "UPG", "1.5M"]
];

// ---------- Helper ----------
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const pad = n => String(n).padStart(2, "0");
const hm = m => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
const rp = n => `Rp ${n.toLocaleString("id-ID")}`;
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const day = v => {
    const [y, m, d] = v.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
};
const esc = v => String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// ---------- State & Storage ----------
const KEY = "skyfly.bookings";
const dlg = $("#dlg");
let trip = "round", deals = [], selectedDeal = null, toastTimer;

const loadBookings = () => {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
};
const saveBookings = list => {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { toast("Unable to save booking."); }
};

function toast(message) {
    const el = $("#toast");
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.hidden = true), 2600);
}

const show = html => ($("#dlg-body").innerHTML = html);
const closeBtn = (label, cls = "ghost") =>
    `<div class="acts"><button type="button" class="${cls}" data-close>${label}</button></div>`;

// ---------- Setup ----------
function setup() {
    const cities = Object.entries(CITY)
        .map(([code, [name]]) => `<option value="${code}">${name} (${code})</option>`)
        .join("");
    $("#from").innerHTML = $("#to").innerHTML = cities;
    $("#from").value = "CGK";
    $("#to").value = "DPS";

    $("#pax").innerHTML = [1, 2, 3, 4, 5]
        .map(n => `<option value="${n}">${n} Adult${n > 1 ? "s" : ""}</option>`)
        .join("");

    const addDays = n => {
        const d = new Date();
        d.setDate(d.getDate() + n);
        return iso(d);
    };
    $("#dep").min = addDays(0);
    $("#dep").value = addDays(1);
    $("#ret").min = addDays(1);
    $("#ret").value = addDays(5);

    initPopularRoutes();
    renderDeals();
}

// ---------- Popular Routes & Slide ----------
function slideRouteCard(card, code) {
    const bg = card.querySelector(".route-bg");
    const city = CITY[code];
    if (!bg || !city) return;

    const nextImg = `url('${city[2]}')`;
    if (bg.style.backgroundImage === nextImg) return;

    const oldLayer = document.createElement("span");
    oldLayer.className = "route-bg slide-out";
    oldLayer.style.backgroundImage = bg.style.backgroundImage;
    card.insertBefore(oldLayer, bg);

    bg.style.backgroundImage = nextImg;
    bg.classList.remove("slide-in");
    void bg.offsetWidth;
    bg.classList.add("slide-in");

    oldLayer.addEventListener("animationend", () => {
        oldLayer.remove();
        bg.classList.remove("slide-in");
    }, { once: true });
}

function initPopularRoutes() {
    const pool = [...POPULAR_ROUTES];
    for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    $$(".route").forEach((card, i) => {
        const [from, to] = pool[i % pool.length];
        card.dataset.from = from;
        card.dataset.to = to;
        card.querySelector("b").textContent = `${CITY[from][0]} → ${CITY[to][0]}`;

        const bg = card.querySelector(".route-bg");
        if (bg) bg.style.backgroundImage = `url('${CITY[from][2]}')`;

        let showTo = true;
        setTimeout(() => {
            slideRouteCard(card, to);
            showTo = false;
            setInterval(() => {
                slideRouteCard(card, showTo ? to : from);
                showTo = !showTo;
            }, 3500);
        }, 1200 + i * 500);
    });
}

// ---------- Deals & Search ----------
function renderDeals() {
    const from = $("#from").value, to = $("#to").value;
    const pax = Number($("#pax").value);
    const date = day($("#dep").value);
    const factor = (CITY[from][1] + CITY[to][1]) / 2;

    deals = AIRLINES.map(a => {
        const mins = Math.round(a.mins * (0.6 + 0.4 * factor));
        return {
            ...a, from, to, date, mins, pax,
            isoDate: $("#dep").value,
            arr: a.dep + mins,
            total: Math.round(a.price * factor * pax / 5000) * 5000
        };
    });

    $("#deal-list").innerHTML = deals.map((d, i) => `
        <div class="deal">
            <div class="air">
                <img class="logo-b" src="${d.logo}" alt="${esc(d.name)}">
                <div><b>${esc(d.name)}</b><small>${esc(d.tag)}</small></div>
            </div>
            <div><b>${d.from} → ${d.to}</b><small>${CITY[d.from][0]} → ${CITY[d.to][0]}</small></div>
            <div><b>${hm(d.dep)}</b><small>${d.date}</small></div>
            <div class="dur">◷ ${Math.floor(d.mins / 60)}h ${pad(d.mins % 60)}m</div>
            <div><b>${hm(d.arr)}</b><small>${d.date}</small></div>
            <div class="price">${rp(d.total)}</div>
            <button class="book" data-i="${i}">Book Now</button>
        </div>`).join("");
}

function searchFlights() {
    const dep = $("#dep"), ret = $("#ret"), msg = $("#msg");
    const error = [
        [$("#from").value === $("#to").value, "Kota asal dan tujuan tidak boleh sama."],
        [!dep.value || dep.value < dep.min, "Pilih tanggal keberangkatan yang valid."],
        [trip === "round" && (!ret.value || ret.value < dep.value), "Tanggal kembali harus setelah tanggal berangkat."]
    ].find(([bad]) => bad);

    if (error) {
        msg.textContent = error[1];
        msg.hidden = false;
        return;
    }

    msg.hidden = true;
    renderDeals();
    $("#deals").scrollIntoView({ behavior: "smooth", block: "start" });
    toast("Flight search completed!");
}

// ---------- Booking ----------
function openBook(d) {
    selectedDeal = d;
    show(`
        <h2>Confirm Booking</h2>
        <div class="sum">
            <b>${esc(d.name)}</b><br>
            ${d.from} → ${d.to}<br>
            ${d.date} | ${hm(d.dep)} - ${hm(d.arr)}<br>
            ${d.pax} passenger${d.pax > 1 ? "s" : ""}<br>
            <b class="price">${rp(d.total)}</b>
        </div>
        <form id="bk">
            <label>Passenger Name
                <input name="name" type="text" required minlength="3" placeholder="As written on ID">
            </label>
            <label>Email Address
                <input name="email" type="email" required placeholder="example@email.com">
            </label>
            <div class="acts">
                <button type="button" class="ghost" data-close>Cancel</button>
                <button class="go" type="submit">Confirm Booking</button>
            </div>
        </form>`);
    dlg.showModal();
}

function confirmBook(form, d) {
    if (!d) return;
    const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
    const code = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");

    const [y, mo, dd] = d.isoDate.split("-").map(Number);
    const departAt = new Date(y, mo - 1, dd, 0, d.dep);
    const arriveAt = new Date(y, mo - 1, dd, 0, d.arr);
    const name = form.elements.name.value.trim();
    const hash = [...(code + d.key)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

    const list = loadBookings();
    list.unshift({
        code,
        status: "paid", // demo: belum ada langkah pembayaran, jadi langsung lunas
        airline: d.key,
        flightNo: `${d.fn} ${100 + (hash % 900)}`,
        cls: "Ekonomi",
        from: { code: d.from, city: CITY[d.from][0] },
        to: { code: d.to, city: CITY[d.to][0] },
        depart: departAt.toISOString(),
        arrive: arriveAt.toISOString(),
        // penumpang pertama memakai nama dari form, sisanya diberi nama sementara
        passengers: Array.from({ length: d.pax }, (_, i) => ({
            name: i === 0 ? name : `Penumpang ${i + 1}`,
            type: "Dewasa", seat: null, checkedIn: false
        })),
        email: form.elements.email.value.trim(),
        total: d.total,
        createdAt: Date.now()
    });
    saveBookings(list);

    show(`
        <div class="done">
            <div class="tick">✓</div>
            <h2>Booking Confirmed!</h2>
            <p>Your booking code</p>
            <div class="code">${code}</div>
            <p>${d.from} → ${d.to}<br>${d.date} | ${hm(d.dep)}</p>
            <p class="muted">Your booking has been saved successfully.</p>
            <div class="acts">
                <button type="button" class="ghost" data-close>Done</button>
                <a class="go" href="booking.html" style="text-decoration:none;display:inline-flex;align-items:center">View My Booking</a>
            </div>
        </div>`);
    selectedDeal = null;
}

// ---------- Auth & Navigasi ----------
function renderAuth() {
    const user = Auth.get();
    $("#signin").hidden = !!user;
    $("#user-chip").hidden = !user;
    $('[data-nav="logout"]').hidden = !user;
    if (user) {
        $("#avatar").textContent = (user.username[0] || "U").toUpperCase();
        $("#user-name").textContent = user.username;
    }
}

const NAV = {
    booking: () => (window.location.href = "booking.html"),
    home: () => window.scrollTo({ top: 0, behavior: "smooth" }),
    checkin: () => (window.location.href = "checkin.html"),
    help: () => (window.location.href = "help_page.html"),
    hotels: () => toast("Hotel booking coming soon!"),
    explore: () => toast("Explore destinations coming soon!"),
    // Profil butuh akun: pengunjung yang belum login diarahkan ke halaman login
    profile: () => (window.location.href = Auth.get() ? "profil.html" : "LoginPageSkyfly.html"),
    logout: () => {
        Auth.logout();
        renderAuth();
        toast("Anda sudah keluar.");
    }
};

// ---------- Event Listeners ----------
$("#dep").addEventListener("change", () => {
    const dep = $("#dep").value;
    $("#ret").min = dep;
    if ($("#ret").value < dep) $("#ret").value = dep;
    renderDeals();
});

$("#ret").addEventListener("change", () => {
    if ($("#ret").value < $("#dep").value) {
        $("#ret").value = $("#dep").value;
        toast("Return date cannot be before departure.");
    }
});

$$(".tab").forEach(btn =>
    btn.addEventListener("click", () => {
        if (btn.dataset.trip === "multi") return toast("Multi-City feature coming soon!");
        trip = btn.dataset.trip;
        $$(".tab").forEach(t => t.classList.toggle("on", t === btn));
        $("#ret-box").hidden = trip === "oneway";
        $("#ret").required = trip === "round";
    })
);

$("#swap").addEventListener("click", () => {
    [$("#from").value, $("#to").value] = [$("#to").value, $("#from").value];
    renderDeals();
});

$("#form").addEventListener("submit", e => {
    e.preventDefault();
    searchFlights();
});

$("#dlg-body").addEventListener("submit", e => {
    if (e.target.id !== "bk") return;
    e.preventDefault();
    if (e.target.reportValidity()) confirmBook(e.target, selectedDeal);
});

document.addEventListener("click", e => {
    const t = e.target;
    const book = t.closest(".book");
    const route = t.closest(".route");
    const nav = t.closest("[data-nav]");

    if (book) return openBook(deals[Number(book.dataset.i)]);
    if (t.closest("[data-close]")) return dlg.close();

    if (route) {
        $("#from").value = route.dataset.from || "CGK";
        $("#to").value = route.dataset.to;
        return searchFlights();
    }

    if (nav) {
        e.preventDefault();
        NAV[nav.dataset.nav]?.();
    }
});

$$(".side nav a").forEach(link =>
    link.addEventListener("click", () => {
        $$(".side nav a").forEach(a => a.classList.remove("on"));
        link.classList.add("on");
    })
);

// ---------- Init ----------
renderAuth();

// Tautan lama: index.html?page=booking|checkin|help tetap diarahkan ke halaman yang benar
const startPage = new URLSearchParams(location.search).get("page");
if (["booking", "checkin", "help"].includes(startPage)) NAV[startPage]();

setup();
console.log("SkyFly initialized successfully!");
