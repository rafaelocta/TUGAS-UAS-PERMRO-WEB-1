/* ============================================================
   CAREERCONNECT — MAIN SCRIPT
   - Menu Toggle Responsive
   - Validasi Form Lamaran Kerja
   - Validasi Form Login / Daftar
   - Manajemen Data Lamaran (localStorage)
   - Tab Login/Daftar
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {

    // ── MENU TOGGLE (Hamburger) ──────────────────────────────
    const menuToggle = document.querySelector('.menu-toggle');
    const nav = document.querySelector('nav');

    if (menuToggle && nav) {
        menuToggle.addEventListener('click', function () {
            nav.classList.toggle('open');
            menuToggle.setAttribute('aria-expanded', nav.classList.contains('open'));
        });

        // Tutup menu saat link diklik
        nav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => nav.classList.remove('open'));
        });
    }

    // ── TAB LOGIN / DAFTAR ───────────────────────────────────
    const tabs = document.querySelectorAll('.login-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', function () {
            tabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');

            // Ubah label form berdasarkan tab aktif
            const submitBtn = document.getElementById('btn-login-submit');
            const formTitle = document.getElementById('login-form-title');
            if (this.dataset.tab === 'daftar') {
                if (submitBtn)   submitBtn.textContent = 'Daftar Sekarang';
                if (formTitle)   formTitle.textContent = 'Buat Akun Baru';
            } else {
                if (submitBtn)   submitBtn.textContent = 'Masuk';
                if (formTitle)   formTitle.textContent = 'Masuk ke Akun';
            }
        });
    });

    // ── VALIDASI FORM LAMARAN KERJA ──────────────────────────
    const formLamaran = document.getElementById('form-lamaran');

    if (formLamaran) {
        formLamaran.addEventListener('submit', function (e) {
            e.preventDefault();

            // Referensi input
            const posisi      = document.getElementById('posisi');
            const perusahaan  = document.getElementById('perusahaan');
            const lokasi      = document.getElementById('lokasi');
            const tanggal     = document.getElementById('tanggal');
            const status      = document.getElementById('status');
            const catatan     = document.getElementById('catatan');

            // Reset error
            [posisi, perusahaan, lokasi, tanggal, status].forEach(clearError);

            let valid = true;

            // Validasi posisi
            if (!posisi.value.trim()) {
                showError(posisi, 'Nama posisi tidak boleh kosong.');
                valid = false;
            } else if (posisi.value.trim().length < 3) {
                showError(posisi, 'Nama posisi minimal 3 karakter.');
                valid = false;
            }

            // Validasi perusahaan
            if (!perusahaan.value.trim()) {
                showError(perusahaan, 'Nama perusahaan tidak boleh kosong.');
                valid = false;
            }

            // Validasi lokasi
            if (!lokasi.value.trim()) {
                showError(lokasi, 'Lokasi kerja tidak boleh kosong.');
                valid = false;
            }

            // Validasi tanggal
            if (!tanggal.value) {
                showError(tanggal, 'Tanggal lamaran wajib diisi.');
                valid = false;
            }

            // Validasi status
            if (!status.value) {
                showError(status, 'Silakan pilih status lamaran.');
                valid = false;
            }

            const successMsg = document.getElementById('form-success');

            if (valid) {
                const data = {
                    id:          Date.now(),
                    posisi:      posisi.value.trim(),
                    perusahaan:  perusahaan.value.trim(),
                    lokasi:      lokasi.value.trim(),
                    tanggal:     tanggal.value,
                    status:      status.value,
                    catatan:     catatan ? catatan.value.trim() : ''
                };

                simpanLamaran(data);
                renderTabel();

                successMsg.style.display = 'block';
                successMsg.textContent   = `✔ Lamaran ke ${data.perusahaan} berhasil dicatat!`;
                formLamaran.reset();

                setTimeout(() => { successMsg.style.display = 'none'; }, 4000);

                // Scroll ke tabel
                const tabelSection = document.getElementById('section-daftar');
                if (tabelSection) {
                    tabelSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            } else {
                successMsg.style.display = 'none';
            }
        });
    }

    // Render tabel saat halaman lamaran dibuka
    if (document.getElementById('tbody-lamaran')) {
        renderTabel();
    }

    // ── VALIDASI FORM LOGIN ──────────────────────────────────
    const formLogin = document.getElementById('form-login');

    if (formLogin) {
        formLogin.addEventListener('submit', function (e) {
            e.preventDefault();

            const email    = document.getElementById('email');
            const password = document.getElementById('password');

            clearError(email);
            clearError(password);

            let valid = true;
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!email.value.trim()) {
                showError(email, 'Email tidak boleh kosong.');
                valid = false;
            } else if (!emailRegex.test(email.value.trim())) {
                showError(email, 'Format email tidak valid.');
                valid = false;
            }

            if (!password.value) {
                showError(password, 'Password tidak boleh kosong.');
                valid = false;
            } else if (password.value.length < 8) {
                showError(password, 'Password minimal 8 karakter.');
                valid = false;
            }

            const activeTab   = document.querySelector('.login-tab.active');
            const successMsg  = document.getElementById('login-success');

            if (valid) {
                const isDaftar = activeTab && activeTab.dataset.tab === 'daftar';
                successMsg.style.display = 'block';
                successMsg.textContent   = isDaftar
                    ? '🎉 Akun berhasil dibuat! Mengarahkan...'
                    : '✔ Login berhasil! Mengarahkan ke beranda...';

                setTimeout(() => { window.location.href = 'index.html'; }, 1400);
            } else {
                if (successMsg) successMsg.style.display = 'none';
            }
        });
    }

    // ── TOMBOL HAPUS SEMUA DATA (opsional di halaman lamaran) ─
    const btnHapus = document.getElementById('btn-hapus-semua');
    if (btnHapus) {
        btnHapus.addEventListener('click', function () {
            if (confirm('Hapus seluruh data riwayat lamaran? Tindakan ini tidak dapat dibatalkan.')) {
                localStorage.removeItem('lamaranList');
                renderTabel();
            }
        });
    }

});

/* ============================================================
   FUNGSI VALIDASI HELPERS
   ============================================================ */
