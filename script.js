document.addEventListener('DOMContentLoaded', () => {

    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navBackdrop = document.getElementById('navBackdrop');
    const WA_NUMBER = '6281361654659';

    // 1. Smooth scroll
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                setMenuState(false);
            }
        });
    });

    // 2. Mobile menu
    function setMenuState(open) {
        if (!navMenu || !navToggle) return;
        navMenu.classList.toggle('open', open);
        navToggle.setAttribute('aria-expanded', String(open));
        navToggle.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
        if (navBackdrop) navBackdrop.classList.toggle('show', open);
        document.body.style.overflow = open ? 'hidden' : '';
    }
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => setMenuState(!navMenu.classList.contains('open')));
    }
    if (navBackdrop) navBackdrop.addEventListener('click', () => setMenuState(false));
    document.querySelectorAll('.nav-menu a').forEach(link => link.addEventListener('click', () => setMenuState(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenuState(false); });

    // 3. Reveal
    const revealElements = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });
        revealElements.forEach(el => observer.observe(el));
    } else {
        revealElements.forEach(el => el.classList.add('active'));
    }

    // 4. Qty + opsi es + total + WA
    document.querySelectorAll('.card[data-produk]').forEach(card => {
        const btnWa = card.querySelector('.btn-wa[data-wa]');
        const qtyInput = card.querySelector('.qty-input');
        const totalEl = card.querySelector('.total-harga');
        const hargaSatuan = parseInt(card.dataset.harga, 10) || 10000;
        const radioEs = card.querySelectorAll('input[type="radio"]');

        card.querySelectorAll('.qty-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                if (!qtyInput) return;
                let val = parseInt(qtyInput.value, 10) || 1;
                if (btn.dataset.action === 'plus' && val < 99) val++;
                if (btn.dataset.action === 'minus' && val > 1) val--;
                qtyInput.value = val;
                updateAll();
            });
        });
        if (qtyInput) {
            qtyInput.addEventListener('input', () => {
                let val = parseInt(qtyInput.value, 10);
                if (isNaN(val) || val < 1) val = 1;
                if (val > 99) val = 99;
                qtyInput.value = val;
                updateAll();
            });
        }
        radioEs.forEach(r => r.addEventListener('change', updateAll));

        function getOpsiEs() {
            const checked = card.querySelector('input[type="radio"]:checked');
            return checked ? checked.value : 'Dengan Es';
        }
        function formatRupiah(angka) {
            return 'Rp ' + angka.toLocaleString('id-ID');
        }
        function updateAll() {
            const qty = qtyInput ? parseInt(qtyInput.value, 10) || 1 : 1;
            const total = qty * hargaSatuan;
            if (totalEl) totalEl.textContent = 'Total: ' + formatRupiah(total);
            if (!btnWa) return;
            const produk = btnWa.dataset.wa;
            const es = getOpsiEs();
            const pesan = `Halo Kalara Shop, saya mau pesan ${produk} ${qty} botol (${es}). Total: ${formatRupiah(total)}`;
            btnWa.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(pesan)}`;
            btnWa.target = '_blank';
            btnWa.rel = 'noopener noreferrer';
        }
        updateAll();
    });

    // 5. Read more
    document.querySelectorAll('.btn-readmore').forEach(btn => {
        btn.addEventListener('click', () => {
            const wrap = btn.closest('.deskripsi-wrap');
            const more = wrap.querySelector('.deskripsi-more');
            if (!more) return;
            const isHidden = more.hasAttribute('hidden');
            if (isHidden) {
                more.removeAttribute('hidden');
                btn.textContent = 'Tutup';
                btn.setAttribute('aria-expanded', 'true');
            } else {
                more.setAttribute('hidden', '');
                btn.textContent = 'Baca selengkapnya';
                btn.setAttribute('aria-expanded', 'false');
            }
        });
    });

    // 6. Tahun
    const tahunEl = document.getElementById('tahun');
    if (tahunEl) tahunEl.textContent = new Date().getFullYear();

    // 7. Modal legal
    const modalOverlay = document.getElementById('modalOverlay');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    const modalClose = document.getElementById('modalClose');

    const modalContent = {
        privasi: {
            title: 'Kebijakan Privasi',
            body: `<p>Kalara Shop menghormati privasi Anda. Data yang Anda kirimkan melalui WhatsApp hanya digunakan untuk memproses pesanan dan tidak dibagikan kepada pihak ketiga.</p>
                   <p>Kami tidak menyimpan data pembayaran secara online. Transaksi dilakukan langsung via WhatsApp/COD.</p>
                   <p>Data yang kami kumpulkan: nama, nomor WhatsApp, dan alamat pengiriman (jika COD). Data ini hanya untuk keperluan pengiriman produk.</p>`
        },
        syarat: {
            title: 'Syarat & Ketentuan',
            body: `<p>1. Produk dibuat fresh setiap hari dan tahan 3 hari di kulkas.</p>
                   <p>2. Pembayaran dilakukan sebelum pengiriman atau COD untuk area Medan.</p>
                   <p>3. Komplain produk dapat disampaikan maksimal 1x24 jam setelah diterima.</p>
                   <p>4. Harga dapat berubah sewaktu-waktu tanpa pemberitahuan.</p>
                   <p>5. Pengembalian dana hanya berlaku jika produk rusak/basi saat diterima.</p>
                   <p>6. Dengan memesan, Anda dianggap telah membaca dan menyetujui syarat ini.</p>`
        }
    };
    function openModal(key) {
        if (!modalOverlay || !modalContent[key]) return;
        modalTitle.textContent = modalContent[key].title;
        modalBody.innerHTML = modalContent[key].body;
        modalOverlay.removeAttribute('hidden');
        modalClose.focus();
    }
    function closeModal() { if (modalOverlay) modalOverlay.setAttribute('hidden', ''); }
    document.querySelectorAll('.link-legal').forEach(btn => btn.addEventListener('click', () => openModal(btn.dataset.modal)));
    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modalOverlay) {
        modalOverlay.addEventListener('click', e => { if (e.target === modalOverlay) closeModal(); });
        modalOverlay.addEventListener('keydown', e => {
            if (e.key !== 'Tab') return;
            const focusable = modalOverlay.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
            if (!focusable.length) return;
            const first = focusable[0], last = focusable[focusable.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        });
    }
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

    // 8. Canvas partikel
    const canvas = document.getElementById('coffeeCanvas');
    if (canvas && canvas.getContext) {
        const ctx = canvas.getContext('2d');
        let particles = [], width = 0, height = 0, rafId = null;
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        function resizeCanvas() { width = window.innerWidth; height = window.innerHeight; canvas.width = width; canvas.height = height; initParticles(); }
        function initParticles() {
            const count = Math.min(60, Math.floor((width * height) / 18000));
            particles = [];
            for (let i = 0; i < count; i++) {
                particles.push({ x: Math.random()*width, y: Math.random()*height, r: Math.random()*4+1.5, speedY: -(Math.random()*0.4+0.15), speedX: (Math.random()-0.5)*0.3, opacity: Math.random()*0.5+0.2, hue: Math.random()*20+20, wobble: Math.random()*Math.PI*2 });
            }
        }
        function drawParticle(p) {
            ctx.save(); ctx.globalAlpha = p.opacity;
            const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r*2);
            grad.addColorStop(0, `hsl(${p.hue}, 55%, 45%)`);
            grad.addColorStop(1, `hsl(${p.hue}, 55%, 25%)`);
            ctx.fillStyle = grad;
            ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r*0.75, p.wobble, 0, Math.PI*2); ctx.fill();
            ctx.strokeStyle = `rgba(15,8,5,0.6)`; ctx.lineWidth = Math.max(0.5, p.r*0.18);
            ctx.beginPath(); ctx.moveTo(p.x-p.r*0.6, p.y); ctx.quadraticCurveTo(p.x, p.y+p.r*0.3, p.x+p.r*0.6, p.y); ctx.stroke();
            ctx.restore();
        }
        function animate() {
            if (prefersReducedMotion) return;
            ctx.clearRect(0, 0, width, height);
            particles.forEach(p => {
                p.y += p.speedY; p.x += p.speedX + Math.sin(p.wobble)*0.2; p.wobble += 0.01;
                if (p.y < -10) { p.y = height + 10; p.x = Math.random()*width; }
                if (p.x < -10) p.x = width + 10; if (p.x > width + 10) p.x = -10;
                drawParticle(p);
            });
            rafId = requestAnimationFrame(animate);
        }
        function startAnimation() { if (!rafId && !prefersReducedMotion) animate(); }
        function stopAnimation() { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } }
        document.addEventListener('visibilitychange', () => { if (document.hidden) stopAnimation(); else startAnimation(); });
        window.addEventListener('resize', resizeCanvas);
        resizeCanvas(); startAnimation();
    }

    // 9. Kursor kuning — HANYA KUNING, TANPA KURSOR PUTIH, TANPA DELAY
    const cursorArrow = document.getElementById('cursorArrow');
    const cursorTrailContainer = document.getElementById('cursorTrailContainer');
    const isDesktopPointer = window.matchMedia('(pointer: fine) and (hover: hover)').matches;
    const prefersReducedMotionCursor = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isDesktopPointer && cursorArrow && !prefersReducedMotionCursor) {
        // Sembunyikan kursor putih native di semua elemen
        document.documentElement.style.cursor = 'none';
        document.body.style.cursor = 'none';
        const style = document.createElement('style');
        style.textContent = 'html, body, * { cursor: none !important; }';
        document.head.appendChild(style);

        // Matikan efek delay
        cursorArrow.style.transition = 'none';
        cursorArrow.style.animation = 'none';
        cursorArrow.style.willChange = 'auto';
        cursorArrow.style.pointerEvents = 'none';
        cursorArrow.style.position = 'fixed';
        cursorArrow.style.left = '0';
        cursorArrow.style.top = '0';
        cursorArrow.style.margin = '0';

        if (cursorTrailContainer) cursorTrailContainer.style.display = 'none';

        document.addEventListener('mousemove', e => {
            cursorArrow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
        }, { passive: true });

        const hoverLinks = document.querySelectorAll('a, button, .btn-utama, .btn-wa, .btn-ig, .nav-menu a, .sosmed a, .link-legal, .qty-btn, .btn-share, .btn-salin');
        hoverLinks.forEach(el => {
            el.addEventListener('mouseenter', () => cursorArrow.classList.add('hover-link'));
            el.addEventListener('mouseleave', () => cursorArrow.classList.remove('hover-link'));
        });

        document.addEventListener('mousedown', e => {
            cursorArrow.classList.add('clicking');
            spawnCoffeeParticles(e.clientX, e.clientY);
        });
        document.addEventListener('mouseup', () => cursorArrow.classList.remove('clicking'));

        function spawnCoffeeParticles(x, y) {
            const count = 6;
            for (let i = 0; i < count; i++) {
                const p = document.createElement('div'); p.className = 'cursor-particle';
                const angle = (Math.PI*2*i)/count + Math.random()*0.5;
                const dist = 40 + Math.random()*30;
                p.style.left = x + 'px'; p.style.top = y + 'px';
                p.style.setProperty('--dx', `${Math.cos(angle)*dist}px`);
                p.style.setProperty('--dy', `${Math.sin(angle)*dist}px`);
                p.style.width = `${5+Math.random()*5}px`; p.style.height = `${5+Math.random()*5}px`;
                document.body.appendChild(p); setTimeout(() => p.remove(), 650);
            }
        }
        document.addEventListener('mouseleave', () => { cursorArrow.style.opacity = '0'; });
        document.addEventListener('mouseenter', () => { cursorArrow.style.opacity = '1'; });
    } else {
        document.documentElement.classList.remove('kalara-custom-cursor');
        if (cursorArrow) cursorArrow.style.display = 'none';
    }

    // 10. Theme toggle
    const themeToggle = document.getElementById('themeToggle');
    const savedTheme = localStorage.getItem('kalara-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    if (themeToggle) {
        themeToggle.textContent = savedTheme === 'dark' ? '🌙' : '☀️';
        themeToggle.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme');
            const next = current === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            localStorage.setItem('kalara-theme', next);
            themeToggle.textContent = next === 'dark' ? '🌙' : '☀️';
        });
    }

    // 11. Status buka
    const statusBuka = document.getElementById('statusBuka');
    function updateStatusBuka() {
        if (!statusBuka) return;
        const now = new Date();
        const wib = new Date(now.getTime() + (now.getTimezoneOffset() * 60000) + (7 * 3600000));
        const day = wib.getDay();
        const hour = wib.getHours();
        const isOpen = day >= 1 && day <= 6 && hour >= 8 && hour < 20;
        statusBuka.textContent = isOpen ? '🟢 Buka' : '🔴 Tutup';
        statusBuka.classList.toggle('tutup', !isOpen);
    }
    updateStatusBuka();
    setInterval(updateStatusBuka, 60000);

    // 12. Form pesan cepat + es
    const formCepat = document.getElementById('formCepat');
    if (formCepat) {
        formCepat.addEventListener('submit', e => {
            e.preventDefault();
            const nama = document.getElementById('nama').value.trim();
            const produk = document.getElementById('produkPilih').value;
            const es = document.getElementById('esForm').value;
            let jumlah = parseInt(document.getElementById('jumlahForm').value, 10);
            if (isNaN(jumlah) || jumlah < 1) jumlah = 1;
            if (jumlah > 99) jumlah = 99;
            const alamat = document.getElementById('alamat').value.trim();
            let pesan = `Halo Kalara Shop, saya ${nama} mau pesan ${produk} ${jumlah} botol (${es}).`;
            if (alamat) pesan += ` COD ke: ${alamat}.`;
            pesan += ` Total: Rp ${(jumlah * 10000).toLocaleString('id-ID')}`;
            window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(pesan)}`, '_blank', 'noopener,noreferrer');
        });
    }

    // 13. Salin WA
    const btnSalin = document.getElementById('btnSalin');
    if (btnSalin) {
        btnSalin.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText('081361654659');
                btnSalin.textContent = '✅ Tersalin!';
                setTimeout(() => btnSalin.textContent = '📋 Salin Nomor WA', 2000);
            } catch {
                btnSalin.textContent = '❌ Gagal salin';
                setTimeout(() => btnSalin.textContent = '📋 Salin Nomor WA', 2000);
            }
        });
    }

    // 14. Share
    document.querySelectorAll('.btn-share').forEach(btn => {
        btn.addEventListener('click', async () => {
            const produk = btn.dataset.share;
            const shareData = {
                title: `Kalara Shop - ${produk}`,
                text: `Cek ${produk} dari Kalara Shop!`,
                url: window.location.href
            };
            try {
                if (navigator.share) await navigator.share(shareData);
                else {
                    await navigator.clipboard.writeText(window.location.href);
                    btn.textContent = '✅ Link Tersalin!';
                    setTimeout(() => btn.textContent = '🔗 Bagikan', 2000);
                }
            } catch {
                btn.textContent = '❌ Gagal bagikan';
                setTimeout(() => btn.textContent = '🔗 Bagikan', 2000);
            }
        });
    });

});