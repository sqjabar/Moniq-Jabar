/* kpi-ext.js
 * Tambahan menu KPI: (1) bulan KPI baru dari data/KX.json, (2) tampilan MoM per GraPARI,
 * (3) nama GraPARI memakai kolom 'New Name' dari Excel (data/KX.json -> names).
 * File ini berdiri sendiri dan TIDAK ditimpa saat app.js dari atasan diganti.
 * Jika HTML atasan suatu saat sudah memuat bulan yang sama, bulan dari KX.json dilewati.
 */
(function () {
  'use strict';
  var MON = ['Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var MS = ['Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  // KPI yang namanya berganti antar bulan dianggap sama
  var ALIAS = { 'Operational Delivery': 'Manage Operation Delivery', 'Dectractor Improvement': 'Reduce Detractor Mobile' };
  var canonN = function (n) { return ALIAS[n] || n; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };

  if (typeof K === 'undefined' || typeof renderK !== 'function' || !document.getElementById('pg7')) return;

  fetch('data/KX.json?v=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .catch(function () { return null; })
    .then(function (X) { try { init(X); } catch (e) { console.error('kpi-ext:', e); } });

  var metricKey = 'tot';

  function init(X) {
    if (X && X.blocks) {
      X.blocks.forEach(function (b) {
        if (!K.some(function (k) { return k.md === b.md && k.mo === b.mo; })) K.push(b);
      });
    }
    // Tampilkan 'New Name' GraPARI di semua bulan (kunci r[0] tetap, hanya nama tampil r[1] yang diganti)
    if (X && X.names) {
      K.forEach(function (b) {
        b.rows.forEach(function (r) { var n = X.names[r[0]]; if (n) r[1] = n; });
      });
    }
    var maxMo = Math.max.apply(null, K.map(function (k) { return k.mo; }));

    // dropdown bulan
    var sel = document.getElementById('km');
    if (sel) {
      sel.innerHTML = MON.slice(0, maxMo + 1).map(function (m, i) { return '<option value="' + i + '">' + m + '</option>'; }).join('');
      sel.value = String(maxMo);
    }
    st.km = maxMo;

    // post.js (atasan) mengembalikan filter bulan ke nilai awal saat pindah menu.
    // Jaga agar bulan KPI yang dipilih (default: terbaru) tetap berlaku saat masuk menu KPI.
    var wanted = maxMo;
    if (sel) sel.addEventListener('change', function () { wanted = +sel.value; });
    var prevShow = window.showTab;
    if (typeof prevShow === 'function') {
      window.showTab = function (p) {
        var r = prevShow.apply(this, arguments);
        if (+p === 7 && st.km !== wanted) {
          st.km = wanted;
          if (sel) sel.value = String(wanted);
          try { renderK(); } catch (e) { console.error('kpi-ext:', e); }
        }
        return r;
      };
    }

    // export Excel: nama bulan ikut daftar baru
    if (typeof exportKPI === 'function') {
      exportKPI = async function () {
        if (noXl()) return;
        renderK();
        var wb = XLSX.utils.book_new();
        var add = function (n, aoa) { XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), n); };
        add('Filter', [['KPI GraPARI Jabar']].concat(finfo().slice(1)));
        [['kt1', 'MOMO'], ['kt2', 'TOMO']].forEach(function (p) {
          var e = EX[p[0]]; if (e) add(p[1] + ' ' + MON[st.km], aoaOf(e));
        });
        await saveFile('KPI_MOMO_TOMO_' + MON[st.km] + '.xlsx', xlsxBlob(wb));
      };
    }

    // kartu MoM di bawah tabel KPI
    var card = document.createElement('div');
    card.className = 'card';
    card.id = 'xk-mom';
    card.innerHTML =
      '<div class="hd" style="margin-bottom:6px;display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end">' +
      '<div><h2 style="margin:0"><span class="ic">📈</span>MoM KPI per GraPARI</h2>' +
      '<div class="sub">Perbandingan bulan ke bulan. Mengikuti filter Branch dan GraPARI di atas.</div></div>' +
      '<label style="margin-left:auto"><span class="sub" style="display:block">Metrik</span><select id="xk-mm"></select></label></div>' +
      '<h2 style="margin-top:12px"><span class="ic">🏬</span>MOMO</h2><div class="tw" style="max-height:520px" id="xk-mom1"></div>' +
      '<h2 style="margin-top:18px"><span class="ic">🏪</span>TOMO</h2><div class="tw" style="max-height:420px" id="xk-mom2"></div>' +
      '<p class="note">MoM = selisih nilai bulan tersebut dibanding bulan sebelumnya, dalam poin persentase (pt). ▲ naik, ▼ turun. ' +
      'Rata-rata dihitung dari GraPARI yang punya data di bulan itu. Tanda – berarti belum ada data.</p>';
    document.getElementById('pg7').appendChild(card);

    var ms = document.getElementById('xk-mm');
    ms.innerHTML = metrics().map(function (m) { return '<option value="' + esc(m.key) + '">' + esc(m.label) + '</option>'; }).join('');
    ms.value = metricKey;
    ms.onchange = function () { metricKey = ms.value; renderMoM(); };

    // sambungkan ke renderK agar ikut ter-render saat filter / bulan berubah
    var origRenderK = renderK;
    renderK = function () { origRenderK(); try { renderMoM(); } catch (e) { console.error('kpi-ext MoM:', e); } };
    renderK();

    // menu Cara Hitung KPI (file terpisah)
    var c = document.createElement('script'); c.src = 'kpi-calc.js?v=' + Date.now(); document.body.appendChild(c);
  }

  function metrics() {
    var seen = {}, list = [];
    var add = function (key, label, t, n) { if (!seen[key]) { seen[key] = 1; list.push({ key: key, label: label, t: t, n: n }); } };
    add('tot', 'KPI TOTAL', 'tot');
    ['Compliance', 'Service', 'Sales Mobile', 'Sales Fixed'].forEach(function (n) { add('p:' + n, 'Pilar – ' + n, 'p', n); });
    K.forEach(function (b) {
      b.cols.forEach(function (c) { if (c[2] === 'h') { var n = canonN(c[0]); add('h:' + n, n + ' (Hasil)', 'h', n); } });
    });
    return list;
  }

  function colIdx(b, m) {
    for (var i = 0; i < b.cols.length; i++) {
      var c = b.cols[i];
      if (m.t === 'tot' && c[2] === 'tot') return i;
      if (m.t === 'cat' && c[2] === 'cat') return i;
      if (m.t === 'p' && c[2] === 'p' && c[1] === m.n) return i;
      if (m.t === 'h' && c[2] === 'h' && canonN(c[0]) === m.n) return i;
    }
    return -1;
  }
  function valOf(b, r, m) {
    var i = colIdx(b, m);
    if (i < 0) return null;
    var v = r[i + 1];
    return typeof v === 'number' && isFinite(v) ? v : null;
  }
  var pct = function (v) { return v == null ? '–' : (v * 100).toFixed(2) + '%'; };
  function delta(a, b) {
    if (a == null || b == null) return '<td>–</td>';
    var d = (b - a) * 100;
    if (Math.abs(d) < 0.005) return '<td style="color:var(--mu)">= 0.00 pt</td>';
    return '<td class="' + (d > 0 ? 'pos' : 'neg') + '"><b>' + (d > 0 ? '▲ +' : '▼ −') + Math.abs(d).toFixed(2) + ' pt</b></td>';
  }

  function mdTable(md, m) {
    var blocks = K.filter(function (b) { return b.md === md; }).sort(function (a, b) { return a.mo - b.mo; });
    if (!blocks.length) return '<p class="note">Belum ada data.</p>';
    var pass = function (r) { return (st.b == 'ALL' || UBR.get(r[0]) == st.b) && (st.u == 'ALL' || r[0] == st.u); };
    var by = blocks.map(function (b) {
      var o = {};
      b.rows.forEach(function (r) { if (pass(r)) o[r[0]] = { r: r, v: valOf(b, r, m) }; });
      return o;
    });
    var names = {};
    by.forEach(function (o) { Object.keys(o).forEach(function (k) { names[k] = o[k].r[1]; }); });
    var keys = Object.keys(names);
    if (!keys.length) return '<p class="note">Tidak ada data untuk filter ini.</p>';
    var get = function (i, k) { return by[i][k] ? by[i][k].v : null; };
    var last = blocks.length - 1;
    keys.sort(function (a, b) {
      var x = get(last, a), y = get(last, b);
      return (y == null ? -1e9 : y) - (x == null ? -1e9 : x);
    });
    var catM = { t: 'cat' }, showCat = m.t === 'tot';

    var head = '<th style="text-align:left">GraPARI</th>' +
      blocks.map(function (b) { return '<th>' + MS[b.mo] + '</th>'; }).join('') +
      blocks.slice(1).map(function (b, i) { return '<th title="' + MS[b.mo] + ' dibanding ' + MS[blocks[i].mo] + '">MoM ' + MS[b.mo] + '</th>'; }).join('') +
      (showCat ? '<th>Kategori ' + MS[blocks[last].mo] + '</th>' : '');

    // baris rata-rata
    var avg = blocks.map(function (b, i) {
      var s = 0, n = 0;
      keys.forEach(function (k) { var v = get(i, k); if (v != null) { s += v; n++; } });
      return n ? s / n : null;
    });
    var avgRow = '<tr style="font-weight:700"><td style="text-align:left">Rata-rata (' + keys.length + ' GraPARI)</td>' +
      avg.map(function (v) { return '<td>' + pct(v) + '</td>'; }).join('') +
      avg.slice(1).map(function (v, i) { return delta(avg[i], v); }).join('') +
      (showCat ? '<td></td>' : '') + '</tr>';

    var body = keys.map(function (k) {
      var vals = blocks.map(function (b, i) { return get(i, k); });
      var cat = '';
      if (showCat) {
        var lb = by[last][k];
        var ci = lb ? colIdx(blocks[last], catM) : -1;
        var cv = ci >= 0 ? lb.r[ci + 1] : null;
        cat = '<td>' + (cv ? '<span class="pill ' + (cv == '>105%' ? 'pg' : cv == '<90%' ? 'pr' : 'py') + '">' + esc(cv) + '</span>' : '–') + '</td>';
      }
      return '<tr><td style="text-align:left">' + esc(names[k]) + '</td>' +
        vals.map(function (v) { return '<td>' + pct(v) + '</td>'; }).join('') +
        vals.slice(1).map(function (v, i) { return delta(vals[i], v); }).join('') + cat + '</tr>';
    }).join('');

    return '<table><thead><tr>' + head + '</tr></thead><tbody>' + avgRow + body + '</tbody></table>';
  }

  function renderMoM() {
    var list = metrics();
    var m = list.filter(function (x) { return x.key === metricKey; })[0] || list[0];
    var a = document.getElementById('xk-mom1'), b = document.getElementById('xk-mom2');
    if (!a || !b) return;
    a.innerHTML = mdTable('MOMO', m);
    b.innerHTML = mdTable('TOMO', m);
  }
})();
