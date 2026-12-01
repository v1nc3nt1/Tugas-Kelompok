// Pusat Bantuan SkyFly - FAQ Interaktif, Lacak Booking, dan Tiket Bantuan
(function () {
  const BOOKINGS_KEY = "skyfly.bookings";
  const PROFILE_KEY = "skyfly_profile";
  const TICKETS_KEY = "skyfly.support_tickets";

  const CATEGORY_LABELS = {
    booking: "Pemesanan & E-Tiket",
    payment: "Pembayaran",
    refund: "Refund & Reschedule",
    baggage: "Check-in & Bagasi",
    account: "Akun & Dokumen",
  };

  const FAQS = [
    {
      id: "eticket-delivery",
      category: "booking",
      q: "Kapan e-tiket dikirim setelah saya menyelesaikan pembayaran?",
      keywords: "e-tiket tiket pdf email belum masuk konfirmasi booking",
      a: `<p>E-tiket SkyFly diterbitkan secara otomatis dalam <strong>1–5 menit</strong> setelah pembayaran Anda terverifikasi.</p>
          <ol>
            <li>Periksa folder <em>Inbox</em>, <em>Promotions</em>, atau <em>Spam</em> pada email yang Anda daftarkan saat pemesanan.</li>
            <li>Anda juga dapat memeriksa status pemesanan kapan saja melalui menu <strong>My Booking</strong> atau fitur <strong>Lacak Kode Booking</strong> di halaman ini.</li>
            <li>Jika lebih dari 15 menit e-tiket belum diterima padahal saldo sudah terpotong, silakan kirim tiket bantuan dengan melampirkan bukti pembayaran.</li>
          </ol>`,
    },
    {
      id: "typo-name",
      category: "booking",
      q: "Bagaimana jika terjadi salah penulisan nama atau gelar penumpang?",
      keywords: "salah nama typo koreksi gelar ktp paspor penumpang",
      a: `<p>Nama penumpang pada e-tiket wajib sama persis dengan <strong>KTP atau paspor</strong> yang masih berlaku.</p>
          <ul>
            <li><strong>Kesalahan minor (1–3 huruf) atau gelar (Tn/Ny):</strong> Sebagian besar maskapai mengizinkan koreksi minor maksimal 24 jam sebelum keberangkatan.</li>
            <li><strong>Penggantian orang/nama berbeda total:</strong> Tidak diperbolehkan oleh regulasi penerbangan; tiket harus dibatalkan sesuai aturan refund lalu dipesan ulang.</li>
          </ul>
          <p>Ajukan koreksi melalui formulir di bawah dengan memilih kategori <em>Koreksi Data Penumpang</em>.</p>`,
    },
    {
      id: "multi-pax",
      category: "booking",
      q: "Apakah saya bisa memesan tiket untuk bayi atau anak-anak sekaligus?",
      keywords: "bayi anak keluarga penumpang infant child",
      a: `<p>Ya. Saat mencari penerbangan di beranda SkyFly, pilih jumlah penumpang yang sesuai. Anak usia 2–11 tahun wajib memiliki kursi sendiri, sedangkan bayi di bawah 2 tahun dapat bepergian di pangkuan pendamping dewasa sesuai ketentuan tarif masing-masing maskapai.</p>`,
    },
    {
      id: "payment-methods",
      category: "payment",
      q: "Metode pembayaran apa saja yang didukung SkyFly dan berapa batas waktunya?",
      keywords: "pembayaran bayar transfer virtual account qris kartu kredit batas waktu",
      a: `<p>SkyFly mendukung pembayaran melalui <strong>Virtual Account (BCA, Mandiri, BNI, BRI)</strong>, <strong>QRIS</strong>, <strong>Kartu Kredit/Debit (Visa &amp; Mastercard)</strong>, serta dompet digital terkemuka.</p>
          <p>Batas waktu pembayaran bervariasi antara <strong>30–60 menit</strong> tergantung jadwal keberangkatan (pemesanan kurang dari 24 jam sebelum terbang memiliki batas waktu lebih singkat agar kursi tidak hangus).</p>`,
    },
    {
      id: "payment-pending",
      category: "payment",
      q: "Saldo sudah terpotong tetapi status pemesanan masih menunggu pembayaran?",
      keywords: "pembayaran pending saldo terpotong gagal verifikasi double",
      a: `<p>Jangan langsung melakukan pemesanan ulang agar tidak terjadi tagihan ganda.</p>
          <ol>
            <li>Tunggu 5–10 menit hingga sistem bank menyelesaikan sinkronisasi status otomatis.</li>
            <li>Muat ulang halaman <strong>My Booking</strong> untuk melihat pembaruan status ke <em>Confirmed</em>.</li>
            <li>Jika status masih belum berubah setelah 15 menit, hubungi Customer Care 24/7 atau kirim tiket bantuan beserta bukti transfer agar tim keuangan kami memverifikasi atau mengembalikan dana Anda.</li>
          </ol>`,
    },
    {
      id: "refund-process",
      category: "refund",
      q: "Bagaimana cara mengajukan pembatalan dan refund tiket pesawat?",
      keywords: "refund pembatalan cancel uang kembali tiket",
      a: `<p>Pengajuan pembatalan (refund) bergantung pada kebijakan tarif maskapai yang Anda pilih saat pemesanan.</p>
          <ol>
            <li>Siapkan <strong>Kode Booking</strong> 6 karakter dan pastikan pengajuan dilakukan sebelum batas waktu check-in maskapai ditutup.</li>
            <li>Kirim permintaan melalui formulir bantuan dengan kategori <em>Refund &amp; Pembatalan</em> serta jelaskan alasan pembatalan (sukarela, jadwal berubah oleh maskapai, atau kondisi medis).</li>
            <li>Tim SkyFly akan menginformasikan estimasi potongan biaya administrasi sebelum pengajuan diproses ke maskapai.</li>
          </ol>`,
    },
    {
      id: "refund-timeline",
      category: "refund",
      q: "Berapa lama estimasi dana refund masuk ke rekening atau kartu saya?",
      keywords: "estimasi refund cair berapa hari rekening kartu kredit",
      a: `<p>Setelah pengajuan disetujui oleh maskapai, dana dikembalikan ke metode pembayaran awal Anda dengan estimasi:</p>
          <ul>
            <li><strong>Dompet Digital / QRIS:</strong> 3–5 hari kerja.</li>
            <li><strong>Transfer Bank / Virtual Account:</strong> 7–14 hari kerja.</li>
            <li><strong>Kartu Kredit:</strong> 14–30 hari kerja (mengikuti siklus tagihan bank penerbit).</li>
          </ul>`,
    },
    {
      id: "reschedule-guide",
      category: "refund",
      q: "Bisakah saya mengubah jadwal atau tanggal penerbangan (reschedule)?",
      keywords: "ubah jadwal reschedule ganti tanggal jam terbang selisih tarif",
      a: `<p>Sebagian besar tiket reguler dapat dijadwalkan ulang maksimal <strong>4–24 jam sebelum keberangkatan</strong>, tergantung kebijakan maskapai.</p>
          <p>Perubahan jadwal dapat dikenakan biaya administrasi maskapai ditambah <strong>selisih harga tiket</strong> apabila tarif pada jadwal baru lebih tinggi dari tiket awal. Tiket kelas promo tertentu umumnya bersifat <em>non-changeable</em>.</p>`,
    },
    {
      id: "online-checkin",
      category: "baggage",
      q: "Kapan saya bisa melakukan check-in online dan cetak boarding pass?",
      keywords: "check-in online boarding pass konter bandara",
      a: `<p>Jendela waktu check-in online berbeda pada tiap maskapai mitra SkyFly:</p>
          <ul>
            <li><strong>Garuda Indonesia:</strong> 48 jam hingga 2 jam sebelum keberangkatan.</li>
            <li><strong>Batik Air &amp; Lion Air:</strong> 24 jam hingga 4 jam sebelum keberangkatan.</li>
          </ul>
          <p>Jika Anda membawa bagasi tercatat atau bepergian bersama bayi/membutuhkan bantuan khusus, tetap lapor ke konter <em>Bag Drop</em> di bandara minimal 90 menit sebelum jadwal terbang.</p>`,
    },
    {
      id: "baggage-allowance",
      category: "baggage",
      q: "Berapa batas berat bagasi kabin dan bagasi tercatat gratis?",
      keywords: "bagasi kabin tercatat koper berat kg cairan powerbank",
      a: `<p>Setiap penumpang umumnya mendapatkan jatah <strong>bagasi kabin maksimal 7 kg</strong> (dimensi standar kabin pesawat). Untuk bagasi tercatat:</p>
          <ul>
            <li><strong>Garuda Indonesia &amp; Batik Air:</strong> Umumnya sudah termasuk bagasi tercatat gratis 20 kg untuk penerbangan domestik.</li>
            <li><strong>Lion Air:</strong> Beberapa tarif promo tidak menyertakan bagasi tercatat gratis sehingga perlu dibeli terpisah.</li>
          </ul>
          <p>Ingat: <em>power bank</em> dan baterai litium wajib dibawa ke dalam kabin dan dilarang dimasukkan ke bagasi tercatat.</p>`,
    },
    {
      id: "travel-documents",
      category: "account",
      q: "Dokumen identitas apa yang wajib dibawa saat keberangkatan?",
      keywords: "dokumen ktp paspor sim syarat terbang identitas",
      a: `<p>Untuk penerbangan <strong>domestik</strong>, penumpang dewasa wajib membawa e-KTP, Paspor, atau SIM asli yang masih berlaku. Penumpang anak di bawah 17 tahun dapat menunjukkan Kartu Keluarga (KK) atau Kartu Identitas Anak (KIA).</p>
          <p>Untuk penerbangan <strong>internasional</strong>, paspor wajib memiliki masa berlaku minimal <strong>6 bulan</strong> sejak tanggal kepulangan serta visa sesuai negara tujuan.</p>`,
    },
    {
      id: "account-profile",
      category: "account",
      q: "Bagaimana cara mempercepat pengisian data penumpang saat pesan tiket?",
      keywords: "profil akun data penumpang simpan otomatis login lupa sandi",
      a: `<p>Anda dapat melengkapi nama sesuai KTP/paspor, nomor WhatsApp, kota asal, dan nomor identitas di halaman <a href="profil.html" style="color:#0759ed;font-weight:700;text-decoration:underline;">Profil Saya</a>. Data yang tersimpan akan memudahkan pengisian otomatis pada pemesanan dan permintaan bantuan berikutnya.</p>`,
    },
  ];

  // ---------- Helpers ----------
  const $ = sel => document.querySelector(sel);
  const $$ = sel => [...document.querySelectorAll(sel)];
  const esc = str =>
    String(str).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  let toastTimer;
  function showToast(msg) {
    const el = $("#hlpToast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.hidden = true), 2800);
  }

  function readJson(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key) || "null") ?? fallback;
    } catch {
      return fallback;
    }
  }

  // ---------- Auth & Prefill ----------
  function initAuth() {
    const user = window.Auth ? Auth.get() : null;
    const signinBtn = $("#hlpSignin");
    const chip = $("#hlpUserChip");
    const logoutLink = $("#hlpLogout");

    if (signinBtn) signinBtn.hidden = !!user;
    if (chip) chip.hidden = !user;
    if (logoutLink) logoutLink.hidden = !user;

    if (user) {
      $("#hlpAvatar").textContent = (user.username[0] || "U").toUpperCase();
      $("#hlpUserName").textContent = user.username;
    }

    if (logoutLink) {
      logoutLink.addEventListener("click", e => {
        e.preventDefault();
        if (window.Auth) Auth.logout();
        initAuth();
        showToast("Anda sudah keluar dari akun.");
      });
    }

    // Prefill form dari data profil / sesi login
    const profile = readJson(PROFILE_KEY, null);
    if (profile) {
      if (profile.fullName && !$("#hlpName").value) $("#hlpName").value = profile.fullName;
      if (profile.email && !$("#hlpEmail").value) $("#hlpEmail").value = profile.email;
    }
    if (user && !$("#hlpEmail").value && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.username)) {
      $("#hlpEmail").value = user.username;
    }
  }

  // ---------- FAQ Rendering & Filtering ----------
  let activeCat = "all";
  let searchQuery = "";
  const openIds = new Set([FAQS[0].id]);
  const votedIds = new Map();

  function matchesFaq(item) {
    const catOk = activeCat === "all" || item.category === activeCat;
    if (!catOk) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const haystack = `${item.q} ${item.keywords} ${item.a} ${CATEGORY_LABELS[item.category]}`.toLowerCase();
    return q.split(/\s+/).every(term => haystack.includes(term));
  }

  function renderFaqs() {
    const listEl = $("#hlpFaqList");
    const emptyEl = $("#hlpEmpty");
    const statusEl = $("#hlpSearchStatus");
    if (!listEl || !emptyEl || !statusEl) return;
    const filtered = FAQS.filter(matchesFaq);

    if (searchQuery.trim()) {
      statusEl.textContent = `Ditemukan ${filtered.length} panduan untuk "${searchQuery.trim()}".`;
    } else if (activeCat === "all") {
      statusEl.textContent = `Menampilkan ${filtered.length} panduan bantuan SkyFly.`;
    } else {
      statusEl.textContent = `Kategori ${CATEGORY_LABELS[activeCat]} (${filtered.length} panduan).`;
    }

    if (!filtered.length) {
      listEl.innerHTML = "";
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    listEl.innerHTML = filtered
      .map(item => {
        const isOpen = openIds.has(item.id);
        const vote = votedIds.get(item.id);
        return `
          <article class="hlp-faq-item ${isOpen ? "open" : ""}" data-faq-id="${item.id}">
            <button type="button" class="hlp-faq-q" aria-expanded="${isOpen}" aria-controls="ans-${item.id}">
              <span class="hlp-faq-q-left">
                <span class="hlp-faq-cat">${esc(CATEGORY_LABELS[item.category])}</span>
                <span class="hlp-faq-title">${esc(item.q)}</span>
              </span>
              <span class="hlp-faq-chevron" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m6 9 6 6 6-6"/>
                </svg>
              </span>
            </button>
            <div class="hlp-faq-a" id="ans-${item.id}" ${isOpen ? "" : "hidden"}>
              ${item.a}
              <div class="hlp-faq-feedback">
                <span>${vote ? "Terima kasih atas masukan Anda!" : "Apakah jawaban ini membantu?"}</span>
                <div class="hlp-fb-btns">
                  <button type="button" class="hlp-fb-btn ${vote === "yes" ? "voted" : ""}" data-vote="yes" data-id="${item.id}">Ya, membantu</button>
                  <button type="button" class="hlp-fb-btn ${vote === "no" ? "voted" : ""}" data-vote="no" data-id="${item.id}">Perlu bantuan lain</button>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function setFilter({ category, query, scrollToFaq = false }) {
    if (typeof category === "string") {
      activeCat = category;
      $$("#hlpCategoryTabs .hlp-tab").forEach(tab => {
        const on = tab.dataset.cat === activeCat;
        tab.classList.toggle("on", on);
        tab.setAttribute("aria-selected", String(on));
      });
    }
    if (typeof query === "string") {
      searchQuery = query;
      $("#hlpSearchInput").value = query;
      $("#hlpClearSearch").hidden = !query.trim();
    }

    const firstMatch = FAQS.find(matchesFaq);
    if (firstMatch) openIds.add(firstMatch.id);
    renderFaqs();

    if (scrollToFaq) {
      $("#hlpFaqSection")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  // ---------- Search & Category Events ----------
  const searchInput = $("#hlpSearchInput");
  const clearBtn = $("#hlpClearSearch");

  searchInput.addEventListener("input", () => {
    setFilter({ query: searchInput.value });
  });

  $("#hlpSearchForm").addEventListener("submit", e => {
    e.preventDefault();
    setFilter({ query: searchInput.value, scrollToFaq: true });
  });

  clearBtn.addEventListener("click", () => {
    setFilter({ query: "" });
    searchInput.focus();
  });

  $$(".hlp-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      setFilter({ category: "all", query: chip.dataset.query || "", scrollToFaq: true });
    });
  });

  $("#hlpCategoryTabs")?.addEventListener("click", e => {
    const tab = e.target.closest(".hlp-tab");
    if (!tab) return;
    setFilter({ category: tab.dataset.cat });
  });

  $("#hlpResetFilter")?.addEventListener("click", () => {
    setFilter({ category: "all", query: "" });
  });

  $("#hlpFaqList")?.addEventListener("click", e => {
    const voteBtn = e.target.closest(".hlp-fb-btn");
    if (voteBtn) {
      const id = voteBtn.dataset.id;
      const val = voteBtn.dataset.vote;
      votedIds.set(id, val);
      renderFaqs();
      if (val === "no") {
        showToast("Silakan kirim detail kendala Anda melalui formulir bantuan di bawah.");
        $("#hlpContact").scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        showToast("Terima kasih! Senang panduan ini membantu Anda.");
      }
      return;
    }

    const qBtn = e.target.closest(".hlp-faq-q");
    if (!qBtn) return;
    const card = qBtn.closest(".hlp-faq-item");
    const id = card.dataset.faqId;
    if (openIds.has(id)) openIds.delete(id);
    else openIds.add(id);
    renderFaqs();
  });

  // ---------- Quick Action Cards ----------
  $$(".hlp-quick-card").forEach(card => {
    card.addEventListener("click", () => {
      const action = card.dataset.action;
      if (action === "lookup") return openLookupModal();
      if (action === "filter") {
        return setFilter({
          category: card.dataset.cat || "all",
          query: card.dataset.q ?? "",
          scrollToFaq: true,
        });
      }
      if (action === "jump") {
        const target = $(card.dataset.target);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  // ---------- Booking Lookup Modal ----------
  const dlg = $("#hlpDlg");
  const lookupInput = $("#hlpLookupCode");
  const lookupResult = $("#hlpLookupResult");
  const savedBox = $("#hlpSavedBookings");

  function renderSavedBookings() {
    const bookings = readJson(BOOKINGS_KEY, []);
    if (!bookings.length) {
      savedBox.innerHTML = `Belum ada pemesanan tersimpan di perangkat ini. Anda dapat memesan tiket di halaman <a href="index.html" style="color:#0759ed;font-weight:700;">Beranda</a>.`;
      return;
    }
    savedBox.innerHTML = `
      <div>Kode booking tersimpan di perangkat ini (klik untuk cek):</div>
      <div class="hlp-saved-chips">
        ${bookings
          .slice(0, 5)
          .map(b => `<button type="button" class="hlp-saved-chip" data-code="${esc(b.code)}">${esc(b.code)}</button>`)
          .join("")}
      </div>`;
  }

  function showBookingLookup(rawCode) {
    const code = rawCode.trim().toUpperCase();
    lookupInput.value = code;
    if (!code) {
      lookupResult.innerHTML = "";
      return;
    }
    const bookings = readJson(BOOKINGS_KEY, []);
    const found = bookings.find(b => String(b.code).toUpperCase() === code);

    if (!found) {
      lookupResult.innerHTML = `
        <div class="hlp-booking-box not-found">
          <strong>Kode booking "${esc(code)}" tidak ditemukan</strong> pada riwayat perangkat ini. Pastikan 6 karakter kode sudah benar atau ajukan bantuan di formulir kontak.
          <div class="hlp-booking-actions">
            <button type="button" class="hlp-btn ghost" id="hlpUseNotFoundCode">Tanyakan Kode Ini ke CS</button>
          </div>
        </div>`;
      $("#hlpUseNotFoundCode").addEventListener("click", () => {
        dlg.close();
        $("#hlpBookingCode").value = code;
        $("#hlpCategory").value = "E-Tiket & Pemesanan";
        $("#hlpContact").scrollIntoView({ behavior: "smooth", block: "start" });
        $("#hlpSubject").focus();
      });
      return;
    }

    lookupResult.innerHTML = `
      <div class="hlp-booking-box">
        <div><strong>Kode Booking:</strong> ${esc(found.code)} &bull; <strong>Status:</strong> ${esc(found.status || "Confirmed")}</div>
        <div><strong>Rute:</strong> ${esc(found.from)} → ${esc(found.to)} (${esc(found.airline)})</div>
        <div><strong>Jadwal:</strong> ${esc(found.date)} | ${esc(found.time)}</div>
        <div><strong>Penumpang:</strong> ${esc(found.name)} (${Number(found.pax) || 1} orang)</div>
        <div><strong>Total:</strong> Rp ${Number(found.total || 0).toLocaleString("id-ID")}</div>
        <div class="hlp-booking-actions">
          <button type="button" class="hlp-btn primary" id="hlpAskAboutBooking">Ajukan Bantuan untuk Kode Ini</button>
        </div>
      </div>`;

    $("#hlpAskAboutBooking").addEventListener("click", () => {
      dlg.close();
      $("#hlpBookingCode").value = found.code;
      if (found.name && !$("#hlpName").value) $("#hlpName").value = found.name;
      if (found.email && !$("#hlpEmail").value) $("#hlpEmail").value = found.email;
      $("#hlpContact").scrollIntoView({ behavior: "smooth", block: "start" });
      $("#hlpCategory").focus();
      showToast(`Kode ${found.code} diisikan ke formulir bantuan.`);
    });
  }

  function openLookupModal() {
    lookupResult.innerHTML = "";
    lookupInput.value = "";
    renderSavedBookings();
    dlg.showModal();
    lookupInput.focus();
  }

  $("#hlpOpenLookupTop").addEventListener("click", openLookupModal);
  $("[data-close-dlg]").addEventListener("click", () => dlg.close());

  dlg.addEventListener("click", e => {
    if (e.target === dlg) dlg.close();
    const chip = e.target.closest(".hlp-saved-chip");
    if (chip) showBookingLookup(chip.dataset.code);
  });

  $("#hlpLookupForm").addEventListener("submit", e => {
    e.preventDefault();
    showBookingLookup(lookupInput.value);
  });

  // ---------- Support Ticket Form ----------
  const ticketForm = $("#hlpTicketForm");
  const msgInput = $("#hlpMessage");
  const charCount = $("#hlpCharCount");

  const validators = {
    name: v => (v.trim().length < 3 ? "Nama lengkap minimal 3 karakter." : ""),
    email: v => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Masukkan alamat email yang valid."),
    bookingCode: v => (v.trim() && !/^[A-Za-z0-9]{5,10}$/.test(v.trim()) ? "Kode booking hanya huruf/angka (5–10 karakter)." : ""),
    category: v => (!v ? "Pilih kategori kendala." : ""),
    subject: v => (v.trim().length < 5 ? "Subjek minimal 5 karakter." : ""),
    message: v => (v.trim().length < 15 ? "Jelaskan kendala minimal 15 karakter." : ""),
  };

  function validateField(el) {
    const rule = validators[el.name];
    if (!rule) return true;
    const err = rule(el.value);
    const wrap = el.closest(".hlp-field");
    wrap.classList.toggle("invalid", !!err);
    wrap.querySelector(".hlp-error").textContent = err;
    return !err;
  }

  function renderTickets() {
    const box = $("#hlpTicketsBox");
    const listEl = $("#hlpTicketsList");
    const tickets = readJson(TICKETS_KEY, []);

    if (!tickets.length) {
      box.hidden = true;
      listEl.innerHTML = "";
      return;
    }

    box.hidden = false;
    listEl.innerHTML = tickets
      .slice(0, 4)
      .map(
        t => `
        <div class="hlp-ticket-item">
          <div class="hlp-ticket-top">
            <span class="hlp-ticket-id">${esc(t.id)}</span>
            <span class="hlp-ticket-status">${esc(t.status)}</span>
          </div>
          <strong>${esc(t.subject)}</strong>
          <span>${esc(t.category)}${t.bookingCode ? ` &bull; Kode ${esc(t.bookingCode)}` : ""} &bull; ${esc(t.createdAt)}</span>
        </div>`
      )
      .join("");
  }

  msgInput.addEventListener("input", () => {
    charCount.textContent = `${msgInput.value.length}/500`;
  });

  ticketForm.addEventListener("input", e => {
    if (e.target.name === "bookingCode") {
      e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
    }
    if (e.target.closest(".invalid")) validateField(e.target);
  });

  ticketForm.addEventListener("focusout", e => {
    if (e.target.name) validateField(e.target);
  });

  ticketForm.addEventListener("submit", e => {
    e.preventDefault();
    const fields = [...ticketForm.querySelectorAll("input[name], select[name], textarea[name]")];
    const invalid = fields.filter(f => !validateField(f));
    if (invalid.length) {
      invalid[0].focus();
      return showToast("Periksa kembali isian formulir yang bertanda merah.");
    }

    const ticketId = `SF-HLP-${Math.floor(100000 + Math.random() * 900000)}`;
    const now = new Date().toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });

    const tickets = readJson(TICKETS_KEY, []);
    tickets.unshift({
      id: ticketId,
      name: ticketForm.name.value.trim(),
      email: ticketForm.email.value.trim(),
      bookingCode: ticketForm.bookingCode.value.trim(),
      category: ticketForm.category.value,
      subject: ticketForm.subject.value.trim(),
      message: ticketForm.message.value.trim(),
      status: "Diproses",
      createdAt: now,
    });

    try {
      localStorage.setItem(TICKETS_KEY, JSON.stringify(tickets));
    } catch {
      /* abaikan batas storage */
    }

    ticketForm.bookingCode.value = "";
    ticketForm.category.value = "";
    ticketForm.subject.value = "";
    ticketForm.message.value = "";
    charCount.textContent = "0/500";
    renderTickets();
    showToast(`Tiket ${ticketId} berhasil dikirim! Tim kami segera menghubungi Anda.`);
  });

  $("#hlpClearTickets").addEventListener("click", () => {
    localStorage.removeItem(TICKETS_KEY);
    renderTickets();
    showToast("Riwayat tiket bantuan dibersihkan.");
  });

  // ---------- Keyboard Shortcut ("/" to search) ----------
  document.addEventListener("keydown", e => {
    if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
      e.preventDefault();
      searchInput.focus();
    }
  });

  // ---------- Init ----------
  initAuth();
  renderFaqs();
  renderTickets();
})();
