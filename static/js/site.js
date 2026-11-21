/* TRAPS project page: interactive pieces. Numbers are from the paper's main results table
   (test AUROC, mean [95% CI] over five identical-split repeats). */
(function () {
  'use strict';
  var U = window.UI, $ = U.$, s = U.s, h = U.h;
  var MODELS = ['BINN', 'GraphPath', 'PATH'];
  var MCOL = { BINN: '#0072B2', GraphPath: '#E69F00', PATH: '#009E73' };
  var COH = ['Breast', 'Lung', 'Prostate', 'Head & Neck', 'Thyroid'];
  var HEADS = ['TMT', 'RT', 'OS'];
  var HEADN = { TMT: 'Targeted molecular therapy', RT: 'Radiation therapy', OS: 'Overall survival ≥ 6 months' };
  // A[cohort][head][model] = [mean, lo, hi]
  var A = {
    'Breast': { TMT: { BINN: [.52, .40, .65], GraphPath: [.57, .52, .63], PATH: [.50, .43, .57] },
                RT: { BINN: [.53, .47, .59], GraphPath: [.58, .47, .69], PATH: [.51, .41, .62] },
                OS: { BINN: [.66, .60, .72], GraphPath: [.56, .50, .61], PATH: [.53, .49, .58] } },
    'Lung': { TMT: { BINN: [.54, .53, .56], GraphPath: [.49, .47, .51], PATH: [.48, .43, .54] },
              RT: { BINN: [.55, .47, .63], GraphPath: [.50, .49, .52], PATH: [.54, .47, .61] },
              OS: { BINN: [.57, .51, .62], GraphPath: [.49, .44, .55], PATH: [.52, .47, .58] } },
    'Prostate': { TMT: { BINN: [.80, .70, .90], GraphPath: [.79, .70, .88], PATH: [.82, .72, .92] },
                  RT: { BINN: [.69, .50, .88], GraphPath: [.62, .42, .82], PATH: [.66, .53, .79] },
                  OS: { BINN: [.73, .63, .82], GraphPath: [.66, .53, .78], PATH: [.45, .27, .63] } },
    'Head & Neck': { TMT: { BINN: [.62, .55, .70], GraphPath: [.58, .53, .63], PATH: [.57, .49, .66] },
                     RT: { BINN: [.63, .58, .69], GraphPath: [.56, .49, .63], PATH: [.53, .46, .60] },
                     OS: { BINN: [.70, .61, .78], GraphPath: [.67, .49, .86], PATH: [.70, .50, .91] } },
    'Thyroid': { TMT: { BINN: [.64, .24, 1.04], GraphPath: [.71, .50, .93], PATH: [.76, .48, 1.04] },
                 RT: { BINN: [.31, .12, .51], GraphPath: [.37, .13, .60], PATH: [.34, .23, .45] },
                 OS: { BINN: [.20], GraphPath: [.10], PATH: [.30] } }
  };
  var SIG = {
    'Breast|OS': 'BINN beats GraphPath (ΔAUROC 0.10, p = 0.010) and PATH (ΔAUROC 0.14, p = 0.001). Significant.',
    'Head & Neck|RT': 'BINN beats GraphPath (ΔAUROC 0.06, p = 0.013). Significant.'
  };
  var NOTE = {
    'Prostate|TMT': 'All three models reach about 0.80, and none is significantly better. The cohort decides, not the model.',
    'Thyroid|OS': 'Degenerate cell: the cohort has a single OS-negative patient, so there is no reliable interval.',
    'Thyroid|TMT': 'Only 7 positive patients: the intervals run past 1.0 and nothing is resolved.',
    'Lung|OS': 'BINN leads, but the intervals overlap.',
    'Prostate|OS': 'BINN leads, but the intervals overlap.'
  };
  function f2(v) { return v.toFixed(2); }
  function sigModel(c, hd, m) { return m === 'BINN' && !!SIG[c + '|' + hd]; }

  /* ---------- hero: cohort x head forest plot ---------- */
  (function () {
    var host = $('demo'); if (!host) return;
    var coh = 'Breast', hd = 'OS';
    var ctl = $('demo-ctl');
    var cb = U.seg(ctl, COH, coh, function (o) { coh = o; draw(); }, 'Cohort');
    U.seg(ctl, HEADS, hd, function (o) { hd = o; draw(); }, 'Clinical head');
    var plot = $('demo-plot');
    var redraw = U.responsive(plot, function () { draw(); });
    function draw() {
      var W = plot.clientWidth; if (!W) return;
      plot.innerHTML = '';
      var lw = 96, rh = 44, H = 3 * rh + 50, x0 = lw, x1 = W - 70, y0 = 6, y1 = H - 38;
      var X = function (v) { return x0 + Math.max(0, Math.min(1, v)) * (x1 - x0); };
      var svg = s('svg', { class: 'ch', width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Test AUROC with 95% intervals for ' + coh + ' ' + hd });
      U.axis(svg, x0, x1, y0, y1, [0, .25, .5, .75, 1].map(function (v) { return [X(v), v.toFixed(2)]; }), [], 'Test AUROC (mean and 95% CI over five repeats)', null);
      svg.appendChild(s('rect', { x: X(0), y: y0, width: X(.5) - X(0), height: y1 - y0, fill: '#f3f5f8' }));
      svg.appendChild(s('line', { x1: X(.5), x2: X(.5), y1: y0, y2: y1, stroke: '#9aa7b6', 'stroke-dasharray': '4 4' }));
      svg.appendChild(s('text', { x: X(.5) - 6, y: y0 + 12, 'text-anchor': 'end', class: 'tick' }, 'chance'));
      MODELS.forEach(function (m, i) {
        var v = A[coh][hd][m], cy = y0 + 18 + i * rh;
        svg.appendChild(s('text', { x: x0 - 10, y: cy + 4, 'text-anchor': 'end', class: 'lab b', fill: MCOL[m] }, m));
        var g = s('g', { class: 'pt' });
        if (v.length === 3) {
          g.appendChild(s('line', { x1: X(v[1]), x2: X(v[2]), y1: cy, y2: cy, stroke: MCOL[m], 'stroke-width': 4, 'stroke-linecap': 'round', opacity: .45 }));
          [v[1], v[2]].forEach(function (e) { g.appendChild(s('line', { x1: X(e), x2: X(e), y1: cy - 7, y2: cy + 7, stroke: MCOL[m], 'stroke-width': 2 })); });
        }
        g.appendChild(s('circle', { cx: X(v[0]), cy: cy, r: 8, fill: MCOL[m], stroke: '#fff', 'stroke-width': 2 }));
        svg.appendChild(g);
        svg.appendChild(s('text', { x: x1 + 8, y: cy + 4, class: 'tick', 'font-weight': 700, fill: '#24303d' }, f2(v[0]) + (sigModel(coh, hd, m) ? ' ★' : '')));
        U.tip(g, function () { return '<span class="sw" style="background:' + MCOL[m] + '"></span><b>' + m + '</b> · ' + coh + ' · ' + hd + '<br>AUROC <b>' + f2(v[0]) + '</b>' + (v.length === 3 ? ' [' + f2(v[1]) + ', ' + f2(v[2]) + ']' : ' (single value, no reliable CI)'); });
      });
      plot.appendChild(svg);
      var k = coh + '|' + hd, n = $('demo-note');
      n.innerHTML = '<b>' + coh + ', ' + HEADN[hd].toLowerCase() + '.</b> ' + (SIG[k] ? '<span style="color:#146c43">★ ' + SIG[k] + '</span>' : NOTE[k] || 'The 95% intervals overlap: no model is resolved as better here.');
    }
    U.autocycle(host, [cb], 3000);
  })();

  /* ---------- heatmap ---------- */
  (function () {
    var host = $('heat'); if (!host) return;
    var hd = 'TMT';
    var box = U.seg($('heat-ctl'), HEADS, hd, function (o) { hd = o; paint(); }, 'Clinical head');
    function col(v) {
      var t = Math.max(0, Math.min(1, (v - .3) / .55));
      var a = [240, 246, 252], b = [8, 48, 107];
      var c = a.map(function (x, i) { return Math.round(x + (b[i] - x) * t); });
      return 'rgb(' + c.join(',') + ')';
    }
    function paint() {
      host.innerHTML = '';
      host.style.gridTemplateColumns = 'minmax(84px, 1.1fr) repeat(3, minmax(0, 1fr))';
      host.appendChild(h('div', {}, ''));
      MODELS.forEach(function (m) { host.appendChild(h('div', { class: 'hd', style: 'color:' + MCOL[m] }, m)); });
      COH.forEach(function (c) {
        host.appendChild(h('div', { class: 'rl' }, c));
        MODELS.forEach(function (m) {
          var v = A[c][hd][m];
          var el = h('div', { class: 'c' + (sigModel(c, hd, m) ? ' sig' : ''), style: 'background:' + col(v[0]) + ';color:' + (v[0] > .6 ? '#fff' : '#24303d') }, f2(v[0]) + (v.length < 3 ? '<sup>†</sup>' : ''));
          U.tip(el, function () { return '<b>' + m + '</b> · ' + c + ' · ' + hd + '<br>AUROC <b>' + f2(v[0]) + '</b>' + (v.length === 3 ? ' [' + f2(v[1]) + ', ' + f2(v[2]) + ']' : '<br>degenerate cell, no reliable CI') + (sigModel(c, hd, m) ? '<br>★ ' + SIG[c + '|' + hd] : ''); });
          host.appendChild(el);
        });
      });
    }
    paint();
    U.autocycle(host.parentNode, [box], 3600);
  })();

  /* ---------- single split vs five repeats ---------- */
  (function () {
    var host = $('split'); if (!host) return;
    var mode = 'Five repeats';
    var box = U.seg($('split-ctl'), ['Single split', 'Five repeats'], mode, function (o) { mode = o; redraw(); }, 'Evaluation');
    var plot = h('div'); host.appendChild(plot);
    var redraw = U.responsive(plot, draw);
    function draw(W) {
      plot.innerHTML = '';
      var rh = 40, H = 3 * rh + 46, x0 = 96, x1 = W - 70, y0 = 6, y1 = H - 36, X = function (v) { return x0 + (v - .6) / .4 * (x1 - x0); };
      var svg = s('svg', { class: 'ch', width: W, height: H, viewBox: '0 0 ' + W + ' ' + H });
      U.axis(svg, x0, x1, y0, y1, [.6, .7, .8, .9, 1].map(function (v) { return [X(v), v.toFixed(1)]; }), [], 'Prostate TMT, test AUROC', null);
      MODELS.forEach(function (m, i) {
        var cy = y0 + 18 + i * rh, v = A.Prostate.TMT[m], single = m === 'GraphPath' && mode === 'Single split';
        svg.appendChild(s('text', { x: x0 - 10, y: cy + 4, 'text-anchor': 'end', class: 'lab b', fill: MCOL[m] }, m));
        if (mode === 'Five repeats') svg.appendChild(s('line', { x1: X(v[1]), x2: X(Math.min(1, v[2])), y1: cy, y2: cy, stroke: MCOL[m], 'stroke-width': 4, 'stroke-linecap': 'round', opacity: .45 }));
        var val = single ? .92 : v[0];
        if (mode === 'Single split' && m !== 'GraphPath') { svg.appendChild(s('text', { x: X(.6) + 6, y: cy + 4, class: 'tick' }, 'not reported in isolation')); return; }
        svg.appendChild(s('circle', { cx: X(val), cy: cy, r: 8, fill: MCOL[m], stroke: '#fff', 'stroke-width': 2, style: 'transition:cx .6s' }));
        svg.appendChild(s('text', { x: x1 + 8, y: cy + 4, class: 'tick', 'font-weight': 700, fill: '#24303d' }, val.toFixed(2)));
      });
      plot.appendChild(svg);
      $('split-note').innerHTML = mode === 'Single split' ? 'Evaluated in isolation on one split, GraphPath reports <b>0.92</b> on prostate TMT.' : 'Across five identical-fold repeats it becomes <b>0.79 [0.70, 0.88]</b>, level with BINN (0.80) and PATH (0.82).';
    }
    U.autocycle(host, [box], 3000);
  })();
})();
