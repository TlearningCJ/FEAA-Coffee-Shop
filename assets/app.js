/* FEAA Coffee: interaksi website. Semua transaksi adalah simulasi dan disimpan di localStorage. */
(() => {
  const F = window.FEAA, EN = document.documentElement.lang === 'en', t = (i, e) => (EN ? e : i);
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const LOC = EN ? 'en-US' : 'id-ID';
  const rp = n => (n < 0 ? '−' : '') + 'Rp' + Math.abs(Math.round(n)).toLocaleString(LOC);
  const A = EN ? '../assets/' : 'assets/';
  const produk = id => F.PRODUK.find(p => p[0] === id);
  const simpan = (k, v) => { try { localStorage.setItem('feaa-' + k, JSON.stringify(v)); } catch (e) {} };
  const ambil = (k, d) => { try { const v = JSON.parse(localStorage.getItem('feaa-' + k)); return v ?? d; } catch (e) { return d; } };
  const jam = w => new Date(w).toLocaleString(LOC, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const ikon = n => ({ check: '<path d="m4.5 12.5 4.5 4.5 10.5-10.5"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', star: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9l-5.4 2.9 1.1-6.1-4.5-4.3 6.1-.8z"/>', cup: '<path d="M4 8h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z"/><path d="M17 9h1.5a2.5 2.5 0 0 1 0 5H17"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>', bag: '<path d="M5 8h14l-1 12.5H6Z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>' }[n]);
  const svg = (n, k = '') => `<svg class="ik ${k}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ikon(n)}</svg>`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* Notifikasi */
  const toast = (pesan, jenis = 'ok') => {
    const box = $('.toasts'); if (!box) return;
    const el = document.createElement('div');
    el.className = 'toast ' + jenis; el.setAttribute('role', jenis === 'gagal' ? 'alert' : 'status');
    el.innerHTML = svg(jenis === 'gagal' ? 'info' : 'check') + `<span>${pesan}</span>`;
    box.append(el);
    setTimeout(() => { el.classList.add('keluar'); setTimeout(() => el.remove(), 400); }, 3800);
  };

  /* Mode terang dan gelap */
  $('.tema')?.addEventListener('click', () => {
    const baru = document.documentElement.dataset.tema === 'gelap' ? 'terang' : 'gelap';
    document.documentElement.dataset.tema = baru; simpan('tema-x', 1);
    try { localStorage.setItem('feaa-tema', baru); } catch (e) {}
    toast(baru === 'gelap' ? t('Mode gelap aktif', 'Dark mode on') : t('Mode terang aktif', 'Light mode on'));
  });

  /* Menu Perusahaan */
  const tb = $('.turun > button'), mega = $('#mega');
  const tutupMega = () => { if (!mega) return; mega.hidden = true; tb.setAttribute('aria-expanded', 'false'); };
  tb?.addEventListener('click', e => { e.stopPropagation(); const buka = mega.hidden; mega.hidden = !buka; tb.setAttribute('aria-expanded', String(buka)); });
  document.addEventListener('click', e => { if (mega && !mega.hidden && !mega.contains(e.target)) tutupMega(); });

  /* Menu seluler */
  const mb = $('.menu-btn'), laci = $('#laci');
  const setLaci = buka => { laci.hidden = !buka; mb.setAttribute('aria-expanded', String(buka)); mb.setAttribute('aria-label', buka ? t('Tutup menu', 'Close menu') : t('Buka menu', 'Open menu')); mb.innerHTML = buka ? svg('x') : '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'; document.body.style.overflow = buka ? 'hidden' : ''; };
  mb?.addEventListener('click', () => setLaci(laci.hidden));
  $$('#laci a').forEach(a => a.addEventListener('click', () => setLaci(false)));
  addEventListener('resize', () => { if (innerWidth > 1100 && laci && !laci.hidden) setLaci(false); });

  /* Tombol kembali ke atas */
  /* Cami, maskot pemandu */
  const cami = $('[data-cami]');
  if (cami) {
    const panel = $('.cami-panel', cami), buka = $('[data-cami-buka]', cami), sapa = $('[data-cami-sapa]', cami);
    const atur = on => { panel.hidden = !on; buka.setAttribute('aria-expanded', String(on)); cami.classList.toggle('buka', on); if (on) { sapa.hidden = true; try { localStorage.setItem('feaa-cami', '1'); } catch (e) {} } };
    buka.addEventListener('click', () => atur(panel.hidden));
    $('[data-cami-tutup]', cami).addEventListener('click', () => { atur(false); buka.focus(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { atur(false); buka.focus(); } });
    document.addEventListener('click', e => { if (!panel.hidden && !cami.contains(e.target)) atur(false); });
    $$('.cami-jalan a', cami).forEach(l => l.addEventListener('click', () => atur(false)));
    const heroCami = $('.hero-maskot');
    if (heroCami && 'IntersectionObserver' in window) new IntersectionObserver(([e]) => { const lihat = e.isIntersecting; cami.classList.toggle('sembunyi', lihat && panel.hidden); if (lihat) sapa.hidden = true; }).observe(heroCami);
    let sudah = false; try { sudah = localStorage.getItem('feaa-cami') === '1'; } catch (e) {}
    if (!sudah) { setTimeout(() => { if (panel.hidden) sapa.hidden = false; }, 1800); setTimeout(() => { sapa.hidden = true; }, 9000); }
  }
  /* Cami di Beranda menoleh dan condong mengikuti kursor */
  const camiHero = $('.hero-maskot');
  if (camiHero && matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let tx = 0, ty = 0, x = 0, y = 0, jalan = false;
    const gelembung = $('.cami-gelembung');
    const gerak = () => {
      x += (tx - x) * 0.12; y += (ty - y) * 0.12;
      camiHero.style.transform = `perspective(700px) translate(${(x * 26).toFixed(2)}px, ${(y * 12).toFixed(2)}px) rotate(${(x * 10).toFixed(2)}deg) rotateY(${(x * 20).toFixed(2)}deg) rotateX(${(-y * 10).toFixed(2)}deg)`;
      if (gelembung) {
        /* Gelembung ikut kepala Cami: geser + efek miring dari poros di kaki */
        const sudut = x * 10 * Math.PI / 180, tinggi = camiHero.offsetHeight * 0.72;
        const gx = x * 26 + Math.sin(sudut) * tinggi, gy = y * 12 + (1 - Math.cos(sudut)) * tinggi + y * 6;
        gelembung.style.transform = `translate(${gx.toFixed(2)}px, ${gy.toFixed(2)}px) rotate(${(x * 3).toFixed(2)}deg)`;
      }
      if (Math.abs(tx - x) > 0.001 || Math.abs(ty - y) > 0.001) requestAnimationFrame(gerak); else jalan = false;
    };
    const minta = () => { if (!jalan) { jalan = true; requestAnimationFrame(gerak); } };
    document.addEventListener('pointermove', e => {
      const r = camiHero.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const cx = r.left + r.width / 2, cy = r.top + r.height * 0.3;
      tx = Math.max(-1, Math.min(1, (e.clientX - cx) / (innerWidth / 2.6)));
      ty = Math.max(-1, Math.min(1, (e.clientY - cy) / (innerHeight / 2.4)));
      minta();
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => { tx = 0; ty = 0; minta(); });
  }
  /* Cami: goyang pelan di layar sentuh, melompat dan ganti pesan saat diketuk atau diklik */
  if (camiHero) {
    const gb = $('.cami-gelembung'), diam = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sentuh = !matchMedia('(hover: hover) and (pointer: fine)').matches;
    const PESAN = [
      [t('Hai, aku Cami!', 'Hi, I\'m Cami!'), t('Camar penjaga kedai FEAA. Aku temani kamu keliling website ini.', 'FEAA\'s seagull host. I\'ll show you around this website.')],
      [t('Lagi dikejar deadline?', 'Chasing a deadline?'), t('Blue Wave Latte siap menemani sampai tugasmu beres.', 'A Blue Wave Latte will keep you going until it\'s done.')],
      [t('Malas antre?', 'Hate queuing?'), t('Pesan dari ponsel, lalu ambil di rak tanpa menunggu.', 'Order from your phone and pick it up from the shelf.')],
      [t('Mau jajan hemat?', 'Want to save a little?'), t('Setiap Rp10.000 dapat satu poin FEAA Rewards.', 'Every Rp10,000 earns one FEAA Rewards point.')],
      [t('Bingung mulai dari mana?', 'Not sure where to start?'), t('Ketuk tombol aku di pojok kiri bawah, nanti aku antar.', 'Tap my button in the bottom-left corner and I\'ll take you there.')],
    ];
    let i = 0;
    const ulang = (el, k) => { el.classList.remove(k); void el.offsetWidth; el.classList.add(k); };
    [[camiHero, 'lompat'], [gb, 'ganti']].forEach(([el, k]) => el && el.addEventListener('animationend', e => { if (e.animationName !== 'cami-ayun' && e.animationName !== 'cami-melayang') el.classList.remove(k); }));
    if (sentuh && !diam) camiHero.closest('.hero-cami').classList.add('cami-idle');
    if (sentuh && gb) $('span', gb).textContent += ' ' + t('Ketuk aku!', 'Tap me!');
    const sapa = () => {
      i = (i + 1) % PESAN.length;
      if (gb) { $('b', gb).textContent = PESAN[i][0]; $('span', gb).textContent = PESAN[i][1]; if (!diam) ulang(gb, 'ganti'); }
      if (!diam) ulang(camiHero, 'lompat');
    };
    camiHero.addEventListener('click', sapa);
    camiHero.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sapa(); } });
  }
  const ke = $('.ke-atas');
  const cekGulir = () => { if (ke) ke.hidden = scrollY < 600; };
  addEventListener('scroll', cekGulir, { passive: true }); cekGulir();
  ke?.addEventListener('click', () => scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));

  /* Muncul saat digulir */
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('ok'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.sek .kepala, .sek .w > .kartu-grid > *, .bento > *, .layanan-grid > *, .produk-grid > *, .testi > *, .mitra > *, .tujuan > *, .strat > *, .indeks > *, .alur > *, .latar > *, .unggul > *, .faktor > *, .swot > *, .kuadran > *, .prinsip > *, .dasbor > *, .hadiah > *, .bayar > *').forEach((el, i) => {
      if (el.getBoundingClientRect().top < innerHeight) return;
      el.classList.add('muncul'); el.style.transitionDelay = (i % 4) * 60 + 'ms'; io.observe(el);
    });
  }

  /* ---------- Keranjang ---------- */
  let krj = ambil('keranjang', {});
  const isiKrj = () => Object.entries(krj).filter(([id, q]) => q > 0 && produk(id));
  const subtotal = () => isiKrj().reduce((a, [id, q]) => a + produk(id)[2] * q, 0);
  const baris = ([id, q]) => { const p = produk(id); return `<li><img src="${A}foto/${p[3]}.webp" alt="" width="52" height="52"><div><b>${p[4]}</b><span>${rp(p[2])} × ${q}</span></div><div class="qty"><button type="button" data-ubah="${id}" data-d="-1" aria-label="${t('Kurangi', 'Decrease')} ${p[4]}">−</button><output>${q}</output><button type="button" data-ubah="${id}" data-d="1" aria-label="${t('Tambah', 'Increase')} ${p[4]}">+</button></div></li>`; };
  const renderKrj = () => {
    const l = isiKrj(), n = l.reduce((a, [, q]) => a + q, 0);
    $$('[data-jml]').forEach(b => { b.hidden = !n; b.textContent = n; });
    const d = $('[data-krj-daftar]'); if (d) d.innerHTML = l.map(baris).join('');
    $('[data-krj-kosong]').hidden = !!n; $('[data-krj-kaki]').hidden = !n;
    $('[data-krj-subtotal]').textContent = rp(subtotal());
    hitungPesan();
  };
  const ubah = (id, d) => { krj[id] = Math.max(0, Math.min(20, (krj[id] || 0) + d)); if (!krj[id]) delete krj[id]; simpan('keranjang', krj); renderKrj(); };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-tambah]');
    if (b) { ubah(b.dataset.tambah, 1); const j = $('.krj-btn .jml'); j?.classList.remove('pantul'); void j?.offsetWidth; j?.classList.add('pantul'); toast(`${produk(b.dataset.tambah)[4]} ${t('masuk keranjang', 'added to cart')}`); }
    const u = e.target.closest('[data-ubah]'); if (u) ubah(u.dataset.ubah, +u.dataset.d);
  });
  const panel = $('#keranjang'), tirai = $('.tirai');
  let fokusAwal = null;
  const bukaKrj = () => { fokusAwal = document.activeElement; panel.hidden = false; tirai.hidden = false; $('[data-tutup-keranjang]', panel).focus(); };
  const tutupKrj = () => { panel.hidden = true; tirai.hidden = true; fokusAwal?.focus(); };
  $$('[data-buka-keranjang]').forEach(b => b.addEventListener('click', bukaKrj));
  $$('[data-tutup-keranjang]').forEach(b => b.addEventListener('click', tutupKrj));
  $('[data-ke-pesan]')?.addEventListener('click', () => { if (location.pathname.endsWith('layanan.html')) tutupKrj(); });
  document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!panel.hidden) tutupKrj(); tutupMega(); if (laci && !laci.hidden) setLaci(false); const m = $('#modal-bayar'); if (m && !m.hidden) m.hidden = true; });

  /* ---------- Poin ---------- */
  let poin = ambil('poin', { saldo: 0, total: 0, riwayat: [], voucher: [] });
  const tingkat = () => { let k = F.TINGKAT[0]; for (const x of F.TINGKAT) if (poin.total >= x[1]) k = x; return k; };
  const catatPoin = (n, ket) => { poin.saldo += n; if (n > 0) poin.total += n; poin.riwayat.unshift({ w: Date.now(), ket, n }); poin.riwayat = poin.riwayat.slice(0, 30); simpan('poin', poin); renderPoin(); };
  const renderPoin = () => {
    const el = $('[data-poin]'); if (!el) { isiVoucher(); return; }
    const k = tingkat(), i = F.TINGKAT.indexOf(k), nx = F.TINGKAT[i + 1];
    el.textContent = poin.saldo.toLocaleString(LOC);
    $('[data-tingkat]').textContent = `${t('Tingkat', 'Tier')} ${k[0]} · ${t('poin', 'points')} ×${String(k[2]).replace('.', EN ? '.' : ',')}`;
    $('[data-bar]').style.width = nx ? Math.min(100, (poin.total - k[1]) / (nx[1] - k[1]) * 100) + '%' : '100%';
    $('[data-sisa]').textContent = nx ? t(`${nx[1] - poin.total} poin lagi menuju ${nx[0]}`, `${nx[1] - poin.total} more points to ${nx[0]}`) : t('Kamu sudah di tingkat tertinggi', 'You are at the top tier');
    const tb = $('[data-riwayat]');
    tb.innerHTML = poin.riwayat.map(r => `<tr><td>${jam(r.w)}</td><td>${esc(r.ket)}</td><td class="n ${r.n >= 0 ? 'plus' : 'minus'}">${r.n >= 0 ? '+' : '−'}${Math.abs(r.n)}</td></tr>`).join('');
    $('[data-riwayat-kosong]').hidden = poin.riwayat.length > 0;
    $$('[data-tukar]').forEach(b => { const h = F.HADIAH.find(x => x[0] === b.dataset.tukar); b.disabled = poin.saldo < h[1]; b.title = b.disabled ? t(`Butuh ${h[1] - poin.saldo} poin lagi`, `Needs ${h[1] - poin.saldo} more points`) : ''; });
    isiVoucher();
  };
  $('[data-poin-contoh]')?.addEventListener('click', () => { catatPoin(50, t('Poin contoh untuk mencoba', 'Sample points to try it out')); toast(t('50 poin contoh ditambahkan', '50 sample points added')); });
  $$('[data-tukar]').forEach(b => b.addEventListener('click', () => {
    const [id, biaya, nilai, nm] = F.HADIAH.find(x => x[0] === b.dataset.tukar), nama = t(nm[0], nm[1]);
    if (poin.saldo < biaya) { toast(t('Poinmu belum cukup', 'Not enough points yet'), 'gagal'); return; }
    if (nilai) poin.voucher.push({ k: 'V' + Date.now().toString(36).slice(-5).toUpperCase(), nama, nilai });
    catatPoin(-biaya, t('Tukar: ', 'Redeemed: ') + nama);
    toast(nilai ? t(`${nama} menjadi voucher dan bisa dipakai di pemesanan`, `${nama} is now a voucher you can use at checkout`) : t(`${nama} siap diambil di kedai. Tunjukkan riwayat poin ini ke kasir`, `${nama} is ready at the shop. Show this points history at the counter`));
  }));

  /* ---------- Katalog ---------- */
  const cari = $('#cari');
  if (cari) {
    let kat = 'semua';
    const saring = () => {
      const q = cari.value.trim().toLowerCase(); let n = 0;
      $$('.katalog .produk').forEach(p => { const ok = (kat === 'semua' || p.dataset.kat === kat) && (!q || p.dataset.cari.includes(q)); p.hidden = !ok; n += ok; });
      $('[data-hasil]').textContent = t(`${n} menu ditampilkan`, `${n} items shown`);
      $('[data-kosong]').hidden = n > 0;
    };
    cari.addEventListener('input', saring);
    $$('[data-kat]').forEach(b => b.tagName === 'BUTTON' && b.addEventListener('click', () => { kat = b.dataset.kat; $$('button[data-kat]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); saring(); }));
    saring();
  }

  /* ---------- Pemesanan ---------- */
  const fp = $('#form-pesan');
  function isiVoucher() {
    const s = $('[data-voucher]'); if (!s) return;
    const pilih = s.value;
    s.innerHTML = `<option value="">${t('Tidak memakai voucher', 'No voucher')}</option>` + poin.voucher.map(v => `<option value="${v.k}">${esc(v.nama)} (−${rp(v.nilai)})</option>`).join('');
    s.value = poin.voucher.some(v => v.k === pilih) ? pilih : '';
  }
  function hitungPesan() {
    if (!fp) return null;
    const l = isiKrj(), sub = subtotal(), ambilV = fp.ambil.value, ongkir = ambilV === 'antar' && sub ? F.ONGKIR : 0;
    const v = poin.voucher.find(x => x.k === $('[data-voucher]').value), diskon = v ? Math.min(v.nilai, sub) : 0, total = sub + ongkir - diskon;
    const dapat = Math.floor(sub / 10000 * tingkat()[2]);
    $('[data-ringkas]').innerHTML = l.map(baris).join('');
    $('[data-ringkas-kosong]').hidden = l.length > 0;
    const h = k => $(`[data-h="${k}"]`);
    h('sub').textContent = rp(sub); h('ongkir').textContent = rp(ongkir); h('diskon').textContent = diskon ? '−' + rp(diskon) : rp(0); h('total').textContent = rp(total);
    h('poin').textContent = sub ? t(`Pesanan ini memberi ${dapat} poin`, `This order earns ${dapat} points`) : '';
    $('[data-alamat]').hidden = ambilV !== 'antar';
    return { l, sub, ongkir, diskon, total, dapat, v };
  }
  const galat = (inp, pesan) => { inp.setAttribute('aria-invalid', pesan ? 'true' : 'false'); const g = $('#' + inp.id + '-g'); if (g) g.textContent = pesan || ''; if (pesan) inp.setAttribute('aria-describedby', inp.id + '-g'); return !pesan; };
  const hpOk = v => /^(\+62|62|0)8\d{7,12}$/.test(v.replace(/[\s-]/g, ''));
  if (fp) {
    fp.addEventListener('change', hitungPesan);
    $('[data-voucher]').addEventListener('change', hitungPesan);
    fp.addEventListener('submit', e => {
      e.preventDefault();
      const h = hitungPesan();
      if (!h.l.length) { toast(t('Keranjang masih kosong. Tambahkan menu dari katalog dulu', 'Your cart is empty. Add something from the catalogue first'), 'gagal'); $('#katalog').scrollIntoView(); return; }
      const ok = [galat(fp.nama, fp.nama.value.trim().length < 2 ? t('Isi nama minimal 2 huruf', 'Enter at least 2 letters') : ''), galat(fp.hp, !hpOk(fp.hp.value) ? t('Nomor ponsel tidak valid, contoh 081234567890', 'Invalid phone number, e.g. 081234567890') : ''), fp.ambil.value === 'antar' ? galat(fp.alamat, fp.alamat.value.trim().length < 10 ? t('Tulis alamat lengkap', 'Enter a full address') : '') : true].every(Boolean);
      if (!ok) { toast(t('Periksa lagi data yang ditandai merah', 'Please check the fields marked in red'), 'gagal'); $('[aria-invalid="true"]', fp)?.focus(); return; }
      const kode = 'FEA-' + String(Math.floor(1000 + Math.random() * 9000));
      const pesanan = { kode, w: Date.now(), tunda: +fp.waktu.value, item: h.l, sub: h.sub, ongkir: h.ongkir, diskon: h.diskon, total: h.total, dapat: h.dapat, ambil: fp.ambil.value, bayar: fp.bayar.value, nama: fp.nama.value.trim(), catatan: fp.catatan.value.trim(), lunas: false, vk: h.v?.k };
      bukaBayar(pesanan);
    });
  }
  const BANK = [['bca', 'BCA', '39358'], ['bri', 'BRI', '88810'], ['mandiri', 'Mandiri', '89508'], ['bni', 'BNI', '98808'], ['bsi', 'BSI', '90024']];
  const va = (awal, p) => `${awal} ${p.kode.slice(4)} ${String(p.total).slice(-4).padStart(4, '0')} 01`;
  function bukaBayar(p) {
    const m = $('#modal-bayar'), isi = $('[data-modal-isi]', m);
    const metode = { qris: 'QRIS', transfer: t('Transfer bank', 'Bank transfer'), ewallet: t('Dompet digital', 'E-wallet'), kedai: t('Bayar di kedai', 'Pay at the shop') }[p.bayar];
    const badan = {
      qris: `<img class="qr-feaa" src="${document.querySelector('link[href*="style.css"]').getAttribute('href').replace(/style\.css.*/, 'qris.png')}" width="720" height="720" alt="${t('Kode QRIS FEAA Coffee', 'FEAA Coffee QRIS code')}"><p>${t('Pindai dengan aplikasi bank atau dompet digital, lalu masukkan nominal sesuai total pesanan.', 'Scan with a bank or e-wallet app, then enter the order total as the amount.')}</p>`,
      transfer: `<p>${t('Pilih bank tujuan virtual account', 'Choose the bank for your virtual account')}</p><div class="bank-p" role="group" aria-label="${t('Pilih bank', 'Choose a bank')}">${BANK.map(([id, n], i) => `<button type="button" class="bank-b" data-bank="${id}" aria-pressed="${i === 0}">${n}</button>`).join('')}</div><p class="kecil-t" data-bank-nama>${t('Virtual account', 'Virtual account')} ${BANK[0][1]}</p><p class="va" data-va>${va(BANK[0][2], p)}</p><p class="kecil-t">${t('Bukan nomor rekening sungguhan. Jangan mentransfer uang.', 'Not a real account. Do not transfer money.')}</p>`,
      ewallet: `<img class="qr-feaa" src="${document.querySelector('link[href*="style.css"]').getAttribute('href').replace(/style\.css.*/, 'qris.png')}" width="720" height="720" alt="${t('Kode QRIS FEAA Coffee', 'FEAA Coffee QRIS code')}"><p>${t('Buka aplikasi dompet digitalmu (GoPay, OVO, DANA, ShopeePay, atau LinkAja), pindai QRIS ini, lalu masukkan nominal sesuai total pesanan.', 'Open your e-wallet app (GoPay, OVO, DANA, ShopeePay, or LinkAja), scan this QRIS, then enter the order total as the amount.')}</p>`,
      kedai: `<p>${t('Bayar tunai atau kartu debit saat mengambil pesanan. Sebutkan kode pesananmu di kasir.', 'Pay by cash or debit card when you collect. Give your order code at the counter.')}</p>`,
    }[p.bayar];
    isi.innerHTML = `<span class="lbl">${t('Simulasi pembayaran', 'Payment simulation')}</span><h2 id="mb-j">${metode}</h2><p>${t('Kode pesanan', 'Order code')} <b>${p.kode}</b> · Total <b>${rp(p.total)}</b></p>${badan}<div class="aksi"><button class="tombol" type="button" data-lunas>${p.bayar === 'kedai' ? t('Kirim pesanan', 'Place order') : t('Tandai sudah dibayar', 'Mark as paid')}</button><button class="tombol garis" type="button" data-batal>${t('Batal', 'Cancel')}</button></div>`;
    m.hidden = false; $('[data-lunas]', m).focus();
    $$('[data-bank]', m).forEach(b => b.addEventListener('click', () => {
      const x = BANK.find(k => k[0] === b.dataset.bank);
      $$('[data-bank]', m).forEach(k => k.setAttribute('aria-pressed', String(k === b)));
      $('[data-va]', m).textContent = va(x[2], p);
      $('[data-bank-nama]', m).textContent = `${t('Virtual account', 'Virtual account')} ${x[1]}`;
      p.bank = x[1];
    }));
    $('[data-batal]', m).onclick = () => { m.hidden = true; toast(t('Pembayaran dibatalkan. Pesanan belum dibuat', 'Payment cancelled. No order was placed'), 'gagal'); };
    m.onclick = e => { if (e.target === m) $('[data-batal]', m).click(); };
    $('[data-lunas]', m).onclick = () => {
      p.lunas = p.bayar !== 'kedai';
      const daftar = ambil('pesanan', []); daftar.unshift(p); simpan('pesanan', daftar.slice(0, 20));
      if (p.vk) poin.voucher = poin.voucher.filter(v => v.k !== p.vk);
      catatPoin(p.dapat, t('Pesanan ', 'Order ') + p.kode);
      krj = {}; simpan('keranjang', krj); fp.reset(); renderKrj();
      m.hidden = true;
      toast(t(`Pesanan ${p.kode} diterima. Kamu mendapat ${p.dapat} poin`, `Order ${p.kode} received. You earned ${p.dapat} points`));
      renderDaftarPesanan(); tampilStatus(p.kode); $('#lacak').scrollIntoView();
    };
  }

  /* ---------- Pelacakan ---------- */
  const TAHAP = () => [[t('Diterima', 'Received'), 'check', 0], [t('Sedang diproses', 'Being prepared'), 'cup', 12], [t('Siap diambil', 'Ready for pickup'), 'bag', 40], [t('Selesai', 'Completed'), 'check', 150]];
  const tahapKe = p => { if (p.selesai) return 3; const d = (Date.now() - p.w) / 1000; let k = 0; TAHAP().forEach((x, i) => { if (d >= x[2]) k = i; }); return k; };
  let aktif = null, detak = null;
  function renderDaftarPesanan() {
    const ul = $('[data-pesanan-l]'); if (!ul) return;
    const d = ambil('pesanan', []);
    ul.innerHTML = d.map(p => `<li><button type="button" data-lihat="${p.kode}" aria-pressed="${p.kode === aktif}"><span><b>${p.kode}</b><br><small>${jam(p.w)} · ${rp(p.total)}</small></span><small>${TAHAP()[tahapKe(p)][0]}</small></button></li>`).join('');
    $('[data-pesanan-kosong]').hidden = d.length > 0;
    $$('[data-lihat]', ul).forEach(b => b.onclick = () => tampilStatus(b.dataset.lihat));
  }
  function tampilStatus(kode) {
    const box = $('[data-status]'); if (!box) return;
    const d = ambil('pesanan', []), p = d.find(x => x.kode === kode);
    if (!p) { toast(t(`Kode ${esc(kode)} tidak ditemukan di perangkat ini`, `Code ${esc(kode)} was not found on this device`), 'gagal'); return; }
    aktif = kode; clearInterval(detak);
    const gambar = () => {
      const k = tahapKe(p), d0 = (Date.now() - p.w) / 1000;
      box.innerHTML = `<h3>${p.kode}<small>${esc(p.nama)} · ${{ ambil: t('Ambil di kedai', 'Pick up'), makan: t('Makan di tempat', 'Dine in'), antar: t('Diantar', 'Delivery') }[p.ambil]}</small></h3>
      <ol class="garis-waktu">${TAHAP().map(([n, ik, s], i) => `<li class="${i < k || k === 3 ? 'selesai' : i === k ? 'kini selesai' : ''}"><span class="bulat">${svg(i <= k ? 'check' : ik)}</span><div><b>${n}</b><small>${i <= k ? (i === 3 && p.selesai ? jam(p.selesai) : jam(p.w + s * 1000)) : i === k + 1 ? t(`sekitar ${Math.max(1, Math.ceil(s - d0))} detik lagi (simulasi)`, `in about ${Math.max(1, Math.ceil(s - d0))} seconds (simulated)`) : ''}</small></div></li>`).join('')}</ol>
      <div class="isi-pesanan">${p.item.map(([id, q]) => `<span>${q} × ${produk(id)?.[4] || id}</span>`).join('')}<span><b>Total ${rp(p.total)}</b> · ${p.lunas ? t('sudah dibayar', 'paid') : t('bayar di kedai', 'pay at the shop')}</span></div>
      ${k === 2 ? `<button class="tombol kecil" type="button" data-diambil>${t('Pesanan sudah saya ambil', 'I have collected my order')}</button>` : ''}`;
      const b = $('[data-diambil]', box); if (b) b.onclick = () => { p.selesai = Date.now(); simpan('pesanan', d); gambar(); renderDaftarPesanan(); toast(t('Terima kasih. Selamat menikmati', 'Thank you. Enjoy')); };
      if (k === 3) clearInterval(detak);
    };
    let akhir = tahapKe(p);
    gambar(); renderDaftarPesanan();
    detak = setInterval(() => { const k = tahapKe(p); if (k !== akhir) { akhir = k; gambar(); renderDaftarPesanan(); if (k === 2) toast(t(`${p.kode} siap diambil`, `${p.kode} is ready`)); } else if (k < 3) gambar(); }, 1000);
  }
  $('#form-lacak')?.addEventListener('submit', e => { e.preventDefault(); const v = e.target.kode.value.trim().toUpperCase(); if (!v) { toast(t('Masukkan kode pesanan', 'Enter an order code'), 'gagal'); return; } tampilStatus(/^FEA-/.test(v) ? v : 'FEA-' + v.replace(/\D/g, '')); });
  renderDaftarPesanan();
  if ($('[data-status]')) { const d = ambil('pesanan', []); if (d[0] && tahapKe(d[0]) < 3) tampilStatus(d[0].kode); }

  /* ---------- Ulasan ---------- */
  const CONTOH = () => [{ n: 5, a: 'produk', nama: t('Contoh pelanggan', 'Sample customer'), isi: t('Blue Wave Latte segar, manisnya pas.', 'The Blue Wave Latte is fresh and just sweet enough.'), w: Date.now() - 864e5 * 3, c: 1 }, { n: 4, a: 'website', nama: t('Contoh pelanggan', 'Sample customer'), isi: t('Pesan online mudah, tapi ingin ada pilihan ukuran.', 'Ordering online is easy, but I would like size options.'), saran: t('Tambahkan ukuran besar.', 'Add a large size.'), w: Date.now() - 864e5 * 5, c: 1 }, { n: 5, a: 'pelayanan', nama: t('Contoh pelanggan', 'Sample customer'), isi: t('Baristanya ramah dan cepat walau ramai.', 'Friendly, quick baristas even when busy.'), w: Date.now() - 864e5 * 8, c: 1 }];
  const ASPEK = () => ({ produk: t('Produk', 'Products'), pelayanan: t('Pelayanan', 'Service'), website: t('Pemesanan online', 'Online ordering'), tempat: t('Kebersihan dan tempat', 'Cleanliness and space') });
  const renderUlasan = () => {
    const ul = $('[data-ulasan]'); if (!ul) return;
    const l = [...ambil('ulasan', []), ...CONTOH()], rata = l.reduce((a, x) => a + x.n, 0) / l.length;
    $('[data-rata]').textContent = rata.toLocaleString(LOC, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    $('[data-rata-b]').innerHTML = svg('star', 'isi').repeat(Math.round(rata));
    $('[data-rata-n]').textContent = t(`dari ${l.length} ulasan`, `from ${l.length} reviews`);
    ul.innerHTML = l.map(x => `<li><div class="meta"><span class="bintang" aria-label="${x.n} ${t('dari 5', 'out of 5')}">${svg('star', 'isi').repeat(x.n)}</span><span>${ASPEK()[x.a]} · ${jam(x.w)}${x.c ? ` <span class="contoh-tag">${t('contoh', 'sample')}</span>` : ''}</span></div><p>${esc(x.isi)}</p>${x.saran ? `<p class="saran-u">${esc(x.saran)}</p>` : ''}<p class="kecil-t">${esc(x.nama || t('Tanpa nama', 'Anonymous'))}</p></li>`).join('');
  };
  const fu = $('#form-ulasan');
  fu?.addEventListener('submit', e => {
    e.preventDefault();
    const n = +(fu.nilai.value || 0);
    $('#nilai-g').textContent = n ? '' : t('Pilih jumlah bintang', 'Choose a star rating');
    const ok = galat(fu.isi, fu.isi.value.trim().length < 10 ? t('Tulis ulasan minimal 10 karakter', 'Write at least 10 characters') : '') && n;
    if (!ok) { toast(t('Ulasan belum lengkap', 'Your review is not complete'), 'gagal'); return; }
    const l = ambil('ulasan', []); l.unshift({ n, a: fu.aspek.value, nama: fu.nama.value.trim(), isi: fu.isi.value.trim(), saran: fu.saran.value.trim(), w: Date.now() }); simpan('ulasan', l.slice(0, 30));
    fu.reset(); renderUlasan(); toast(t('Terima kasih, ulasanmu tersimpan', 'Thanks, your review has been saved'));
  });
  renderUlasan();

  /* ---------- Kontak ---------- */
  const fk = $('#form-kontak');
  fk?.addEventListener('submit', e => {
    e.preventDefault();
    const hasil = $('[data-hasil-kirim]');
    const ok = [galat(fk.nama, fk.nama.value.trim().length < 2 ? t('Isi nama minimal 2 huruf', 'Enter at least 2 letters') : ''), galat(fk.email, !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fk.email.value.trim()) ? t('Alamat email tidak valid', 'Invalid email address') : ''), galat(fk.hp, fk.hp.value.trim() && !/^[+\d][\d\s-]{7,16}$/.test(fk.hp.value.trim()) ? t('Nomor telepon tidak valid', 'Invalid phone number') : ''), galat(fk.pesan, fk.pesan.value.trim().length < 15 ? t('Tulis pesan minimal 15 karakter', 'Write at least 15 characters') : '')].every(Boolean);
    if (!ok) { hasil.className = 'hasil-kirim gagal'; hasil.textContent = t('Pesan gagal dikirim. Perbaiki kolom yang ditandai merah.', 'Message not sent. Fix the fields marked in red.'); toast(t('Pesan gagal dikirim', 'Message not sent'), 'gagal'); $('[aria-invalid="true"]', fk)?.focus(); return; }
    if (!navigator.onLine) { hasil.className = 'hasil-kirim gagal'; hasil.textContent = t('Pesan gagal dikirim karena tidak ada koneksi internet. Coba lagi nanti.', 'Message not sent because you are offline. Try again later.'); toast(t('Tidak ada koneksi internet', 'No internet connection'), 'gagal'); return; }
    const l = ambil('pesan', []); l.unshift({ w: Date.now(), nama: fk.nama.value.trim(), subjek: fk.subjek.value }); simpan('pesan', l.slice(0, 20));
    hasil.className = 'hasil-kirim ok'; hasil.textContent = t(`Terima kasih, ${fk.nama.value.trim()}. Pesanmu tercatat (simulasi) dan akan dibalas dalam satu hari kerja.`, `Thank you, ${fk.nama.value.trim()}. Your message was recorded (simulation) and we will reply within one working day.`);
    toast(t('Pesan berhasil dikirim', 'Message sent')); fk.reset();
  });

  /* ---------- Subnav aktif ---------- */
  const sn = $$('.subnav a');
  if (sn.length && 'IntersectionObserver' in window) {
    const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) sn.forEach(a => a.classList.toggle('aktif', a.hash === '#' + e.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
    sn.forEach(a => { const s = $(a.hash); if (s) io2.observe(s); });
  }

  /* ---------- Bagan organisasi ---------- */
  const dorg = $('#data-org');
  if (dorg) {
    const D = JSON.parse(dorg.textContent), box = $('[data-org-detail]');
    const pilih = id => { const x = D[id]; $$('[data-org]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.org === id))); box.innerHTML = `<h3>${x.j}, ${x.n}</h3><div><h4>${t('Peran', 'Role')}</h4><p>${x.r}</p><p class="kecil-t">${t('Dijabat oleh', 'Held by')} ${x.j}</p></div><div><h4>${t('Tugas dan tanggung jawab', 'Duties and responsibilities')}</h4><ul class="poin">${x.tg.map(y => `<li>${y}</li>`).join('')}</ul></div><div><h4>${t('Koordinasi', 'Coordination')}</h4><p>${x.k}</p></div>`; };
    $$('[data-org]').forEach(b => b.addEventListener('click', () => pilih(b.dataset.org)));
    pilih('direktur');
  }

  /* ---------- Dilema ---------- */
  $$('.dilema [data-j]').forEach(b => b.addEventListener('click', () => { const w = b.closest('.kartu'); $$('[data-j]', w).forEach(x => x.setAttribute('aria-pressed', String(x === b))); $('.jawab', w).textContent = b.dataset.j; }));

  window.addEventListener('storage', () => { krj = ambil('keranjang', {}); poin = ambil('poin', poin); renderKrj(); renderPoin(); });
  renderKrj(); renderPoin();
})();