function showError(input, message) {
    input.classList.add('input-error');
    const errEl = document.getElementById(input.id + '-err');
    if (errEl) errEl.textContent = message;
}

function clearError(input) {
    input.classList.remove('input-error');
    const errEl = document.getElementById(input.id + '-err');
    if (errEl) errEl.textContent = '';
}

/* ============================================================
   MANAJEMEN DATA LAMARAN (localStorage)
   ============================================================ */
function simpanLamaran(data) {
    const list = getLamaranList();
    list.unshift(data); // Terbaru di atas
    localStorage.setItem('lamaranList', JSON.stringify(list));
}

function getLamaranList() {
    return JSON.parse(localStorage.getItem('lamaranList')) || [];
}

function renderTabel() {
    const tbody = document.getElementById('tbody-lamaran');
    if (!tbody) return;

    const list = getLamaranList();
    const counter = document.getElementById('lamaran-count');
    if (counter) counter.textContent = list.length;

    if (list.length === 0) {
        tbody.innerHTML = `
            <tr class="empty-row">
                <td colspan="6">Belum ada lamaran yang dicatat. Isi form di atas untuk mulai mencatat!</td>
            </tr>`;
        return;
    }

    tbody.innerHTML = list.map((item, idx) => `
        <tr>
            <td style="font-weight:700;">${escHTML(item.posisi)}</td>
            <td>${escHTML(item.perusahaan)}</td>
            <td style="color:#666;">${escHTML(item.lokasi)}</td>
            <td style="color:#555;">${formatTgl(item.tanggal)}</td>
            <td>${badgeStatus(item.status)}</td>
            <td>
                <button class="btn btn-sm btn-dark btn-hapus" data-idx="${idx}"
                    title="Hapus lamaran ini" style="padding:5px 10px;">
                    🗑
                </button>
            </td>
        </tr>
    `).join('');

    // Event hapus per baris
    tbody.querySelectorAll('.btn-hapus').forEach(btn => {
        btn.addEventListener('click', function () {
            const idx  = parseInt(this.dataset.idx);
            const list = getLamaranList();
            list.splice(idx, 1);
            localStorage.setItem('lamaranList', JSON.stringify(list));
            renderTabel();
        });
    });
}

function badgeStatus(status) {
    const map = {
        'Menunggu': 'badge-menunggu',
        'Proses':   'badge-proses',
        'Diterima': 'badge-diterima',
        'Ditolak':  'badge-ditolak'
    };
    const cls = map[status] || 'badge-menunggu';
    return `<span class="badge ${cls}">${status}</span>`;
}

function formatTgl(str) {
    if (!str) return '-';
    const d = new Date(str);
    return d.toLocaleDateString('id-ID', { day:'2-digit', month:'short', year:'numeric' });
}

function escHTML(str) {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
