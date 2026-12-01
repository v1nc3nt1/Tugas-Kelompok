/* SkyFly - My Booking & Check-in
   Dipakai oleh booking.html dan checkin.html.
   Data disimpan di localStorage dengan kunci yang sama dengan interactive.js
   dan help_page.js (skyfly.bookings), jadi booking dari Beranda langsung muncul di sini. */
(function (root) {
    'use strict';

    var STORAGE_KEY = 'skyfly.bookings';

    var AIRLINES = {
        garuda: { name: 'Garuda Indonesia', openHours: 48, closeHours: 2, logo: 'img/garuda.png' },
        batik:  { name: 'Batik Air',        openHours: 24, closeHours: 4, logo: 'img/batik.png' },
        lion:   { name: 'Lion Air',         openHours: 24, closeHours: 4, logo: 'img/lion.png' }
    };

    var HOUR = 3600 * 1000;
    var DAY = 24 * HOUR;

    /* ---------- util ---------- */
    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    function pad(n) { return n < 10 ? '0' + n : '' + n; }
    function fmtTime(d) { d = new Date(d); return pad(d.getHours()) + '.' + pad(d.getMinutes()); }
    function fmtDate(d) {
        return new Date(d).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    }
    function fmtDateTime(d) { return fmtDate(d) + ', ' + fmtTime(d); }
    function rupiah(n) { return 'Rp ' + Number(n || 0).toLocaleString('id-ID'); }
    function duration(a, b) {
        var m = Math.round((new Date(b) - new Date(a)) / 60000);
        var h = Math.floor(m / 60);
        return h + 'j ' + pad(m % 60) + 'm';
    }
    function hash(str) {
        var h = 2166136261;
        for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
        return h >>> 0;
    }
    function genCode() {
        var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', out = '';
        for (var i = 0; i < 6; i++) out += chars.charAt(Math.floor(Math.random() * chars.length));
        return out;
    }
    function lastName(full) {
        var p = String(full || '').trim().split(/\s+/);
        return p[p.length - 1].toLowerCase();
    }

    /* ---------- penyimpanan ---------- */
    function load() {
        try {
            var r = JSON.parse(root.localStorage.getItem(STORAGE_KEY));
            if (!Array.isArray(r)) return [];
            // abaikan data format lama yang tidak punya rute/penumpang lengkap
            return r.filter(function (b) {
                return b && b.code && b.from && b.from.code && b.to && b.to.code && Array.isArray(b.passengers);
            });
        } catch (e) { return []; }
    }
    function save(list) {
        try { root.localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch (e) { /* abaikan */ }
    }
    function find(code) {
        code = String(code || '').trim().toUpperCase();
        var list = load();
        for (var i = 0; i < list.length; i++) if (list[i].code === code) return list[i];
        return null;
    }
    function update(booking) {
        var list = load();
        for (var i = 0; i < list.length; i++) if (list[i].code === booking.code) list[i] = booking;
        save(list);
    }
    function add(booking) {
        if (!booking.code) booking.code = genCode();
        var list = load();
        list.unshift(booking);
        save(list);
        return booking;
    }

    /* ---------- data contoh (untuk demo) ---------- */
    function sampleData() {
        var now = Date.now();
        function pax(name, type) { return { name: name, type: type || 'Dewasa', seat: null, checkedIn: false }; }
        function mk(o) { return o; }
        return [
            mk({ code: 'K8P2M9', status: 'paid', airline: 'garuda', flightNo: 'GA 402', cls: 'Ekonomi',
                from: { code: 'CGK', city: 'Jakarta' }, to: { code: 'DPS', city: 'Denpasar (Bali)' },
                depart: new Date(now + 20 * HOUR).toISOString(), arrive: new Date(now + 22.9 * HOUR).toISOString(),
                passengers: [pax('Andi Pratama'), pax('Sari Pratama')], total: 3480000, createdAt: now - 3 * DAY }),
            mk({ code: 'B7Q4TX', status: 'paid', airline: 'batik', flightNo: 'ID 6512', cls: 'Ekonomi',
                from: { code: 'SUB', city: 'Surabaya' }, to: { code: 'UPG', city: 'Makassar' },
                depart: new Date(now + 5 * DAY).toISOString(), arrive: new Date(now + 5 * DAY + 2 * HOUR).toISOString(),
                passengers: [pax('Andi Pratama')], total: 1420000, createdAt: now - 2 * DAY }),
            mk({ code: 'L3N8RW', status: 'paid', airline: 'lion', flightNo: 'JT 560', cls: 'Ekonomi',
                from: { code: 'CGK', city: 'Jakarta' }, to: { code: 'SRG', city: 'Semarang' },
                depart: new Date(now + 2.5 * HOUR).toISOString(), arrive: new Date(now + 3.8 * HOUR).toISOString(),
                passengers: [pax('Andi Pratama')], total: 790000, createdAt: now - 6 * DAY }),
            mk({ code: 'M5T2YC', status: 'pending', airline: 'garuda', flightNo: 'GA 316', cls: 'Ekonomi',
                from: { code: 'CGK', city: 'Jakarta' }, to: { code: 'SUB', city: 'Surabaya' },
                depart: new Date(now + 9 * DAY).toISOString(), arrive: new Date(now + 9 * DAY + 1.6 * HOUR).toISOString(),
                passengers: [pax('Andi Pratama'), pax('Rina Pratama'), pax('Bima Pratama', 'Anak')], total: 4260000,
                payBefore: new Date(now + 3 * HOUR).toISOString(), createdAt: now - 1 * HOUR }),
            mk({ code: 'Z9A1KD', status: 'paid', airline: 'batik', flightNo: 'ID 7041', cls: 'Ekonomi',
                from: { code: 'DPS', city: 'Denpasar (Bali)' }, to: { code: 'CGK', city: 'Jakarta' },
                depart: new Date(now - 12 * DAY).toISOString(), arrive: new Date(now - 12 * DAY + 2.8 * HOUR).toISOString(),
                passengers: [pax('Andi Pratama')], total: 1650000, createdAt: now - 20 * DAY }),
            mk({ code: 'Q6V3HF', status: 'cancelled', airline: 'lion', flightNo: 'JT 741', cls: 'Ekonomi',
                from: { code: 'CGK', city: 'Jakarta' }, to: { code: 'KNO', city: 'Medan' },
                depart: new Date(now + 15 * DAY).toISOString(), arrive: new Date(now + 15 * DAY + 2.4 * HOUR).toISOString(),
                passengers: [pax('Andi Pratama')], total: 1180000, createdAt: now - 8 * DAY })
        ];
    }

    /* ---------- aturan status ---------- */
    function groupOf(b) {
        if (b.status === 'cancelled') return 'cancelled';
        if (new Date(b.depart) < new Date()) return 'done';
        return 'upcoming';
    }

    /* state: checked | unavailable | early | open | closed */
    function checkinState(b, nowMs) {
        nowMs = nowMs == null ? Date.now() : nowMs;
        var air = AIRLINES[b.airline] || AIRLINES.lion;
        var dep = new Date(b.depart).getTime();
        var opensAt = dep - air.openHours * HOUR;
        var closesAt = dep - air.closeHours * HOUR;
        var all = b.passengers.length > 0 && b.passengers.every(function (p) { return p.checkedIn; });
        var info = { opensAt: opensAt, closesAt: closesAt, airline: air };
        if (b.status !== 'paid') { info.state = 'unavailable'; return info; }
        if (all) { info.state = 'checked'; return info; }
        if (nowMs > dep) { info.state = 'closed'; return info; }
        if (nowMs < opensAt) { info.state = 'early'; return info; }
        if (nowMs > closesAt) { info.state = 'closed'; return info; }
        info.state = 'open';
        return info;
    }

    function occupiedSeats(code, rows) {
        var set = {};
        'ABCDEF'.split('').forEach(function (c) {
            for (var r = 1; r <= rows; r++) {
                if (hash(code + r + c) % 100 < 32) set[r + c] = true;
            }
        });
        return set;
    }

    function boardingInfo(b, p, index) {
        var h = hash(b.code + p.name);
        return {
            gate: 'A' + (1 + (hash(b.code) % 14)),
            group: 1 + (h % 3),
            seq: 10 + (h % 90),
            boardAt: new Date(new Date(b.depart).getTime() - 40 * 60000).toISOString()
        };
    }

    function barcodeSVG(text, w, h) {
        var x = 0, bars = '';
        var seed = hash(text);
        var s = text + text.length;
        for (var i = 0; i < s.length && x < w - 4; i++) {
            var c = s.charCodeAt(i) ^ (seed >> (i % 16));
            for (var bit = 0; bit < 6 && x < w - 4; bit++) {
                var wd = ((c >> bit) & 1) ? 3 : 1.5;
                if (bit % 2 === 0) bars += '<rect x="' + x.toFixed(1) + '" y="0" width="' + wd + '" height="' + h + '"/>';
                x += wd + 1.5;
            }
        }
        return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="' + h + '" fill="currentColor" role="img" aria-label="Barcode boarding pass" preserveAspectRatio="none">' + bars + '</svg>';
    }

    /* ---------- UI bersama ---------- */
    var toastTimer;
    function toast(msg) {
        var el = document.getElementById('bkToast');
        if (!el) return;
        el.textContent = msg;
        el.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { el.hidden = true; }, 3200);
    }

    function currentUser() {
        try { if (root.Auth && typeof root.Auth.get === 'function') return root.Auth.get(); } catch (e) { /* lanjut */ }
        try {
            var keys = ['skyfly_user', 'currentUser', 'user'];
            for (var i = 0; i < keys.length; i++) {
                var raw = root.localStorage.getItem(keys[i]);
                if (raw) return JSON.parse(raw);
            }
        } catch (e) { /* lanjut */ }
        return null;
    }
    function initUser() {
        var u = currentUser();
        var name = u && (u.name || u.nama || u.fullName || u.username);
        if (!name) return;
        var chip = document.getElementById('bkUserChip');
        var sign = document.getElementById('bkSignin');
        if (!chip) return;
        document.getElementById('bkAvatar').textContent = String(name).charAt(0).toUpperCase();
        document.getElementById('bkUserName').textContent = String(name).split(' ')[0];
        chip.hidden = false;
        if (sign) sign.hidden = true;
    }

    function openDialog(dlg) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); }
    function closeDialog(dlg) { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }

    function airlineLogo(b) {
        var air = AIRLINES[b.airline] || { name: b.airline, logo: '' };
        return '<img src="' + esc(air.logo) + '" alt="" class="bk-logo" onerror="this.style.visibility=\'hidden\'">';
    }

    /* =========================================================
       HALAMAN MY BOOKING
       ========================================================= */
    function initBookingPage() {
        var listEl = document.getElementById('bkList');
        var tabs = document.querySelectorAll('.bk-tab');
        var searchInput = document.getElementById('bkSearch');
        var dlg = document.getElementById('bkDlg');
        var dlgBody = document.getElementById('bkDlgBody');
        var cancelDlg = document.getElementById('bkCancelDlg');
        var activeTab = 'upcoming';
        var cancelTarget = null;

        var STATUS = {
            paid:      { label: 'Lunas',               cls: 'ok' },
            pending:   { label: 'Menunggu pembayaran', cls: 'warn' },
            cancelled: { label: 'Dibatalkan',          cls: 'bad' },
            done:      { label: 'Selesai',             cls: 'muted' }
        };

        function statusOf(b) { return groupOf(b) === 'done' && b.status === 'paid' ? STATUS.done : STATUS[b.status]; }

        function checkinNote(b) {
            var st = checkinState(b);
            switch (st.state) {
                case 'checked': return { text: 'Sudah check-in', cls: 'ok', action: 'pass' };
                case 'open':    return { text: 'Check-in dibuka sampai ' + fmtDateTime(st.closesAt), cls: 'ok', action: 'checkin' };
                case 'early':   return { text: 'Check-in dibuka ' + fmtDateTime(st.opensAt), cls: 'muted', action: null };
                case 'closed':  return { text: 'Check-in sudah ditutup', cls: 'bad', action: null };
                default:        return { text: 'Check-in tersedia setelah pembayaran lunas', cls: 'muted', action: null };
            }
        }

        function card(b) {
            var air = AIRLINES[b.airline] || { name: b.airline };
            var st = statusOf(b);
            var grp = groupOf(b);
            var ci = grp === 'upcoming' ? checkinNote(b) : null;
            var actions = '<button type="button" class="bk-btn ghost" data-act="detail" data-code="' + esc(b.code) + '">Lihat e-tiket</button>';
            if (ci && ci.action === 'checkin') actions += '<a class="bk-btn primary" href="checkin.html?code=' + esc(b.code) + '">Check-in sekarang</a>';
            if (ci && ci.action === 'pass') actions += '<a class="bk-btn primary" href="checkin.html?code=' + esc(b.code) + '">Lihat boarding pass</a>';
            if (grp === 'upcoming') actions += '<button type="button" class="bk-btn danger" data-act="cancel" data-code="' + esc(b.code) + '">Batalkan</button>';

            var pay = '';
            if (b.status === 'pending' && b.payBefore) {
                pay = '<p class="bk-note warn">Bayar sebelum ' + esc(fmtDateTime(b.payBefore)) + ' agar pesanan tidak otomatis dibatalkan.</p>';
            }

            return '' +
            '<article class="bk-card" aria-label="Booking ' + esc(b.code) + '">' +
                '<header class="bk-card-head">' +
                    '<div class="bk-air">' + airlineLogo(b) + '<div><strong>' + esc(air.name) + '</strong><span>' + esc(b.flightNo) + ', ' + esc(b.cls) + '</span></div></div>' +
                    '<span class="bk-badge ' + st.cls + '">' + st.label + '</span>' +
                '</header>' +
                '<div class="bk-route">' +
                    '<div class="bk-stop"><time>' + fmtTime(b.depart) + '</time><strong>' + esc(b.from.code) + '</strong><span>' + esc(b.from.city) + '</span></div>' +
                    '<div class="bk-path" aria-hidden="true"><span>' + duration(b.depart, b.arrive) + '</span><i></i></div>' +
                    '<div class="bk-stop right"><time>' + fmtTime(b.arrive) + '</time><strong>' + esc(b.to.code) + '</strong><span>' + esc(b.to.city) + '</span></div>' +
                '</div>' +
                '<dl class="bk-meta">' +
                    '<div><dt>Tanggal</dt><dd>' + esc(fmtDate(b.depart)) + '</dd></div>' +
                    '<div><dt>Kode booking</dt><dd class="bk-code">' + esc(b.code) + '</dd></div>' +
                    '<div><dt>Penumpang</dt><dd>' + b.passengers.length + ' orang</dd></div>' +
                    '<div><dt>Total</dt><dd>' + rupiah(b.total) + '</dd></div>' +
                '</dl>' +
                pay +
                (ci ? '<p class="bk-note ' + ci.cls + '">' + esc(ci.text) + '</p>' : '') +
                '<footer class="bk-actions">' + actions + '</footer>' +
            '</article>';
        }

        function render() {
            var all = load();
            var q = (searchInput.value || '').trim().toUpperCase();
            var counts = { upcoming: 0, done: 0, cancelled: 0 };
            all.forEach(function (b) { counts[groupOf(b)]++; });
            tabs.forEach(function (t) {
                var c = t.querySelector('.bk-count');
                if (c) c.textContent = counts[t.dataset.tab];
                t.classList.toggle('on', t.dataset.tab === activeTab);
                t.setAttribute('aria-selected', t.dataset.tab === activeTab ? 'true' : 'false');
            });

            var items = all.filter(function (b) {
                if (groupOf(b) !== activeTab) return false;
                if (!q) return true;
                return b.code.indexOf(q) > -1 ||
                    (b.from.city + ' ' + b.to.city + ' ' + b.from.code + ' ' + b.to.code).toUpperCase().indexOf(q) > -1;
            });
            items.sort(function (a, b) {
                var d = new Date(a.depart) - new Date(b.depart);
                return activeTab === 'upcoming' ? d : -d;
            });

            if (!all.length) {
                listEl.innerHTML = '<div class="bk-empty"><h3>Belum ada pemesanan</h3>' +
                    '<p>Pesanan tiket Anda akan muncul di sini. Untuk mencoba tampilan halaman ini, muat data contoh.</p>' +
                    '<div class="bk-empty-actions"><a class="bk-btn ghost" href="index.html">Cari penerbangan</a>' +
                    '<button type="button" class="bk-btn primary" data-act="seed">Muat data contoh</button></div></div>';
                return;
            }
            if (!items.length) {
                listEl.innerHTML = '<div class="bk-empty"><h3>' + (q ? 'Tidak ada hasil untuk "' + esc(searchInput.value.trim()) + '"' : 'Tidak ada pemesanan di tab ini') + '</h3>' +
                    '<p>' + (q ? 'Periksa kode booking atau nama kota, lalu coba lagi.' : 'Pindah ke tab lain untuk melihat pemesanan Anda.') + '</p></div>';
                return;
            }
            listEl.innerHTML = items.map(card).join('');
        }

        function showDetail(code) {
            var b = find(code);
            if (!b) return;
            var air = AIRLINES[b.airline] || { name: b.airline };
            var st = statusOf(b);
            var rows = b.passengers.map(function (p, i) {
                return '<tr><td>' + (i + 1) + '</td><td>' + esc(p.name) + '</td><td>' + esc(p.type) + '</td><td>' + (p.seat ? esc(p.seat) : 'Belum dipilih') + '</td></tr>';
            }).join('');
            dlgBody.innerHTML = '' +
                '<div class="bk-eticket">' +
                    '<div class="bk-eticket-top"><div><span class="bk-muted">Kode booking</span><strong class="bk-code big">' + esc(b.code) + '</strong></div>' +
                    '<span class="bk-badge ' + st.cls + '">' + st.label + '</span></div>' +
                    '<div class="bk-route">' +
                        '<div class="bk-stop"><time>' + fmtTime(b.depart) + '</time><strong>' + esc(b.from.code) + '</strong><span>' + esc(b.from.city) + '</span></div>' +
                        '<div class="bk-path" aria-hidden="true"><span>' + duration(b.depart, b.arrive) + '</span><i></i></div>' +
                        '<div class="bk-stop right"><time>' + fmtTime(b.arrive) + '</time><strong>' + esc(b.to.code) + '</strong><span>' + esc(b.to.city) + '</span></div>' +
                    '</div>' +
                    '<dl class="bk-meta two">' +
                        '<div><dt>Maskapai</dt><dd>' + esc(air.name) + ' ' + esc(b.flightNo) + '</dd></div>' +
                        '<div><dt>Berangkat</dt><dd>' + esc(fmtDateTime(b.depart)) + '</dd></div>' +
                        '<div><dt>Kelas</dt><dd>' + esc(b.cls) + '</dd></div>' +
                        '<div><dt>Total pembayaran</dt><dd>' + rupiah(b.total) + '</dd></div>' +
                    '</dl>' +
                    '<div class="bk-table-wrap"><table class="bk-table"><thead><tr><th>No</th><th>Nama penumpang</th><th>Tipe</th><th>Kursi</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
                    '<div class="bk-dlg-actions"><button type="button" class="bk-btn ghost" id="bkPrint">Cetak e-tiket</button>' +
                    '<button type="button" class="bk-btn primary" data-close>Tutup</button></div>' +
                '</div>';
            openDialog(dlg);
            document.getElementById('bkPrint').addEventListener('click', function () { root.print(); });
        }

        function askCancel(code) {
            var b = find(code);
            if (!b) return;
            cancelTarget = code;
            document.getElementById('bkCancelText').textContent =
                'Booking ' + b.code + ' (' + b.from.code + ' ke ' + b.to.code + ', ' + fmtDate(b.depart) + ') akan dibatalkan. ' +
                (b.status === 'paid' ? 'Estimasi pengembalian dana mengikuti kebijakan ' + (AIRLINES[b.airline] || {}).name + '.' : 'Pesanan ini belum dibayar.');
            openDialog(cancelDlg);
        }

        /* event */
        tabs.forEach(function (t) {
            t.addEventListener('click', function () { activeTab = t.dataset.tab; render(); });
        });
        searchInput.addEventListener('input', render);
        document.getElementById('bkSearchForm').addEventListener('submit', function (e) { e.preventDefault(); });

        listEl.addEventListener('click', function (e) {
            var btn = e.target.closest('[data-act]');
            if (!btn) return;
            var act = btn.dataset.act;
            if (act === 'detail') showDetail(btn.dataset.code);
            if (act === 'cancel') askCancel(btn.dataset.code);
            if (act === 'seed') { save(sampleData()); render(); toast('Data contoh dimuat.'); }
        });

        [dlg, cancelDlg].forEach(function (d) {
            d.addEventListener('click', function (e) {
                if (e.target === d || e.target.closest('[data-close]')) closeDialog(d);
            });
        });

        document.getElementById('bkCancelYes').addEventListener('click', function () {
            var b = find(cancelTarget);
            if (b) { b.status = 'cancelled'; update(b); toast('Booking ' + b.code + ' dibatalkan.'); }
            closeDialog(cancelDlg);
            cancelTarget = null;
            render();
        });

        render();
        setInterval(render, 60 * 1000);
    }

    /* =========================================================
       HALAMAN CHECK-IN
       ========================================================= */
    function initCheckinPage() {
        var ROWS = 20, EXIT_ROWS = { 9: true, 10: true };
        var steps = document.querySelectorAll('.bk-step');
        var panels = { 1: document.getElementById('ciStep1'), 2: document.getElementById('ciStep2'), 3: document.getElementById('ciStep3') };
        var form = document.getElementById('ciForm');
        var codeIn = document.getElementById('ciCode');
        var nameIn = document.getElementById('ciName');
        var errCode = document.getElementById('ciCodeErr');
        var errName = document.getElementById('ciNameErr');
        var alertEl = document.getElementById('ciAlert');
        var summary = document.getElementById('ciSummary');
        var paxEl = document.getElementById('ciPax');
        var mapEl = document.getElementById('ciSeatMap');
        var confirmBtn = document.getElementById('ciConfirm');
        var passList = document.getElementById('ciPasses');

        var booking = null, active = 0, picks = [], taken = {};

        function goStep(n) {
            Object.keys(panels).forEach(function (k) { panels[k].hidden = Number(k) !== n; });
            steps.forEach(function (s) {
                var i = Number(s.dataset.step);
                s.classList.toggle('on', i === n);
                s.classList.toggle('done', i < n);
                if (i === n) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current');
            });
            var top = document.querySelector('.bk-steps');
            if (top && top.scrollIntoView) top.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        function setAlert(msg, kind) {
            if (!msg) { alertEl.hidden = true; alertEl.textContent = ''; return; }
            alertEl.className = 'bk-alert ' + (kind || 'bad');
            alertEl.textContent = msg;
            alertEl.hidden = false;
        }
        function setFieldError(input, el, msg) {
            el.textContent = msg || '';
            input.classList.toggle('invalid', !!msg);
        }

        function routeBlock(b) {
            return '<div class="bk-route compact">' +
                '<div class="bk-stop"><time>' + fmtTime(b.depart) + '</time><strong>' + esc(b.from.code) + '</strong><span>' + esc(b.from.city) + '</span></div>' +
                '<div class="bk-path" aria-hidden="true"><span>' + duration(b.depart, b.arrive) + '</span><i></i></div>' +
                '<div class="bk-stop right"><time>' + fmtTime(b.arrive) + '</time><strong>' + esc(b.to.code) + '</strong><span>' + esc(b.to.city) + '</span></div></div>';
        }

        function renderSummary() {
            var air = AIRLINES[booking.airline] || { name: booking.airline };
            summary.innerHTML =
                '<div class="bk-air">' + airlineLogo(booking) + '<div><strong>' + esc(air.name) + ' ' + esc(booking.flightNo) + '</strong>' +
                '<span>' + esc(fmtDateTime(booking.depart)) + '</span></div></div>' + routeBlock(booking);
        }

        function renderPax() {
            paxEl.innerHTML = booking.passengers.map(function (p, i) {
                return '<button type="button" class="bk-pax' + (i === active ? ' on' : '') + '" data-i="' + i + '" aria-pressed="' + (i === active) + '">' +
                    '<strong>' + esc(p.name) + '</strong><span>' + (picks[i] ? 'Kursi ' + picks[i] : 'Belum pilih kursi') + '</span></button>';
            }).join('');
            var done = picks.every(Boolean);
            confirmBtn.disabled = !done;
            document.getElementById('ciHint').textContent = done
                ? 'Semua kursi sudah dipilih. Periksa lagi sebelum konfirmasi.'
                : 'Pilih kursi untuk ' + booking.passengers[active].name + '.';
        }

        function renderMap() {
            var html = '<div class="bk-seat-row head"><span></span>';
            ['A', 'B', 'C'].forEach(function (c) { html += '<span class="col">' + c + '</span>'; });
            html += '<span class="aisle"></span>';
            ['D', 'E', 'F'].forEach(function (c) { html += '<span class="col">' + c + '</span>'; });
            html += '</div>';
            for (var r = 1; r <= ROWS; r++) {
                html += '<div class="bk-seat-row' + (EXIT_ROWS[r] ? ' exit' : '') + '"><span class="rn">' + r + '</span>';
                ['A', 'B', 'C', 'D', 'E', 'F'].forEach(function (c, idx) {
                    if (idx === 3) html += '<span class="aisle"></span>';
                    var id = r + c;
                    var mine = picks.indexOf(id);
                    var cls = 'bk-seat';
                    var disabled = false, label = 'Kursi ' + id;
                    if (taken[id]) { cls += ' taken'; disabled = true; label += ', terisi'; }
                    else if (mine > -1) {
                        cls += mine === active ? ' mine' : ' other';
                        label += ', dipilih ' + booking.passengers[mine].name;
                    } else { label += ', tersedia'; }
                    html += '<button type="button" class="' + cls + '" data-seat="' + id + '" aria-label="' + esc(label) + '"' + (disabled ? ' disabled' : '') + '>' +
                        (mine > -1 ? (mine + 1) : '') + '</button>';
                });
                html += '</div>';
            }
            mapEl.innerHTML = html;
        }

        function startSeatStep() {
            picks = booking.passengers.map(function (p) { return p.seat || null; });
            active = 0;
            taken = occupiedSeats(booking.code, ROWS);
            picks.forEach(function (s) { if (s) delete taken[s]; });
            renderSummary();
            renderPax();
            renderMap();
            goStep(2);
        }

        function renderPasses() {
            var b = booking, air = AIRLINES[b.airline] || { name: b.airline };
            document.getElementById('ciPassTitle').textContent = 'Check-in berhasil untuk booking ' + b.code;
            passList.innerHTML = b.passengers.map(function (p, i) {
                var bi = boardingInfo(b, p, i);
                return '' +
                '<article class="bk-bp">' +
                    '<div class="bk-bp-main">' +
                        '<header><div class="bk-air">' + airlineLogo(b) + '<div><strong>' + esc(air.name) + '</strong><span>Boarding pass</span></div></div>' +
                        '<span class="bk-bp-flight">' + esc(b.flightNo) + '</span></header>' +
                        '<div class="bk-bp-name"><span>Penumpang</span><strong>' + esc(p.name.toUpperCase()) + '</strong></div>' +
                        '<div class="bk-route compact">' +
                            '<div class="bk-stop"><strong>' + esc(b.from.code) + '</strong><span>' + esc(b.from.city) + '</span></div>' +
                            '<div class="bk-path" aria-hidden="true"><span>' + duration(b.depart, b.arrive) + '</span><i></i></div>' +
                            '<div class="bk-stop right"><strong>' + esc(b.to.code) + '</strong><span>' + esc(b.to.city) + '</span></div>' +
                        '</div>' +
                        '<dl class="bk-bp-grid">' +
                            '<div><dt>Tanggal</dt><dd>' + esc(fmtDate(b.depart)) + '</dd></div>' +
                            '<div><dt>Berangkat</dt><dd>' + fmtTime(b.depart) + '</dd></div>' +
                            '<div><dt>Boarding</dt><dd>' + fmtTime(bi.boardAt) + '</dd></div>' +
                            '<div><dt>Gate</dt><dd>' + esc(bi.gate) + '</dd></div>' +
                            '<div><dt>Kursi</dt><dd class="seat">' + esc(p.seat) + '</dd></div>' +
                            '<div><dt>Kelas</dt><dd>' + esc(b.cls) + '</dd></div>' +
                        '</dl>' +
                    '</div>' +
                    '<div class="bk-bp-stub">' +
                        '<div class="bk-bp-stubinfo"><div><span>Kursi</span><strong>' + esc(p.seat) + '</strong></div><div><span>Gate</span><strong>' + esc(bi.gate) + '</strong></div><div><span>Grup</span><strong>' + bi.group + '</strong></div></div>' +
                        '<div class="bk-barcode">' + barcodeSVG(b.code + p.name + p.seat, 160, 54) + '</div>' +
                        '<span class="bk-bp-code">' + esc(b.code) + ' / ' + bi.seq + '</span>' +
                    '</div>' +
                '</article>';
            }).join('');
            goStep(3);
        }

        function lookup(code, last) {
            var ok = true;
            setFieldError(codeIn, errCode, '');
            setFieldError(nameIn, errName, '');
            setAlert('');
            if (!/^[A-Z0-9]{6}$/.test(code)) { setFieldError(codeIn, errCode, 'Kode booking terdiri dari 6 huruf atau angka.'); ok = false; }
            if (!last) { setFieldError(nameIn, errName, 'Masukkan nama belakang penumpang.'); ok = false; }
            if (!ok) return null;

            var b = find(code);
            var match = b && b.passengers.some(function (p) { return lastName(p.name) === last.toLowerCase(); });
            if (!b || !match) {
                setAlert('Kode booking dan nama belakang tidak cocok. Periksa lagi data di e-tiket Anda.', 'bad');
                return null;
            }
            return b;
        }

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var code = codeIn.value.trim().toUpperCase();
            var last = nameIn.value.trim().split(/\s+/).pop();
            var b = lookup(code, last);
            if (!b) return;
            booking = b;
            var st = checkinState(b);
            if (st.state === 'checked') { renderPasses(); return; }
            if (st.state === 'unavailable') {
                setAlert(b.status === 'cancelled' ? 'Booking ini sudah dibatalkan sehingga tidak bisa check-in.' : 'Booking ini belum lunas. Selesaikan pembayaran untuk membuka check-in.', 'warn');
                return;
            }
            if (st.state === 'early') {
                setAlert('Check-in ' + st.airline.name + ' dibuka ' + fmtDateTime(st.opensAt) + ' (' + st.airline.openHours + ' jam sebelum keberangkatan).', 'warn');
                return;
            }
            if (st.state === 'closed') {
                setAlert('Check-in online sudah ditutup. Lakukan check-in di konter bandara.', 'bad');
                return;
            }
            startSeatStep();
        });

        [codeIn, nameIn].forEach(function (inp) {
            inp.addEventListener('input', function () {
                if (inp === codeIn) inp.value = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
                inp.classList.remove('invalid');
                (inp === codeIn ? errCode : errName).textContent = '';
            });
        });

        paxEl.addEventListener('click', function (e) {
            var btn = e.target.closest('.bk-pax');
            if (!btn) return;
            active = Number(btn.dataset.i);
            renderPax(); renderMap();
        });

        mapEl.addEventListener('click', function (e) {
            var btn = e.target.closest('[data-seat]');
            if (!btn || btn.disabled) return;
            var id = btn.dataset.seat;
            var owner = picks.indexOf(id);
            if (owner === active) picks[active] = null;
            else {
                if (owner > -1) picks[owner] = null;
                picks[active] = id;
                var next = picks.indexOf(null);
                if (next > -1) active = next;
            }
            renderPax(); renderMap();
        });

        document.getElementById('ciBack').addEventListener('click', function () { goStep(1); });

        confirmBtn.addEventListener('click', function () {
            if (!picks.every(Boolean)) return;
            booking.passengers.forEach(function (p, i) { p.seat = picks[i]; p.checkedIn = true; });
            booking.checkedInAt = Date.now();
            update(booking);
            toast('Check-in berhasil.');
            renderPasses();
        });

        document.getElementById('ciPrint').addEventListener('click', function () { root.print(); });
        document.getElementById('ciAnother').addEventListener('click', function () {
            form.reset(); booking = null; setAlert(''); goStep(1);
        });

        var q = new URLSearchParams(root.location.search).get('code');
        if (q) { codeIn.value = q.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); nameIn.focus(); }
        goStep(1);
        window.scrollTo(0, 0);
    }

    /* ---------- API publik (dipakai bagian pemesanan teman) ---------- */
    var api = {
        STORAGE_KEY: STORAGE_KEY,
        AIRLINES: AIRLINES,
        load: load, save: save, find: find, add: add, update: update,
        genCode: genCode, sampleData: sampleData,
        groupOf: groupOf, checkinState: checkinState,
        occupiedSeats: occupiedSeats, lastName: lastName
    };
    root.SkyFlyBooking = api;
    if (typeof module !== 'undefined' && module.exports) module.exports = api;

    if (typeof document !== 'undefined') {
        document.addEventListener('DOMContentLoaded', function () {
            initUser();
            var page = document.body.getAttribute('data-page');
            if (page === 'booking') initBookingPage();
            if (page === 'checkin') initCheckinPage();
        });
    }
})(typeof window !== 'undefined' ? window : globalThis);
