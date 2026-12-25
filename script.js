// === FULL SCRIPT v4: menu, qty, readmore, modal, canvas, cursor, theme, status buka, form cepat, salin, share, PWA ===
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

    // 2. Mobile menu + backdrop + body lock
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

    // 4. Qty + opsi es + total + WA dinamis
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
                const action = btn.dataset.action;
                if (action === 'plus' && val < 99) val++;
                if (action === 'minus' && val > 1) val--;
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
                void more.offsetHeight;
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

    // 8. Canvas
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

    // 9. Custom cursor
    const cursorArrow = document.getElementById('cursorArrow');
    const cursorRing = document.getElementById('cursorRing');
    const cursorTrailContainer = document.getElementById('cursorTrailContainer');
    const isDesktopPointer = window.matchMedia('(pointer: fine) and (hover: hover)').matches;
    const prefersReducedMotionCursor = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isDesktopPointer && cursorArrow && cursorRing && cursorTrailContainer && !prefersReducedMotionCursor) {
        let mouseX = window.innerWidth/2, mouseY = window.innerHeight/2, ringX = mouseX, ringY = mouseY;
        document.addEventListener('mousemove', e => {
            mouseX = e.clientX; mouseY = e.clientY;
            cursorArrow.style.transform = `translate(${mouseX-2}px, ${mouseY-2}px)`;
            maybeSpawnTrailK(mouseX, mouseY);
        });
        function animateRing() {
            ringX += (mouseX - ringX) * 0.35; ringY += (mouseY - ringY) * 0.35;
            cursorRing.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
            requestAnimationFrame(animateRing);
        }
        animateRing();
        let lastTrailTime = 0;
        function createTrailKTemplate() {
            const w = document.createElement('div'); w.className = 'cursor-trail-k';
            w.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="28" height="28"><rect width="64" height="64" rx="14" fill="rgba(26,15,10,0.85)"/><path d="M18 14h10v14l14-14h12L36 32l18 18H42L28 36v14H18V14z" fill="#ffc237"/></svg>`;
            return w;
        }
        function maybeSpawnTrailK(x, y) {
            const now = performance.now();
            if (now - lastTrailTime < 40) return;
            lastTrailTime = now;
            const k = createTrailKTemplate(); k.style.left = x + 'px'; k.style.top = y + 'px';
            cursorTrailContainer.appendChild(k); setTimeout(() => k.remove(), 500);
        }
        const hoverLinks = document.querySelectorAll('a, button, .btn-utama, .btn-wa, .btn-ig, .nav-menu a, .sosmed a, .link-legal, .qty-btn, .btn-share, .btn-salin');
        const hoverCards = document.querySelectorAll('.card, .step-card, .testimoni-card, .donatur-card, .faq-item, .paket-card, .galeri-item');
        hoverLinks.forEach(el => {
            el.addEventListener('mouseenter', () => { cursorArrow.classList.add('hover-link'); cursorRing.classList.add('hover-link'); });
            el.addEventListener('mouseleave', () => { cursorArrow.classList.remove('hover-link'); cursorRing.classList.remove('hover-link'); });
        });
        hoverCards.forEach(el => {
            el.addEventListener('mouseenter', () => cursorRing.classList.add('hover-card'));
            el.addEventListener('mouseleave', () => cursorRing.classList.remove('hover-card'));
        });
        document.addEventListener('mousedown', e => {
            cursorArrow.classList.add('clicking'); cursorRing.classList.add('clicking');
            spawnCoffeeParticles(e.clientX, e.clientY);
        });
        document.addEventListener('mouseup', () => { cursorArrow.classList.remove('clicking'); cursorRing.classList.remove('clicking'); });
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
        document.addEventListener('mouseleave', () => { cursorArrow.style.opacity = '0'; cursorRing.style.opacity = '0'; });
        document.addEventListener('mouseenter', () => { cursorArrow.style.opacity = '1'; cursorRing.style.opacity = '1'; });
    } else {
        [cursorArrow, cursorRing, cursorTrailContainer].forEach(el => { if (el) el.style.display = 'none'; });
    }

    // 10. THEME TOGGLE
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

    // 11. STATUS BUKA REAL-TIME (Senin–Sabtu 08.00–20.00 WIB)
    const statusBuka = document.getElementById('statusBuka');
    function updateStatusBuka() {
        if (!statusBuka) return;
        const now = new Date();
        // Convert to WIB (UTC+7) roughly
        const wib = new Date(now.getTime() + (now.getTimezoneOffset() * 60000) + (7 * 3600000));
        const day = wib.getDay(); // 0=Sun, 6=Sat
        const hour = wib.getHours();
        const isOpen = day >= 1 && day <= 6 && hour >= 8 && hour < 20;
        statusBuka.textContent = isOpen ? '🟢 Buka' : '🔴 Tutup';
        statusBuka.classList.toggle('tutup', !isOpen);
    }
    updateStatusBuka();
    setInterval(updateStatusBuka, 60000);

    // 12. FORM PESAN CEPAT → WhatsApp
    const formCepat = document.getElementById('formCepat');
    if (formCepat) {
        formCepat.addEventListener('submit', e => {
            e.preventDefault();
            const nama = document.getElementById('nama').value.trim();
            const produk = document.getElementById('produkPilih').value;
            const jumlah = document.getElementById('jumlahForm').value;
            const alamat = document.getElementById('alamat').value.trim();
            let pesan = `Halo Kalara Shop, saya ${nama} mau pesan ${produk} ${jumlah} botol.`;
            if (alamat) pesan += ` COD ke: ${alamat}.`;
            pesan += ` Total: Rp ${(parseInt(jumlah, 10) * 10000).toLocaleString('id-ID')}`;
            window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(pesan)}`, '_blank', 'noopener,noreferrer');
        });
    }

    // 13. SALIN NOMOR WA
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

    // 14. SHARE BUTTON
    document.querySelectorAll('.btn-share').forEach(btn => {
        btn.addEventListener('click', async () => {
            const produk = btn.dataset.share;
            const shareData = {
                title: `Kalara Shop - ${produk}`,
                text: `Coba ${produk} dari Kalara Shop! Segar dan Halal.`,
                url: window.location.href
            };
            if (navigator.share) {
                try { await navigator.share(shareData); } catch {}
            } else {
                try {
                    await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
                    btn.textContent = '✅ Link Tersalin';
                    setTimeout(() => btn.textContent = '🔗 Bagikan', 2000);
                } catch {
                    btn.textContent = '❌ Gagal';
                    setTimeout(() => btn.textContent = '🔗 Bagikan', 2000);
                }
            }
        });
    });

    // 15. SERVICE WORKER (PWA)
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('sw.js').catch(() => {});
        });
    }

    console.log("Kalara Shop v4 Loaded - Full Features Active!");
});