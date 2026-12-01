// Pusat Bantuan SkyFly
(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = (k, v) => {
    try {
      return v === undefined ? JSON.parse(localStorage.getItem(k) || "null") : localStorage.setItem(k, JSON.stringify(v));
    } catch { return null; }
  };
  const toast = m => {
    const el = $("#hlpToast");
    el.textContent = m;
    el.hidden = false;
    clearTimeout(toast.t);
    toast.t = setTimeout(() => (el.hidden = true), 2600);
  };

  const dlg = $("#hlpDlg"), form = $("#hlpTicketForm");

  function initAuth(u = window.Auth?.get()) {
    $("#hlpSignin").hidden = !!u;
    $("#hlpUserChip").hidden = $("#hlpLogout").hidden = !u;
    if (u) {
      $("#hlpAvatar").textContent = (u.username[0] || "U").toUpperCase();
      $("#hlpUserName").textContent = u.username;
    }
    const p = store("skyfly_profile");
    if (p?.fullName && !$("#hlpName").value) $("#hlpName").value = p.fullName;
    if (p?.email && !$("#hlpEmail").value) $("#hlpEmail").value = p.email;
  }

  function lookup(raw) {
    const c = raw.trim().toUpperCase();
    const b = (store("skyfly.bookings") || []).find(x => String(x.code).toUpperCase() === c);
    $("#hlpLookupCode").value = c;
    $("#hlpLookupResult").innerHTML = !c ? "" : b
      ? `<div class="hlp-booking-box"><b>${esc(b.code)}</b> (${esc(b.status || "Confirmed")})<br>${esc(b.from)} → ${esc(b.to)} (${esc(b.airline)})<br>${esc(b.date)} | ${esc(b.time)} &bull; Rp ${Number(b.total || 0).toLocaleString("id-ID")}<div class="hlp-booking-actions"><button type="button" class="hlp-btn primary" data-fill="${esc(b.code)}">Ajukan Bantuan</button></div></div>`
      : `<div class="hlp-booking-box not-found">Kode <b>"${esc(c)}"</b> tidak ditemukan.<div class="hlp-booking-actions"><button type="button" class="hlp-btn ghost" data-fill="${esc(c)}">Tanyakan ke CS</button></div></div>`;
  }

  function openLookup() {
    const list = store("skyfly.bookings") || [];
    $("#hlpSavedBookings").innerHTML = list.length
      ? `Kode tersimpan: <div class="hlp-saved-chips">${list.slice(0, 5).map(b => `<button type="button" class="hlp-saved-chip" data-code="${esc(b.code)}">${esc(b.code)}</button>`).join("")}</div>`
      : "Belum ada pemesanan tersimpan.";
    $("#hlpLookupCode").value = "";
    $("#hlpLookupResult").innerHTML = "";
    dlg.showModal();
  }

  const rules = {
    name: v => v.trim().length < 3 ? "Min. 3 karakter." : "",
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Email tidak valid.",
    bookingCode: v => v.trim() && !/^[A-Za-z0-9]{5,10}$/.test(v.trim()) ? "5–10 huruf/angka." : "",
    category: v => v ? "" : "Pilih kategori.",
    subject: v => v.trim().length < 5 ? "Min. 5 karakter." : "",
    message: v => v.trim().length < 15 ? "Min. 15 karakter." : ""
  };

  function valid(el) {
    const err = rules[el.name]?.(el.value) || "", wrap = el.closest(".hlp-field");
    if (wrap) { wrap.classList.toggle("invalid", !!err); wrap.querySelector(".hlp-error").textContent = err; }
    return !err;
  }

  function renderTickets() {
    const t = store("skyfly.support_tickets") || [];
    $("#hlpTicketsBox").hidden = !t.length;
    $("#hlpTicketsList").innerHTML = t.slice(0, 4).map(x => `
      <div class="hlp-ticket-item">
        <div class="hlp-ticket-top"><span class="hlp-ticket-id">${esc(x.id)}</span><span class="hlp-ticket-status">${esc(x.status)}</span></div>
        <strong>${esc(x.subject)}</strong>
        <span>${esc(x.category)} &bull; ${esc(x.createdAt)}</span>
      </div>`).join("");
  }

  $("#hlpLookupForm")?.addEventListener("submit", e => { e.preventDefault(); lookup($("#hlpLookupCode").value); });
  $("#hlpMessage")?.addEventListener("input", e => ($("#hlpCharCount").textContent = `${e.target.value.length}/500`));
  form?.addEventListener("input", e => {
    if (e.target.name === "bookingCode") e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (e.target.closest(".invalid")) valid(e.target);
  });
  form?.addEventListener("submit", e => {
    e.preventDefault();
    if ([...form.querySelectorAll("[name]")].some(f => !valid(f))) return toast("Periksa isian yang merah.");
    const t = store("skyfly.support_tickets") || [], id = `SF-HLP-${Math.floor(100000 + Math.random() * 900000)}`;
    t.unshift({ id, subject: form.subject.value.trim(), category: form.category.value, status: "Diproses", createdAt: new Date().toLocaleDateString("id-ID") });
    store("skyfly.support_tickets", t);
    form.bookingCode.value = form.category.value = form.subject.value = form.message.value = "";
    $("#hlpCharCount").textContent = "0/500";
    renderTickets();
    toast(`Tiket ${id} berhasil dikirim!`);
  });

  document.addEventListener("click", e => {
    const t = e.target, card = t.closest(".hlp-quick-card");
    if (t.closest("#hlpLogout")) { e.preventDefault(); window.Auth?.logout(); initAuth(null); return toast("Anda sudah keluar."); }
    if (t.closest("#hlpOpenLookupTop") || card?.dataset.action === "lookup") return openLookup();
    if (card) return $("#hlpContact")?.scrollIntoView({ behavior: "smooth" });
    if (t === dlg || t.closest("[data-close-dlg]")) return dlg.close();
    if (t.dataset.code) return lookup(t.dataset.code);
    if (t.dataset.fill) { dlg.close(); $("#hlpBookingCode").value = t.dataset.fill; return $("#hlpContact")?.scrollIntoView({ behavior: "smooth" }); }
    if (t.closest("#hlpClearTickets")) { localStorage.removeItem("skyfly.support_tickets"); renderTickets(); toast("Riwayat dibersihkan."); }
  });

  initAuth();
  renderTickets();
})();
