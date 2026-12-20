/* Simulator dan dasbor KPI. Angka dasar: satu kedai, satu bulan (lihat data.js, objek M). */
(() => {
  const EN = document.documentElement.lang === 'en', t = (i, e) => (EN ? e : i), LOC = EN ? 'en-US' : 'id-ID';
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const M = window.FEAA.M, Q0 = M.hari * 30;
  const des = (n, k = 1) => n.toLocaleString(LOC, { maximumFractionDigits: k }).replace('-', '−');
  const rp = n => (n < 0 ? '−' : '') + 'Rp' + Math.abs(Math.round(n)).toLocaleString(LOC);
  const jt = n => (n < 0 ? '−' : '') + 'Rp' + Math.abs(n / 1e6).toLocaleString(LOC, { maximumFractionDigits: 1 }) + t(' jt', ' m');
  const F = { rp, pct: v => des(+v, 2) + '%', org: v => des(+v, 2), cup: v => des(+v, 0) + t(' cangkir', ' cups'), thn: v => v + t(' tahun', v > 1 ? ' years' : ' year'), kg: v => des(+v, 1) + ' kg', hari: v => v + t(' hari', ' days'), jt: v => jt(+v) };
  const isi = (el, o) => { for (const k in o) { const x = $(`[data-o="${k}"]`, el); if (!x) continue; x.textContent = o[k]; x.classList.toggle('rugi', String(o[k]).startsWith('−')); } };
  const sim = (id, fn) => {
    const el = $('#sim-' + id); if (!el) return;
    const r = $$('input[type=range]', el);
    const go = () => { const v = {}; r.forEach(x => { v[x.name] = +x.value; $(`output[for="${x.id}"]`, el).textContent = F[x.dataset.f](x.value); }); fn(el, v); };
    r.forEach(x => x.addEventListener('input', go)); go();
  };
  const bingkai = (xl, yl, xt, yt, X, Y) => `<g>${yt.map(a => `<line class="grid" x1="64" x2="620" y1="${Y(a[0])}" y2="${Y(a[0])}"/><text x="56" y="${Y(a[0]) + 4}" text-anchor="end">${a[1]}</text>`).join('')}${xt.map(a => `<text x="${X(a[0])}" y="322" text-anchor="middle">${a[1]}</text>`).join('')}<path class="sumbu" d="M64 24 V302 H620"/><text x="64" y="14">${yl}</text><text x="620" y="344" text-anchor="end">${xl}</text></g>`;

  /* Bentuk usaha */
  const S = { [t('Perseorangan', 'Sole prop.')]: [1, 1, 5, 5, 1], [t('Firma', 'Firma')]: [1, 2, 4, 3, 2], CV: [2, 3, 4, 3, 2], PT: [5, 5, 3, 4, 5], 'BUMN/BUMD': [5, 5, 1, 1, 5], [t('Koperasi', 'Cooperative')]: [4, 3, 2, 2, 4] };
  sim('bentuk', (el, v) => {
    const w = [v.w0, v.w1, v.w2, v.w3, v.w4], tot = w.reduce((a, b) => a + b, 0) || 1;
    const r = Object.entries(S).map(([n, s]) => [n, s.reduce((a, x, i) => a + x * w[i], 0) / tot]).sort((a, b) => b[1] - a[1]);
    $('[data-batang]', el).innerHTML = r.map(([n, s]) => `<li class="${s === r[0][1] && s ? 'juara' : ''}"><span>${n}</span><i style="--v:${s / 5}"></i><span>${des(s, 1)}</span></li>`).join('');
  });

  /* Permintaan dan penawaran. Qd = a − 3,1875P, Qs = c + 1,875P (ribu cangkir; P ribu rupiah). Keseimbangan awal Rp24 ribu. */
  const pasar = $('#sim-pasar');
  if (pasar) {
    const K = {
      awal: [0, 0, t('Keadaan awal. Pasar seimbang di sekitar Rp24 ribu per cangkir.', 'Starting point. The market clears at about Rp24k a cup.')],
      tren: [15, 0, t('Permintaan naik. Harga dan jumlah sama-sama naik. FEAA menambah barista di jam sibuk sebelum menaikkan harga.', 'Demand rises. Price and quantity both go up. FEAA adds peak-hour baristas before raising prices.')],
      panen: [0, -12, t('Panen gagal mengurangi penawaran. Harga naik, jumlah turun. FEAA mengunci kontrak biji per kuartal.', 'A poor harvest cuts supply. Price rises, quantity falls. FEAA locks in quarterly bean contracts.')],
      saingan: [0, 12, t('Kedai baru menambah penawaran dan menekan harga pasar. FEAA menjaga pelanggan lewat poin dan layanan, bukan perang harga.', 'A new shop adds supply and pushes prices down. FEAA keeps customers through points and service, not a price war.')],
      libur: [-12, 0, t('Libur kampus menurunkan permintaan. Harga dan jumlah turun. FEAA mengurangi stok dan menggeser jadwal barista.', 'Campus holidays cut demand. Price and quantity fall. FEAA trims stock and shifts rosters.')],
    };
    const g = k => {
      const [dD, dS, txt] = K[k], X = q => 64 + q / 90 * 556, Y = p => 302 - p / 42 * 278;
      const qs = (p, s) => s + 1.875 * p, p = (121.5 + dD - dS) / 5.0625, q = qs(p, dS);
      const dl = (s, c) => `<line class="${c}" x1="${X(88)}" y1="${Y((121.5 + s - 88) / 3.1875)}" x2="${X(6)}" y2="${Y((121.5 + s - 6) / 3.1875)}"/>`;
      const sl = (s, c) => `<line class="${c}" x1="${X(qs(12, s))}" y1="${Y(12)}" x2="${X(qs(37, s))}" y2="${Y(37)}"/>`;
      $('svg', pasar).innerHTML = bingkai(t('Jumlah (ribu cangkir per bulan)', 'Quantity (thousand cups a month)'), t('Harga (ribu rupiah)', 'Price (thousand rupiah)'), [0, 15, 30, 45, 60, 75].map(v => [v, v]), [10, 20, 30, 40].map(v => [v, v]), X, Y)
        + (dD ? dl(0, 'lama') : '') + (dS ? sl(0, 'lama') : '') + dl(dD, 'd') + sl(dS, 's1') + `<circle class="titik" cx="${X(q)}" cy="${Y(p)}" r="7"/><text x="${X(10)}" y="${Y((121.5 + dD - 10) / 3.1875) + 30}">${t('Permintaan', 'Demand')}</text><text x="${X(qs(37, dS))}" y="${Y(37) - 12}" text-anchor="middle">${t('Penawaran', 'Supply')}</text>`;
      isi(pasar, { p: rp(p * 1000), q: des(q) + t(' ribu', 'k') }); $('.saran', pasar).textContent = txt;
      $$('[data-k]', pasar).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === k)));
    };
    $$('[data-k]', pasar).forEach(b => b.addEventListener('click', () => g(b.dataset.k))); g('awal');
  }

  /* Elastisitas harga */
  sim('elastis', (el, v) => {
    const q = p => Q0 * Math.pow(p / M.harga, -v.e), laba = p => q(p) * (p - v.vc) - M.tetap;
    const X = p => 64 + (p - 18000) / 24000 * 556, ps = Array.from({ length: 49 }, (_, i) => 18000 + i * 500), ls = ps.map(laba), hi = Math.max(30e6, ...ls), lo = Math.min(-30e6, ...ls), Y = l => 302 - (l - lo) / (hi - lo) * 270;
    $('svg', el).innerHTML = bingkai(t('Harga rata-rata (ribu rupiah)', 'Average price (thousand rupiah)'), t('Laba kedai (juta rupiah)', 'Shop profit (million rupiah)'), [18, 24, 30, 36, 42].map(x => [x * 1000, x]), [lo, 0, hi].map(x => [x, des(x / 1e6, 0)]), X, Y)
      + `<line class="lama" x1="64" x2="620" y1="${Y(0)}" y2="${Y(0)}"/><polyline class="d" points="${ps.map((p, i) => X(p) + ',' + Y(ls[i])).join(' ')}"/><circle class="titik" cx="${X(v.p)}" cy="${Y(laba(v.p))}" r="8"/>`;
    const Q = q(v.p);
    isi(el, { q: des(Q, 0), o: jt(Q * v.p), l: jt(laba(v.p)), dq: (Q >= Q0 ? '+' : '') + des((Q / Q0 - 1) * 100) + '%' });
    const opt = v.e > 1 ? v.vc * v.e / (v.e - 1) : null;
    $('.saran', el).textContent = v.e > 1 ? t(`Permintaan elastis: harga naik 1% mengurangi penjualan sekitar ${des(v.e)}%. Menurut model ini laba tertinggi ada di sekitar ${rp(Math.round(opt / 500) * 500)}.`, `Elastic demand: a 1% price rise cuts sales by about ${des(v.e)}%. This model puts peak profit near ${rp(Math.round(opt / 500) * 500)}.`) : v.e === 1 ? t('Elastisitas uniter: omzet sama di harga berapa pun.', 'Unit elastic: revenue is the same at any price.') : t(`Permintaan inelastis: harga naik 1% hanya mengurangi penjualan ${des(v.e)}%, jadi omzet naik. Jarang terjadi pada kopi karena penggantinya banyak.`, `Inelastic demand: a 1% price rise cuts sales only ${des(v.e)}%, so revenue rises. Rare for coffee, which has many substitutes.`);
  });

  /* Biaya dan manfaat mesin kedua */
  sim('cba', (el, v) => {
    const r = v.d / 100, th = [1, 2, 3, 4, 5].slice(0, v.n), pv = x => th.reduce((a, k) => a + x / Math.pow(1 + r, k), 0);
    const m = v.c * 30 * 12 * (M.harga - M.vc), b = v.b * 12, B = pv(m), C = v.i + pv(b), npv = B - C, bl = v.i / ((m - b) / 12);
    isi(el, { b: jt(B), c: jt(C), npv: jt(npv), bcr: des(B / C, 2), pb: m > b ? des(bl) + t(' bulan', ' months') : t('Tidak kembali', 'Never') });
    $('.saran', el).textContent = npv > 0 ? t(`Layak. Setiap Rp1 biaya menghasilkan manfaat Rp${des(B / C, 2)}.`, `Worth it. Every Rp1 of cost returns Rp${des(B / C, 2)} in benefit.`) : t('Belum layak. Biaya lebih besar dari manfaat. Tambah penjualan harian atau tunda pembelian.', 'Not yet worth it. Costs exceed benefits. Raise daily sales or delay the purchase.');
  });

  /* Makro */
  const laba0 = Q0 * (M.harga - M.vc) - M.tetap;
  sim('makro', (el, v) => {
    const vc = M.vc * (1 + (v.i - 3) / 100 + .35 * (v.k / 18400 - 1)), q = Q0 * (1 + v.s / 100 - .008 * (v.i - 3)), tt = M.tetap * (1 + .6 * (v.i - 3) / 100) + 160e6 * (v.b - 6) / 1200;
    const l = q * (M.harga - vc) - tt, d = l - laba0;
    isi(el, { vc: rp(vc), q: des(q, 0), l: jt(l), d: (d >= 5e4 ? '+' : '') + jt(Math.abs(d) < 5e4 ? 0 : d) });
    const a = [];
    if (v.i > 5) a.push(t('Harga bahan naik cepat: kunci kontrak pemasok dan naikkan harga bertahap.', 'Costs rise fast: lock supplier contracts and raise prices gradually.'));
    if (v.k > 19500) a.push(t('Rupiah melemah: perbanyak bahan lokal dan tunda impor mesin.', 'Weak rupiah: use more local ingredients and delay imported machines.'));
    if (v.b > 7) a.push(t('Kredit mahal: tunda kedai baru dan pakai laba ditahan.', 'Expensive credit: delay new shops and use retained profit.'));
    if (v.s < -5) a.push(t('Ekonomi lesu: buat paket hemat, kuatkan poin, jaga kas tiga bulan.', 'Slow economy: value bundles, stronger points, three months of cash.'));
    if (v.s > 5 && v.b <= 7) a.push(t('Ekonomi tumbuh: tambah jam buka dan siapkan kedai berikutnya.', 'Growing economy: extend hours and prepare the next shop.'));
    $('.saran', el).textContent = a.join(' ') || t('Kondisi dekat dengan saat ini. Jalankan rencana normal dan pantau tiap bulan.', 'Close to today\'s conditions. Run the normal plan and check monthly.');
  });

  /* Persediaan EOQ */
  sim('eoq', (el, v) => {
    const th = v.d * 365, q = Math.sqrt(2 * th * v.s / 20000), rop = v.d * v.l + 10;
    isi(el, { q: des(q, 0) + ' kg', f: des(th / q, 0) + t(' kali', ' times'), r: des(rop, 0) + ' kg', h: des(q / v.d, 0) + t(' hari', ' days') });
    $('.saran', el).textContent = t(`Pesan ${des(q, 0)} kg setiap stok tinggal ${des(rop, 0)} kg, termasuk cadangan 10 kg.`, `Order ${des(q, 0)} kg whenever stock falls to ${des(rop, 0)} kg, including a 10 kg buffer.`) + (q / v.d > 30 ? t(' Stok ini lebih dari sebulan, jadi kurangi agar biji tetap segar.', ' That lasts over a month, so order less to keep beans fresh.') : '');
  });

  /* Titik impas */
  sim('bep', (el, v) => {
    const m = v.p - v.v, b = m > 0 ? v.t / m : Infinity, l = v.q * 30 * m - v.t, mx = 13500, X = q => 64 + q / mx * 556, my = Math.max(mx * v.p, v.t + mx * v.v), Y = r => 302 - r / my * 270;
    $('svg', el).innerHTML = bingkai(t('Cangkir per bulan', 'Cups per month'), t('Juta rupiah', 'Million rupiah'), [0, 4500, 9000, 13500].map(x => [x, des(x, 0)]), [0, .5, 1].map(x => [x * my, des(x * my / 1e6, 0)]), X, Y)
      + `<line class="s1" x1="${X(0)}" y1="${Y(0)}" x2="${X(mx)}" y2="${Y(mx * v.p)}"/><line class="d" x1="${X(0)}" y1="${Y(v.t)}" x2="${X(mx)}" y2="${Y(v.t + mx * v.v)}"/><text x="${X(mx * .8)}" y="${Y(mx * .8 * v.p) - 12}" text-anchor="end">${t('Pendapatan', 'Revenue')}</text><text x="${X(mx) - 4}" y="${Y(v.t + mx * v.v) + 30}" text-anchor="end">${t('Total biaya', 'Total cost')}</text>` + (b < mx ? `<circle class="titik" cx="${X(b)}" cy="${Y(b * v.p)}" r="8"/>` : '') + `<line class="lama" x1="${X(v.q * 30)}" x2="${X(v.q * 30)}" y1="24" y2="302"/>`;
    const kas = l + M.susut;
    isi(el, { b: isFinite(b) ? des(Math.ceil(b), 0) : t('Tidak ada', 'None'), bh: isFinite(b) ? des(Math.ceil(b / 30), 0) : t('Tidak ada', 'None'), l: jt(l), pb: kas > 0 ? des(Math.ceil(M.modal / kas), 0) + t(' bulan', ' months') : t('Tidak kembali', 'Never') });
  });

  /* Dasbor KPI (data simulasi enam bulan) */
  const kpi = $('#sim-kpi');
  if (kpi) {
    const BLN = EN ? ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] : ['Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const D = { jual: [118, 151, 179, 196, 214, 229], pesanan: [4200, 5350, 6300, 6900, 7500, 8000], puas: [4.3, 4.3, 4.4, 4.5, 4.5, 4.6], saji: [6.4, 5.8, 5.3, 4.9, 4.7, 4.5], buang: [5.1, 4.4, 3.8, 3.3, 3.0, 2.8] };
    const TIM = [['BR-01', 91], ['BR-02', 86], ['BR-03', 84], ['BR-04', 79], ['CS-01', 88], ['CS-02', 76]];
    const tampil = n => {
      const ini = i => D[i].slice(-n), rata = a => a.reduce((x, y) => x + y, 0) / a.length, akhir = a => a[a.length - 1];
      const sel = (k, nilai, banding, baik, fmt) => { const el = $(`[data-k="${k}"]`, kpi); el.textContent = nilai; const d = $(`[data-k="${k}-d"]`, kpi); d.textContent = banding; d.className = baik ? 'naik' : 'turun-k'; };
      const pj = n === 1 ? akhir(D.jual) : ini('jual').reduce((a, b) => a + b, 0), pp = n === 1 ? akhir(D.pesanan) : ini('pesanan').reduce((a, b) => a + b, 0);
      const ub = (a, b) => ((a / b - 1) * 100);
      sel('jual', 'Rp' + des(pj, 0) + t(' jt', ' m'), n === 1 ? `${ub(D.jual[5], D.jual[4]) >= 0 ? '+' : ''}${des(ub(D.jual[5], D.jual[4]))}% ${t('dari bulan lalu', 'vs last month')}` : t(`total ${n} bulan`, `${n}-month total`), true);
      sel('pesanan', des(pp, 0), n === 1 ? `+${des(ub(D.pesanan[5], D.pesanan[4]))}% ${t('dari bulan lalu', 'vs last month')}` : t(`rata-rata ${des(pp / n / 30, 0)} per hari`, `avg ${des(pp / n / 30, 0)} a day`), true);
      sel('puas', des(rata(ini('puas')), 1) + '/5', t('target 4,5', 'target 4.5'), rata(ini('puas')) >= 4.5);
      sel('saji', des(rata(ini('saji')), 1) + t(' menit', ' min'), t('target maks 5 menit', 'target 5 min max'), rata(ini('saji')) <= 5);
      sel('buang', des(rata(ini('buang')), 1) + '%', t('target maks 3%', 'target 3% max'), rata(ini('buang')) <= 3);
      const v = D.jual, X = i => 70 + i * 104, Y = x => 260 - x / 250 * 220, pil = 6 - n;
      $('[data-grafik]', kpi).innerHTML = [0, 100, 200].map(y => `<line class="grid" x1="40" x2="620" y1="${Y(y)}" y2="${Y(y)}"/><text x="32" y="${Y(y) + 4}" text-anchor="end">${y}</text>`).join('')
        + v.map((x, i) => `<rect class="bar${i >= pil ? ' ini' : ''}" x="${X(i) - 26}" y="${Y(x)}" width="52" height="${260 - Y(x)}" rx="6"/><text x="${X(i)}" y="${Y(x) - 8}" text-anchor="middle">${x}</text><text x="${X(i)}" y="282" text-anchor="middle">${BLN[i]}</text>`).join('')
        + `<line class="lama" x1="40" x2="620" y1="${Y(M.tetap / (M.harga - M.vc) * M.harga / 1e6)}" y2="${Y(M.tetap / (M.harga - M.vc) * M.harga / 1e6)}"/><text x="620" y="${Y(M.tetap / (M.harga - M.vc) * M.harga / 1e6) - 6}" text-anchor="end">${t('titik impas', 'break-even')}</text><text x="40" y="14">${t('Juta rupiah', 'Million rupiah')}</text>`;
      const f = n / 6;
      $('[data-tim]', kpi).innerHTML = TIM.map(([k, s]) => { const sk = Math.round(s - (1 - f) * 4); return `<li class="${sk >= 85 ? 'juara' : ''}"><span>${k}</span><i style="--v:${sk / 100}"></i><span>${sk}</span></li>`; }).join('');
      $$('[data-periode]', kpi).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.periode === n)));
    };
    $$('[data-periode]', kpi).forEach(b => b.addEventListener('click', () => tampil(+b.dataset.periode)));
    tampil(6);
  }
})();
