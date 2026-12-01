// SkyFly - My Booking & Check-in (booking.html & checkin.html)
(root => {
  "use strict";

  const STORAGE_KEY = "skyfly.bookings";
  const HOUR = 3600 * 1000, DAY = 24 * HOUR;
  const AIRLINES = {
    garuda: { name: "Garuda Indonesia", openHours: 48, closeHours: 2, logo: "img/garuda.png" },
    batik:  { name: "Batik Air",        openHours: 24, closeHours: 4, logo: "img/batik.png" },
    lion:   { name: "Lion Air",         openHours: 24, closeHours: 4, logo: "img/lion.png" }
  };

  // ---------- Helpers ----------
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = n => String(n).padStart(2, "0");
  const fmtTime = d => { d = new Date(d); return `${pad(d.getHours())}.${pad(d.getMinutes())}`; };
  const fmtDate = d => new Date(d).toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const fmtDateTime = d => `${fmtDate(d)}, ${fmtTime(d)}`;
  const rupiah = n => `Rp ${Number(n || 0).toLocaleString("id-ID")}`;
  const lastName = full => String(full || "").trim().split(/\s+/).pop().toLowerCase();

  function duration(a, b) {
    const m = Math.round((new Date(b) - new Date(a)) / 60000);
    return `${Math.floor(m / 60)}j ${pad(m % 60)}m`;
  }

  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  function genCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  }

  // ---------- Storage ----------
  const load = () => {
    try {
      const r = JSON.parse(root.localStorage.getItem(STORAGE_KEY));
      return Array.isArray(r) ? r.filter(b => b?.code && b.from?.code && b.to?.code && Array.isArray(b.passengers)) : [];
    } catch { return []; }
  };
  const save = list => { try { root.localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch { /* abaikan */ } };
  const find = code => { const c = String(code || "").trim().toUpperCase(); return load().find(b => b.code === c) || null; };
  const update = booking => save(load().map(b => (b.code === booking.code ? booking : b)));
  const add = booking => { if (!booking.code) booking.code = genCode(); const list = load(); list.unshift(booking); save(list); return booking; };

  function sampleData() {
    const now = Date.now();
    const pax = (name, type = "Dewasa") => ({ name, type, seat: null, checkedIn: false });
    return [
      { code: "K8P2M9", status: "paid", airline: "garuda", flightNo: "GA 402", cls: "Ekonomi", from: { code: "CGK", city: "Jakarta" }, to: { code: "DPS", city: "Denpasar (Bali)" }, depart: new Date(now + 20 * HOUR).toISOString(), arrive: new Date(now + 22.9 * HOUR).toISOString(), passengers: [pax("Andi Pratama"), pax("Sari Pratama")], total: 3480000, createdAt: now - 3 * DAY },
      { code: "B7Q4TX", status: "paid", airline: "batik", flightNo: "ID 6512", cls: "Ekonomi", from: { code: "SUB", city: "Surabaya" }, to: { code: "UPG", city: "Makassar" }, depart: new Date(now + 5 * DAY).toISOString(), arrive: new Date(now + 5 * DAY + 2 * HOUR).toISOString(), passengers: [pax("Andi Pratama")], total: 1420000, createdAt: now - 2 * DAY },
      { code: "L3N8RW", status: "paid", airline: "lion", flightNo: "JT 560", cls: "Ekonomi", from: { code: "CGK", city: "Jakarta" }, to: { code: "SRG", city: "Semarang" }, depart: new Date(now + 2.5 * HOUR).toISOString(), arrive: new Date(now + 3.8 * HOUR).toISOString(), passengers: [pax("Andi Pratama")], total: 790000, createdAt: now - 6 * DAY },
      { code: "M5T2YC", status: "pending", airline: "garuda", flightNo: "GA 316", cls: "Ekonomi", from: { code: "CGK", city: "Jakarta" }, to: { code: "SUB", city: "Surabaya" }, depart: new Date(now + 9 * DAY).toISOString(), arrive: new Date(now + 9 * DAY + 1.6 * HOUR).toISOString(), passengers: [pax("Andi Pratama"), pax("Rina Pratama"), pax("Bima Pratama", "Anak")], total: 4260000, payBefore: new Date(now + 3 * HOUR).toISOString(), createdAt: now - HOUR },
      { code: "Z9A1KD", status: "paid", airline: "batik", flightNo: "ID 7041", cls: "Ekonomi", from: { code: "DPS", city: "Denpasar (Bali)" }, to: { code: "CGK", city: "Jakarta" }, depart: new Date(now - 12 * DAY).toISOString(), arrive: new Date(now - 12 * DAY + 2.8 * HOUR).toISOString(), passengers: [pax("Andi Pratama")], total: 1650000, createdAt: now - 20 * DAY },
      { code: "Q6V3HF", status: "cancelled", airline: "lion", flightNo: "JT 741", cls: "Ekonomi", from: { code: "CGK", city: "Jakarta" }, to: { code: "KNO", city: "Medan" }, depart: new Date(now + 15 * DAY).toISOString(), arrive: new Date(now + 15 * DAY + 2.4 * HOUR).toISOString(), passengers: [pax("Andi Pratama")], total: 1180000, createdAt: now - 8 * DAY }
    ];
  }

  // ---------- Status & Boarding ----------
  const groupOf = b => (b.status === "cancelled" ? "cancelled" : new Date(b.depart) < new Date() ? "done" : "upcoming");

  function checkinState(b, nowMs = Date.now()) {
    const air = AIRLINES[b.airline] || AIRLINES.lion;
    const dep = new Date(b.depart).getTime();
    const opensAt = dep - air.openHours * HOUR, closesAt = dep - air.closeHours * HOUR;
    const all = b.passengers.length > 0 && b.passengers.every(p => p.checkedIn);
    let state = "open";
    if (b.status !== "paid") state = "unavailable";
    else if (all) state = "checked";
    else if (nowMs > dep || nowMs > closesAt) state = "closed";
    else if (nowMs < opensAt) state = "early";
    return { opensAt, closesAt, airline: air, state };
  }

  function occupiedSeats(code, rows) {
    const set = {};
    for (const c of "ABCDEF") {
      for (let r = 1; r <= rows; r++) if (hash(code + r + c) % 100 < 32) set[r + c] = true;
    }
    return set;
  }

  function boardingInfo(b, p) {
    const h = hash(b.code + p.name);
    return { gate: `A${1 + (hash(b.code) % 14)}`, group: 1 + (h % 3), seq: 10 + (h % 90), boardAt: new Date(new Date(b.depart).getTime() - 40 * 60000).toISOString() };
  }

  function barcodeSVG(text, w, h) {
    let x = 0, bars = "";
    const seed = hash(text), s = text + text.length;
    for (let i = 0; i < s.length && x < w - 4; i++) {
      const c = s.charCodeAt(i) ^ (seed >> (i % 16));
      for (let bit = 0; bit < 6 && x < w - 4; bit++) {
        const wd = ((c >> bit) & 1) ? 3 : 1.5;
        if (bit % 2 === 0) bars += `<rect x="${x.toFixed(1)}" y="0" width="${wd}" height="${h}"/>`;
        x += wd + 1.5;
      }
    }
    return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" fill="currentColor" role="img" aria-label="Barcode boarding pass" preserveAspectRatio="none">${bars}</svg>`;
  }

  // ---------- UI Bersama ----------
  let toastTimer;
  function toast(msg) {
    const el = document.getElementById("bkToast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.hidden = true), 3200);
  }

  function initUser() {
    let u = null;
    try { u = root.Auth?.get?.() || null; } catch { /* lanjut */ }
    if (!u) {
      for (const k of ["skyfly_user", "currentUser", "user"]) {
        try { const raw = root.localStorage.getItem(k); if (raw) { u = JSON.parse(raw); break; } } catch { /* lanjut */ }
      }
    }
    const name = u && (u.name || u.nama || u.fullName || u.username);
    const chip = document.getElementById("bkUserChip"), sign = document.getElementById("bkSignin");
    if (!name || !chip) return;
    document.getElementById("bkAvatar").textContent = String(name).charAt(0).toUpperCase();
    document.getElementById("bkUserName").textContent = String(name).split(" ")[0];
    chip.hidden = false;
    if (sign) sign.hidden = true;
  }

  const openDialog = dlg => (dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", ""));
  const closeDialog = dlg => (dlg.close ? dlg.close() : dlg.removeAttribute("open"));
  const airlineLogo = b => `<img src="${esc((AIRLINES[b.airline] || {}).logo || "")}" alt="" class="bk-logo" onerror="this.style.visibility='hidden'">`;

  const routeHtml = (b, compact = false, showTimes = true) => `
    <div class="bk-route${compact ? " compact" : ""}">
      <div class="bk-stop">${showTimes ? `<time>${fmtTime(b.depart)}</time>` : ""}<strong>${esc(b.from.code)}</strong><span>${esc(b.from.city)}</span></div>
      <div class="bk-path" aria-hidden="true"><span>${duration(b.depart, b.arrive)}</span><i></i></div>
      <div class="bk-stop right">${showTimes ? `<time>${fmtTime(b.arrive)}</time>` : ""}<strong>${esc(b.to.code)}</strong><span>${esc(b.to.city)}</span></div>
    </div>`;

  // ---------- Halaman My Booking ----------
  function initBookingPage() {
    const $id = id => document.getElementById(id);
    const listEl = $id("bkList"), tabs = document.querySelectorAll(".bk-tab"), searchInput = $id("bkSearch");
    const dlg = $id("bkDlg"), dlgBody = $id("bkDlgBody"), cancelDlg = $id("bkCancelDlg");
    let activeTab = "upcoming", cancelTarget = null;

    const STATUS = {
      paid:      { label: "Lunas",               cls: "ok" },
      pending:   { label: "Menunggu pembayaran", cls: "warn" },
      cancelled: { label: "Dibatalkan",          cls: "bad" },
      done:      { label: "Selesai",             cls: "muted" }
    };
    const statusOf = b => (groupOf(b) === "done" && b.status === "paid" ? STATUS.done : STATUS[b.status]);

    function checkinNote(b) {
      const st = checkinState(b);
      const map = {
        checked: { text: "Sudah check-in", cls: "ok", action: "pass" },
        open:    { text: `Check-in dibuka sampai ${fmtDateTime(st.closesAt)}`, cls: "ok", action: "checkin" },
        early:   { text: `Check-in dibuka ${fmtDateTime(st.opensAt)}`, cls: "muted", action: null },
        closed:  { text: "Check-in sudah ditutup", cls: "bad", action: null }
      };
      return map[st.state] || { text: "Check-in tersedia setelah pembayaran lunas", cls: "muted", action: null };
    }

    function card(b) {
      const air = AIRLINES[b.airline] || { name: b.airline }, st = statusOf(b), grp = groupOf(b);
      const ci = grp === "upcoming" ? checkinNote(b) : null;
      const actions = [
        `<button type="button" class="bk-btn ghost" data-act="detail" data-code="${esc(b.code)}">Lihat e-tiket</button>`,
        ci?.action === "checkin" ? `<a class="bk-btn primary" href="checkin.html?code=${esc(b.code)}">Check-in sekarang</a>` : "",
        ci?.action === "pass" ? `<a class="bk-btn primary" href="checkin.html?code=${esc(b.code)}">Lihat boarding pass</a>` : "",
        grp === "upcoming" ? `<button type="button" class="bk-btn danger" data-act="cancel" data-code="${esc(b.code)}">Batalkan</button>` : ""
      ].join("");
      const pay = b.status === "pending" && b.payBefore
        ? `<p class="bk-note warn">Bayar sebelum ${esc(fmtDateTime(b.payBefore))} agar pesanan tidak otomatis dibatalkan.</p>` : "";

      return `
        <article class="bk-card" aria-label="Booking ${esc(b.code)}">
          <header class="bk-card-head">
            <div class="bk-air">${airlineLogo(b)}<div><strong>${esc(air.name)}</strong><span>${esc(b.flightNo)}, ${esc(b.cls)}</span></div></div>
            <span class="bk-badge ${st.cls}">${st.label}</span>
          </header>
          ${routeHtml(b)}
          <dl class="bk-meta">
            <div><dt>Tanggal</dt><dd>${esc(fmtDate(b.depart))}</dd></div>
            <div><dt>Kode booking</dt><dd class="bk-code">${esc(b.code)}</dd></div>
            <div><dt>Penumpang</dt><dd>${b.passengers.length} orang</dd></div>
            <div><dt>Total</dt><dd>${rupiah(b.total)}</dd></div>
          </dl>
          ${pay}${ci ? `<p class="bk-note ${ci.cls}">${esc(ci.text)}</p>` : ""}
          <footer class="bk-actions">${actions}</footer>
        </article>`;
    }

    function render() {
      const all = load(), q = (searchInput.value || "").trim().toUpperCase();
      const counts = { upcoming: 0, done: 0, cancelled: 0 };
      all.forEach(b => counts[groupOf(b)]++);
      tabs.forEach(t => {
        const c = t.querySelector(".bk-count");
        if (c) c.textContent = counts[t.dataset.tab];
        t.classList.toggle("on", t.dataset.tab === activeTab);
        t.setAttribute("aria-selected", String(t.dataset.tab === activeTab));
      });

      const items = all
        .filter(b => groupOf(b) === activeTab && (!q || b.code.includes(q) || `${b.from.city} ${b.to.city} ${b.from.code} ${b.to.code}`.toUpperCase().includes(q)))
        .sort((a, b) => (activeTab === "upcoming" ? 1 : -1) * (new Date(a.depart) - new Date(b.depart)));

      if (!all.length) {
        listEl.innerHTML = `<div class="bk-empty"><h3>Belum ada pemesanan</h3><p>Pesanan tiket Anda akan muncul di sini. Untuk mencoba tampilan halaman ini, muat data contoh.</p><div class="bk-empty-actions"><a class="bk-btn ghost" href="index.html">Cari penerbangan</a><button type="button" class="bk-btn primary" data-act="seed">Muat data contoh</button></div></div>`;
        return;
      }
      listEl.innerHTML = items.length ? items.map(card).join("") : `<div class="bk-empty"><h3>${q ? `Tidak ada hasil untuk "${esc(searchInput.value.trim())}"` : "Tidak ada pemesanan di tab ini"}</h3><p>${q ? "Periksa kode booking atau nama kota, lalu coba lagi." : "Pindah ke tab lain untuk melihat pemesanan Anda."}</p></div>`;
    }

    function showDetail(code) {
      const b = find(code);
      if (!b) return;
      const air = AIRLINES[b.airline] || { name: b.airline }, st = statusOf(b);
      const rows = b.passengers.map((p, i) => `<tr><td>${i + 1}</td><td>${esc(p.name)}</td><td>${esc(p.type)}</td><td>${p.seat ? esc(p.seat) : "Belum dipilih"}</td></tr>`).join("");
      dlgBody.innerHTML = `
        <div class="bk-eticket">
          <div class="bk-eticket-top"><div><span class="bk-muted">Kode booking</span><strong class="bk-code big">${esc(b.code)}</strong></div><span class="bk-badge ${st.cls}">${st.label}</span></div>
          ${routeHtml(b)}
          <dl class="bk-meta two">
            <div><dt>Maskapai</dt><dd>${esc(air.name)} ${esc(b.flightNo)}</dd></div>
            <div><dt>Berangkat</dt><dd>${esc(fmtDateTime(b.depart))}</dd></div>
            <div><dt>Kelas</dt><dd>${esc(b.cls)}</dd></div>
            <div><dt>Total pembayaran</dt><dd>${rupiah(b.total)}</dd></div>
          </dl>
          <div class="bk-table-wrap"><table class="bk-table"><thead><tr><th>No</th><th>Nama penumpang</th><th>Tipe</th><th>Kursi</th></tr></thead><tbody>${rows}</tbody></table></div>
          <div class="bk-dlg-actions"><button type="button" class="bk-btn ghost" id="bkPrint">Cetak e-tiket</button><button type="button" class="bk-btn primary" data-close>Tutup</button></div>
        </div>`;
      openDialog(dlg);
      $id("bkPrint").addEventListener("click", () => root.print());
    }

    function askCancel(code) {
      const b = find(code);
      if (!b) return;
      cancelTarget = code;
      $id("bkCancelText").textContent = `Booking ${b.code} (${b.from.code} ke ${b.to.code}, ${fmtDate(b.depart)}) akan dibatalkan. ${b.status === "paid" ? `Estimasi pengembalian dana mengikuti kebijakan ${(AIRLINES[b.airline] || {}).name}.` : "Pesanan ini belum dibayar."}`;
      openDialog(cancelDlg);
    }

    tabs.forEach(t => t.addEventListener("click", () => { activeTab = t.dataset.tab; render(); }));
    searchInput.addEventListener("input", render);
    $id("bkSearchForm").addEventListener("submit", e => e.preventDefault());
    listEl.addEventListener("click", e => {
      const btn = e.target.closest("[data-act]");
      if (!btn) return;
      const { act, code } = btn.dataset;
      if (act === "detail") showDetail(code);
      if (act === "cancel") askCancel(code);
      if (act === "seed") { save(sampleData()); render(); toast("Data contoh dimuat."); }
    });
    [dlg, cancelDlg].forEach(d => d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-close]")) closeDialog(d); }));
    $id("bkCancelYes").addEventListener("click", () => {
      const b = find(cancelTarget);
      if (b) { b.status = "cancelled"; update(b); toast(`Booking ${b.code} dibatalkan.`); }
      closeDialog(cancelDlg);
      cancelTarget = null;
      render();
    });

    render();
    setInterval(render, 60 * 1000);
  }

  // ---------- Halaman Check-in ----------
  function initCheckinPage() {
    const $id = id => document.getElementById(id);
    const ROWS = 20, EXIT_ROWS = { 9: true, 10: true };
    const steps = document.querySelectorAll(".bk-step");
    const panels = { 1: $id("ciStep1"), 2: $id("ciStep2"), 3: $id("ciStep3") };
    const form = $id("ciForm"), codeIn = $id("ciCode"), nameIn = $id("ciName");
    const errCode = $id("ciCodeErr"), errName = $id("ciNameErr"), alertEl = $id("ciAlert");
    const summary = $id("ciSummary"), paxEl = $id("ciPax"), mapEl = $id("ciSeatMap"), confirmBtn = $id("ciConfirm"), passList = $id("ciPasses");
    let booking = null, active = 0, picks = [], taken = {};

    function goStep(n) {
      Object.entries(panels).forEach(([k, p]) => (p.hidden = Number(k) !== n));
      steps.forEach(s => {
        const i = Number(s.dataset.step);
        s.classList.toggle("on", i === n);
        s.classList.toggle("done", i < n);
        i === n ? s.setAttribute("aria-current", "step") : s.removeAttribute("aria-current");
      });
      document.querySelector(".bk-steps")?.scrollIntoView?.({ behavior: "smooth", block: "start" });
    }

    const setAlert = (msg, kind = "bad") => { alertEl.hidden = !msg; alertEl.textContent = msg || ""; if (msg) alertEl.className = `bk-alert ${kind}`; };
    const setFieldError = (inp, el, msg) => { el.textContent = msg || ""; inp.classList.toggle("invalid", !!msg); };

    function renderPax() {
      paxEl.innerHTML = booking.passengers.map((p, i) => `
        <button type="button" class="bk-pax${i === active ? " on" : ""}" data-i="${i}" aria-pressed="${i === active}">
          <strong>${esc(p.name)}</strong><span>${picks[i] ? `Kursi ${picks[i]}` : "Belum pilih kursi"}</span>
        </button>`).join("");
      const done = picks.every(Boolean);
      confirmBtn.disabled = !done;
      $id("ciHint").textContent = done ? "Semua kursi sudah dipilih. Periksa lagi sebelum konfirmasi." : `Pilih kursi untuk ${booking.passengers[active].name}.`;
    }

    function renderMap() {
      const cols = colsArr => colsArr.map(c => `<span class="col">${c}</span>`).join("");
      let html = `<div class="bk-seat-row head"><span></span>${cols(["A", "B", "C"])}<span class="aisle"></span>${cols(["D", "E", "F"])}</div>`;
      for (let r = 1; r <= ROWS; r++) {
        html += `<div class="bk-seat-row${EXIT_ROWS[r] ? " exit" : ""}"><span class="rn">${r}</span>`;
        ["A", "B", "C", "D", "E", "F"].forEach((c, idx) => {
          if (idx === 3) html += `<span class="aisle"></span>`;
          const id = r + c, mine = picks.indexOf(id);
          const cls = taken[id] ? "bk-seat taken" : mine > -1 ? `bk-seat ${mine === active ? "mine" : "other"}` : "bk-seat";
          const note = taken[id] ? "terisi" : mine > -1 ? `dipilih ${booking.passengers[mine].name}` : "tersedia";
          html += `<button type="button" class="${cls}" data-seat="${id}" aria-label="${esc(`Kursi ${id}, ${note}`)}"${taken[id] ? " disabled" : ""}>${mine > -1 ? mine + 1 : ""}</button>`;
        });
        html += "</div>";
      }
      mapEl.innerHTML = html;
    }

    function startSeatStep() {
      picks = booking.passengers.map(p => p.seat || null);
      active = 0;
      taken = occupiedSeats(booking.code, ROWS);
      picks.forEach(s => { if (s) delete taken[s]; });
      const air = AIRLINES[booking.airline] || { name: booking.airline };
      summary.innerHTML = `<div class="bk-air">${airlineLogo(booking)}<div><strong>${esc(air.name)} ${esc(booking.flightNo)}</strong><span>${esc(fmtDateTime(booking.depart))}</span></div></div>${routeHtml(booking, true)}`;
      renderPax();
      renderMap();
      goStep(2);
    }

    function renderPasses() {
      const b = booking, air = AIRLINES[b.airline] || { name: b.airline };
      $id("ciPassTitle").textContent = `Check-in berhasil untuk booking ${b.code}`;
      passList.innerHTML = b.passengers.map(p => {
        const bi = boardingInfo(b, p);
        return `
          <article class="bk-bp">
            <div class="bk-bp-main">
              <header><div class="bk-air">${airlineLogo(b)}<div><strong>${esc(air.name)}</strong><span>Boarding pass</span></div></div><span class="bk-bp-flight">${esc(b.flightNo)}</span></header>
              <div class="bk-bp-name"><span>Penumpang</span><strong>${esc(p.name.toUpperCase())}</strong></div>
              ${routeHtml(b, true, false)}
              <dl class="bk-bp-grid">
                <div><dt>Tanggal</dt><dd>${esc(fmtDate(b.depart))}</dd></div>
                <div><dt>Berangkat</dt><dd>${fmtTime(b.depart)}</dd></div>
                <div><dt>Boarding</dt><dd>${fmtTime(bi.boardAt)}</dd></div>
                <div><dt>Gate</dt><dd>${esc(bi.gate)}</dd></div>
                <div><dt>Kursi</dt><dd class="seat">${esc(p.seat)}</dd></div>
                <div><dt>Kelas</dt><dd>${esc(b.cls)}</dd></div>
              </dl>
            </div>
            <div class="bk-bp-stub">
              <div class="bk-bp-stubinfo"><div><span>Kursi</span><strong>${esc(p.seat)}</strong></div><div><span>Gate</span><strong>${esc(bi.gate)}</strong></div><div><span>Grup</span><strong>${bi.group}</strong></div></div>
              <div class="bk-barcode">${barcodeSVG(b.code + p.name + p.seat, 160, 54)}</div>
              <span class="bk-bp-code">${esc(b.code)} / ${bi.seq}</span>
            </div>
          </article>`;
      }).join("");
      goStep(3);
    }

    form.addEventListener("submit", e => {
      e.preventDefault();
      const code = codeIn.value.trim().toUpperCase(), last = nameIn.value.trim().split(/\s+/).pop();
      setFieldError(codeIn, errCode, !/^[A-Z0-9]{6}$/.test(code) ? "Kode booking terdiri dari 6 huruf atau angka." : "");
      setFieldError(nameIn, errName, !last ? "Masukkan nama belakang penumpang." : "");
      setAlert("");
      if (!/^[A-Z0-9]{6}$/.test(code) || !last) return;

      const b = find(code);
      if (!b || !b.passengers.some(p => lastName(p.name) === last.toLowerCase())) {
        return setAlert("Kode booking dan nama belakang tidak cocok. Periksa lagi data di e-tiket Anda.");
      }

      booking = b;
      const st = checkinState(b);
      if (st.state === "checked") return renderPasses();
      if (st.state === "unavailable") return setAlert(b.status === "cancelled" ? "Booking ini sudah dibatalkan sehingga tidak bisa check-in." : "Booking ini belum lunas. Selesaikan pembayaran untuk membuka check-in.", "warn");
      if (st.state === "early") return setAlert(`Check-in ${st.airline.name} dibuka ${fmtDateTime(st.opensAt)} (${st.airline.openHours} jam sebelum keberangkatan).`, "warn");
      if (st.state === "closed") return setAlert("Check-in online sudah ditutup. Lakukan check-in di konter bandara.");
      startSeatStep();
    });

    [codeIn, nameIn].forEach(inp => inp.addEventListener("input", () => {
      if (inp === codeIn) inp.value = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
      setFieldError(inp, inp === codeIn ? errCode : errName, "");
    }));

    paxEl.addEventListener("click", e => {
      const btn = e.target.closest(".bk-pax");
      if (btn) { active = Number(btn.dataset.i); renderPax(); renderMap(); }
    });

    mapEl.addEventListener("click", e => {
      const btn = e.target.closest("[data-seat]");
      if (!btn || btn.disabled) return;
      const id = btn.dataset.seat, owner = picks.indexOf(id);
      if (owner === active) picks[active] = null;
      else {
        if (owner > -1) picks[owner] = null;
        picks[active] = id;
        const next = picks.indexOf(null);
        if (next > -1) active = next;
      }
      renderPax();
      renderMap();
    });

    $id("ciBack").addEventListener("click", () => goStep(1));
    confirmBtn.addEventListener("click", () => {
      if (!picks.every(Boolean)) return;
      booking.passengers.forEach((p, i) => { p.seat = picks[i]; p.checkedIn = true; });
      booking.checkedInAt = Date.now();
      update(booking);
      toast("Check-in berhasil.");
      renderPasses();
    });
    $id("ciPrint").addEventListener("click", () => root.print());
    $id("ciAnother").addEventListener("click", () => { form.reset(); booking = null; setAlert(""); goStep(1); });

    const q = new URLSearchParams(root.location.search).get("code");
    if (q) { codeIn.value = q.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6); nameIn.focus(); }
    goStep(1);
    window.scrollTo(0, 0);
  }

  // ---------- API Publik & Init ----------
  const api = { STORAGE_KEY, AIRLINES, load, save, find, add, update, genCode, sampleData, groupOf, checkinState, occupiedSeats, lastName };
  root.SkyFlyBooking = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;

  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", () => {
      initUser();
      const page = document.body.getAttribute("data-page");
      if (page === "booking") initBookingPage();
      if (page === "checkin") initCheckinPage();
    });
  }
})(typeof window !== "undefined" ? window : globalThis);
