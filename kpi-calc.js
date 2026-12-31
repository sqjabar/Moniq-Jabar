/* kpi-calc.js — menu "Cara Hitung KPI". Rumus mengikuti Real_Time_KPI.xlsx, sheet "KPI GraPARI". Tidak mengubah file atasan. */
(function () {
  'use strict';
  var pg = document.getElementById('pg7'), nav = document.getElementById('snav');
  if (!pg || typeof K === 'undefined') return;
  var div = function (a, b) { return b ? a / b : 0; };
  var ratio = function (x) { return div(x[0], x[0] + x[1]); };
  var tnps = function (x) { return div(x[0] - x[2], x[0] + x[1] + x[2]); };
  var healthy = function (x) { return div(x[0] - x[1], x[0]); };
  // [kode, nama, target, bobot (angka atau [A,B,C]), isian, fungsi pencapaian, teks rumus]
  var P = [
    ['Compliance'],
    ['1.a', 'SOP Compliance', .8, 5, ['Pencapaian (%)'], function (x) { return x[0] / 100; }, 'Nilai penilaian SOP'],
    ['1.b', 'Manage Operation Delivery', 1, 10, ['Pencapaian (%)'], function (x) { return x[0] / 100; }, 'Pemenuhan kewajiban operasional'],
    ['Service'],
    ['2.a', 'In Waiting Time', .8, 10, ['Customer Visit', 'ISLA'], function (x) { return div(x[1], x[0]); }, 'ISLA ÷ Customer Visit'],
    ['2.b', 'FCR Mobile', .95, 5, ['Data Tiket', 'Interaksi KIP'], function (x) { return x[1] ? 1 - x[0] / x[1] : 0; }, '100% − Data Tiket ÷ Interaksi KIP'],
    ['2.c', 'In SLA Mobile', .9, 5, ['Total Tiket', 'ISLA'], function (x) { return div(x[1], x[0]); }, 'ISLA ÷ Total Tiket'],
    ['2.d', 'tNPS Mobile (people)', .96, 5, ['Promotor', 'Passiver', 'Detractor'], tnps, '(Promotor − Detractor) ÷ total responden'],
    ['2.e', 'tNPS Fixed (people)', .3, 5, ['Promotor', 'Passiver', 'Detractor'], tnps, '(Promotor − Detractor) ÷ total responden'],
    ['2.h', 'tNPS Mobile (All Respon)', .8, null, ['Promotor', 'Passiver', 'Detractor'], tnps, '(Promotor − Detractor) ÷ total responden · dipantau, bobot belum ada'],
    ['2.i', 'tNPS Fixed (All Respon)', .3, null, ['Promotor', 'Passiver', 'Detractor'], tnps, '(Promotor − Detractor) ÷ total responden · dipantau, bobot belum ada'],
    ['2.f', 'Follow Up Detractor Mobile', 1, 5, ['Detractor', 'FU Detractor'], function (x) { return x[0] ? x[1] / x[0] : 1; }, 'FU ÷ Detractor (tanpa detractor = 100%)'],
    ['2.g', 'Shift to Self-care', .9, 10, ['Visit sukses My GraPARI', 'KIP My GraPARI'], ratio, 'Visit sukses ÷ (Visit sukses + KIP)'],
    ['Sales'],
    ['3.a', 'Churn Prevention Mobile', .8, [8, 9, 11], ['KIP Churn Prev.', 'KIP Berhenti KH'], ratio, 'Prevention ÷ (Prevention + Berhenti)'],
    ['3.b', 'Acquisition Mobile', .8, [11, 8, 3], ['Target 100%', 'Pencapaian'], function (x) { return div(x[1], x[0]); }, 'Pencapaian ÷ Target'],
    ['3.c', 'Healthy Acquisition Mobile', .8, [3, 5, 7], ['Qty PSB M-4', 'Churn PSB M-4'], healthy, '(Qty − Churn) ÷ Qty'],
    ['3.d', 'Churn Prevention Fixed', .75, [3, 5, 7], ['KIP Churn Prev.', 'Proses DO'], ratio, 'Prevention ÷ (Prevention + DO)'],
    ['3.e', 'Acquisition FMC', .5, [10, 6, 2], ['Target IndiHome', 'Target Orbit', 'Pencapaian'], function (x) { return div(x[2], x[0] + x[1]); }, 'Pencapaian ÷ (Target IH + Orbit)'],
    ['3.f', 'Healthy Acquisition IndiHome', .99, [5, 7, 10], ['Qty PSB M-4', 'Churn PSB M-4'], healthy, '(Qty − Churn) ÷ Qty']
  ];
  var units = {};
  K.slice().sort(function (a, b) { return a.mo - b.mo; }).forEach(function (b) {
    b.rows.forEach(function (r) { units[r[0]] = { name: r[1], ter: r[2], md: b.md }; });
  });
  var keys = Object.keys(units).sort(function (a, b) { return units[a].name.localeCompare(units[b].name); });
  var store = {}; try { store = JSON.parse(localStorage.getItem('moniqCalc') || '{}'); } catch (e) { store = {}; }
  var cur = '', ter = 'A';
  var OLD = { 1: '1.a', 2: '1.b', 4: '2.a', 5: '2.b', 6: '2.c', 7: '2.d', 8: '2.e', 9: '2.f', 10: '2.g', 12: '3.a', 13: '3.b', 14: '3.c', 15: '3.d', 16: '3.e', 17: '3.f' };
  Object.keys(store).forEach(function (u) { Object.keys(OLD).forEach(function (i) { if (store[u][i]) { store[u][OLD[i]] = store[u][i]; delete store[u][i]; } }); });
  var css = document.createElement('style');
  css.textContent = '#xc{display:none}#pg7.xcalc>*{display:none!important}#pg7.xcalc>#xc{display:block!important}#xc input{width:92px;padding:5px 6px;border:1px solid var(--bd,#ccc);border-radius:8px;background:transparent;color:inherit;font:inherit}#xc td{text-align:left;vertical-align:top}#xc label{display:inline-block;margin:0 8px 4px 0;font-size:11px;color:var(--mu)}#xc label input{display:block}#xc .g td{font-weight:700}';
  document.head.appendChild(css);
  var card = document.createElement('div'); card.className = 'card'; card.id = 'xc';
  var body = '', g = 0;
  P.forEach(function (p, i) {
    if (p.length === 1) { g++; body += '<tr class="g"><td colspan="5">' + g + '. ' + p[0] + '</td><td id="xcg' + i + '"></td></tr>'; return; }
    body += '<tr><td><b>' + p[0] + ' ' + p[1] + '</b><div class="sub">' + p[6] + '</div></td><td>' + Math.round(p[2] * 100) + '%</td><td id="xcw' + i + '"></td><td>' +
      p[4].map(function (l, j) { return '<label>' + l + '<input type="number" min="0" step="any" data-i="' + p[0] + '" data-j="' + j + '"></label>'; }).join('') +
      '</td><td id="xcm' + i + '"></td><td id="xco' + i + '"></td></tr>';
  });
  card.innerHTML = '<h2><span class="ic">🧮</span>Cara Hitung KPI GraPARI</h2>' +
    '<p class="note">Skor per KPI = (Pencapaian ÷ Target) × Bobot. KPI TOTAL = jumlah semua skor. Pilih GraPARI, lalu isi kondisi saat ini.</p>' +
    '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:8px"><select id="xcu"><option value="">— Pilih GraPARI —</option>' +
    keys.map(function (k) { return '<option value="' + k + '">' + units[k].name + ' (' + units[k].md + ')</option>'; }).join('') +
    '</select><label>Territory <select id="xct"><option>A</option><option>B</option><option>C</option></select></label><button type="button" id="xcr">Kosongkan isian</button></div>' +
    '<p class="note" id="xcn"></p><p style="font-size:20px;font-weight:700" id="xctot"></p>' +
    '<div class="tw"><table><thead><tr><th>Parameter &amp; rumus</th><th>Target</th><th>Bobot</th><th>Isian</th><th>Pencapaian</th><th>Skor</th></tr></thead><tbody>' + body + '</tbody></table></div>';
  pg.appendChild(card);
  var q = function (id) { return document.getElementById(id); };
  var vals = function () { var k = cur || '_'; return store[k] || (store[k] = {}); };
  var pct = function (v) { return (v * 100).toFixed(2) + '%'; };
  function calc() {
    var total = 0, grp = null, sum = {}, v = vals(), t = 'ABC'.indexOf(ter);
    P.forEach(function (p, i) {
      if (p.length === 1) { grp = i; sum[i] = 0; return; }
      var x = p[4].map(function (_, j) { return +((v[p[0]] || [])[j] || 0); });
      var w = Array.isArray(p[3]) ? p[3][t] : p[3], m = p[5](x), o = w === null ? 0 : m / p[2] * w / 100;
      q('xcw' + i).textContent = w === null ? '–' : w + '%'; q('xcm' + i).textContent = pct(m);
      if (w === null) {
        var ada = x.some(function (n) { return n; }), ok = m >= p[2] - 1e-9;
        q('xco' + i).innerHTML = ada ? '<span class="pill ' + (ok ? 'pg' : 'pr') + '">' + (ok ? 'Tercapai' : 'Belum') + '</span>' : '–';
      } else q('xco' + i).textContent = pct(o);
      sum[grp] += o; total += o;
    });
    Object.keys(sum).forEach(function (i) { q('xcg' + i).textContent = pct(sum[i]); });
    var c = total > 1.05 ? ['>105%', 'pg'] : total < .9 ? ['<90%', 'pr'] : ['90–105%', 'py'];
    q('xctot').innerHTML = 'KPI TOTAL: ' + pct(total) + ' <span class="pill ' + c[1] + '">' + c[0] + '</span>';
    var u = units[cur];
    q('xcn').textContent = u && u.md === 'TOMO' ? 'Catatan: unit TOMO. Data KPI TOMO memuat Quality Impact Measurement yang tidak ada di rumus ini, jadi hasilnya hanya perkiraan.' : '';
  }
  function fill() {
    var v = vals();
    card.querySelectorAll('input').forEach(function (e) { var a = v[e.dataset.i] || []; e.value = a[e.dataset.j] == null ? '' : a[e.dataset.j]; });
    calc();
  }
  var save = function () { try { localStorage.setItem('moniqCalc', JSON.stringify(store)); } catch (e) { /* penyimpanan browser tidak tersedia */ } };
  card.addEventListener('input', function (e) {
    var d = e.target.dataset; if (d.i === undefined) return;
    var v = vals(); (v[d.i] || (v[d.i] = []))[d.j] = e.target.value; save(); calc();
  });
  q('xcu').onchange = function () { cur = this.value; var u = units[cur]; if (u && /^[ABC]$/.test(u.ter)) ter = u.ter; q('xct').value = ter; fill(); };
  q('xct').onchange = function () { ter = this.value; calc(); };
  q('xcr').onclick = function () { store[cur || '_'] = {}; save(); fill(); };
  fill();

  // item menu samping, tepat di bawah KPI (post.js menggambar ulang menu, jadi dipasang kembali otomatis)
  if (!nav) return;
  var busy = false;
  var findKpi = function () {
    return Array.prototype.filter.call(nav.querySelectorAll('button'), function (e) { return !e.dataset.xc && /^\W*KPI$/.test(e.textContent.trim()); })[0];
  };
  function sync() {
    var kpi = findKpi(); if (!kpi) return;
    var mine = nav.querySelector('[data-xc]');
    if (!mine) {
      mine = document.createElement('button'); mine.type = 'button'; mine.dataset.xc = '1'; mine.className = 'it';
      mine.innerHTML = kpi.innerHTML.replace('🏆', '🧮').replace('KPI', 'Cara Hitung KPI');
      kpi.parentNode.insertBefore(mine, kpi.nextSibling);
    }
    var a = pg.classList.contains('xcalc');
    mine.classList.toggle('on', a);
    if (a) kpi.classList.remove('on'); else if (pg.offsetParent) kpi.classList.add('on');
  }
  nav.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.xc) {
      var kpi = findKpi(); busy = true; if (kpi) kpi.click(); busy = false;
      pg.classList.add('xcalc'); sync(); return;
    }
    if (!busy) { pg.classList.remove('xcalc'); setTimeout(sync, 0); }
  }, true);
  new MutationObserver(sync).observe(nav, { childList: true, subtree: true });
  sync();
})();
