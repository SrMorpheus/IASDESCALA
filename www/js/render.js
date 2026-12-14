/* Desenha a escala de pregadores num <canvas>, no estilo do calendário oficial. */
(function () {
  var MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  var DIAS_TITULO = { 6: 'Sábados', 0: 'Domingos', 1: 'Segundas', 2: 'Terças', 3: 'Quartas-feiras', 4: 'Quintas', 5: 'Sextas' };
  var ORDEM = [6, 0, 1, 2, 3, 4, 5];
  var EX = 0; // espaço extra por culto, para preencher páginas altas

  var THEMES = {
    roxo: { nome: 'Roxo oficial', bg: '#0D0C22', glow: '#4B2C91', card: '#1B1938', cardBorder: null, line: '#2F2C58', accent: '#B9A6FF', hi: '#F6B46B', title: '#FFFFFF', text: '#EEEDF8', muted: '#A9A6C8', sub: '#D6D3EE', box: 'outline', logos: 'branco' },
    claro: { nome: 'Claro', bg: '#FBF6F4', glow: '#DCC9EE', card: '#FFFFFF', cardBorder: '#E6DDEE', line: '#ECE5F2', accent: '#57356F', hi: '#8A4A26', title: '#3D2353', text: '#2B2333', muted: '#7C7189', sub: '#5A4F66', box: 'filled', boxFill: '#57356F', logos: 'roxo' },
    vinho: { nome: 'Vinho MM', bg: '#2E0B22', glow: null, card: '#44152F', cardBorder: null, line: '#5C2444', accent: '#F7A8C4', hi: '#F5C46B', title: '#FFFFFF', text: '#F6EAF0', muted: '#CDB3C0', sub: '#E6CFDA', box: 'outline', logos: 'branco' }
  };
  var FORMATS = {
    a4: { nome: 'Folha A4', w: 1240, h: 1754 },
    quadrado: { nome: 'Quadrado', w: 1080, h: 1080 },
    story: { nome: 'Story', w: 1080, h: 1920 }
  };

  var logoCache = {};
  function loadImg(src) {
    if (logoCache[src]) return logoCache[src];
    logoCache[src] = new Promise(function (res) {
      var im = new Image();
      im.onload = function () { res(im); };
      im.onerror = function () { res(null); };
      im.src = src;
    });
    return logoCache[src];
  }

  function parseDate(s) { var p = s.split('-'); return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])); }
  function dd(s) { return s.slice(8, 10); }
  function ddmm(s) { return s.slice(8, 10) + '/' + s.slice(5, 7); }

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  function setLS(ctx, px) { if ('letterSpacing' in ctx) ctx.letterSpacing = px + 'px'; }

  function wrap(ctx, text, maxW) {
    var words = String(text).split(/\s+/), lines = [], cur = '';
    words.forEach(function (w) {
      var t = cur ? cur + ' ' + w : w;
      if (ctx.measureText(t).width <= maxW || !cur) cur = t; else { lines.push(cur); cur = w; }
    });
    if (cur) lines.push(cur);
    return lines;
  }

  function groupsFor(escala) {
    var normal = escala.cultos.filter(function (c) { return !c.periodo; }), porData = {};
    normal.forEach(function (c) { porData[c.data] = (porData[c.data] || 0) + 1; });
    // mostra o horário só quando o mesmo dia tem mais de um culto
    normal = normal.map(function (c) { var o = Object.assign({}, c); o._turno = porData[c.data] > 1 && !!c.turno; return o; });
    var byDay = {};
    normal.forEach(function (c) { var d = parseDate(c.data).getDay(); (byDay[d] = byDay[d] || []).push(c); });
    var groups = [];
    ORDEM.forEach(function (d) { if (byDay[d]) groups.push({ titulo: DIAS_TITULO[d], cultos: byDay[d].sort(function (a, b) { return a.data < b.data ? -1 : a.data > b.data ? 1 : ['Manhã', 'Tarde', 'Noite'].indexOf(a.turno) - ['Manhã', 'Tarde', 'Noite'].indexOf(b.turno); }) }); });
    var periods = (escala.periodos || []).map(function (p) {
      var cs = escala.cultos.filter(function (c) { return c.periodo === p.nome; }).sort(function (a, b) { return a.data < b.data ? -1 : 1; });
      return { titulo: p.nome + ' · ' + ddmm(p.inicio) + ' a ' + ddmm(p.fim), cultos: cs };
    }).filter(function (p) { return p.cultos.length; });
    return { groups: groups, periods: periods };
  }

  /* Mede ou desenha uma entrada (um culto). Devolve a altura. */
  function entry(ctx, T, c, x, y, w, u, draw, showWeekday) {
    var numW = 44 * u, gap = 14 * u, tx = x + numW + gap, tw = w - numW - gap;
    var pad = 12 * u + EX / 2, h = 0, lines = [];
    var topo = [c._turno ? c.turno : '', c.programacao].filter(Boolean).join(' · ');
    if (topo) {
      ctx.font = '600 ' + (12.5 * u) + 'px Montserrat'; setLS(ctx, 0.8 * u);
      wrap(ctx, topo.toUpperCase(), tw).forEach(function (l) { lines.push({ t: l, f: ctx.font, ls: 0.8 * u, c: c.programacao ? T.hi : T.accent, lh: 16 * u }); });
    }
    setLS(ctx, 0);
    var nome = c.pregador ? ((c.funcao === 'Responsável' ? 'Resp.: ' : 'Pregador: ') + c.pregador) : 'A definir';
    ctx.font = (c.pregador ? '600 ' : '500 ') + (17 * u) + 'px Inter';
    wrap(ctx, nome, tw).forEach(function (l) { lines.push({ t: l, f: ctx.font, ls: 0, c: c.pregador ? T.title : T.muted, lh: 22 * u }); });
    if (c.plataforma) {
      ctx.font = '400 ' + (14 * u) + 'px Inter';
      wrap(ctx, 'Plataforma: ' + c.plataforma, tw).forEach(function (l) { lines.push({ t: l, f: ctx.font, ls: 0, c: T.sub, lh: 19 * u }); });
    }
    if (c.obs) {
      ctx.font = 'italic 400 ' + (13.5 * u) + 'px Inter';
      wrap(ctx, c.obs, tw).forEach(function (l) { lines.push({ t: l, f: ctx.font, ls: 0, c: T.muted, lh: 18 * u }); });
    }
    lines.forEach(function (l) { h += l.lh; });
    var numH = showWeekday ? 44 * u : 30 * u;
    var total = pad * 2 + Math.max(numH, h);
    if (draw) {
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = c.programacao ? T.hi : T.accent;
      ctx.font = '800 ' + (28 * u) + 'px Montserrat'; setLS(ctx, 0);
      ctx.fillText(dd(c.data), x, y + pad + 26 * u);
      if (showWeekday) {
        ctx.fillStyle = T.muted; ctx.font = '700 ' + (11 * u) + 'px Montserrat'; setLS(ctx, 0.8 * u);
        ctx.fillText(['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'][parseDate(c.data).getDay()], x + 2 * u, y + pad + 42 * u);
      }
      var ty = y + pad;
      lines.forEach(function (l) {
        ctx.font = l.f; setLS(ctx, l.ls); ctx.fillStyle = l.c;
        ctx.fillText(l.t, tx, ty + l.lh * 0.78);
        ty += l.lh;
      });
      setLS(ctx, 0);
    }
    return total;
  }

  function cardBox(ctx, T, x, y, w, h, u) {
    rr(ctx, x, y, w, h, 16 * u); ctx.fillStyle = T.card; ctx.fill();
    if (T.cardBorder) { ctx.lineWidth = 1.5 * u; ctx.strokeStyle = T.cardBorder; ctx.stroke(); }
  }
  function hline(ctx, T, x, y, w, u) { ctx.fillStyle = T.line; ctx.fillRect(x, y, w, Math.max(1, 1 * u)); }

  /* Faz o layout inteiro numa escala k. Devolve a altura usada. */
  function layout(ctx, W, H, k, escala, igreja, T, logos, draw, kb) {
    var u = (W / 1080) * k, ub = u * (kb || 1), top = 56 * u;
    var P = Math.max(40 * (W / 1080), Math.min(64 * u, 80 * (W / 1080)));
    var y = top, inner = W - 2 * P;
    // Cabeçalho
    var titleSize = 60 * u, lh = 63 * u;
    var leftH = 18 * u + 10 * u + lh * 2;
    var mes = escala.rotulo || MESES[escala.mes - 1], semNum = !!escala.rotulo;
    ctx.font = '800 ' + (46 * u) + 'px Montserrat'; setLS(ctx, 0);
    var mesW = ctx.measureText(mes).width;
    ctx.font = '500 ' + (40 * u) + 'px Montserrat';
    var numW = semNum ? -34 * u : ctx.measureText(String(escala.mes).padStart(2, '0')).width;
    var boxW = 24 * u + numW + 16 * u + 2 * u + 16 * u + mesW + 24 * u, boxH = 66 * u;
    var rightH = boxH + 12 * u + 30 * u;
    ctx.font = '800 ' + titleSize + 'px Montserrat';
    var tW = ctx.measureText('Pregadores').width;
    if (tW + 32 * u + boxW > inner) { titleSize = titleSize * (inner - boxW - 32 * u) / tW; lh = titleSize * 1.05; leftH = 18 * u + 10 * u + lh * 2; }
    var headH = Math.max(leftH, rightH);
    if (draw) {
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = T.accent; ctx.font = '700 ' + (16 * u) + 'px Montserrat'; setLS(ctx, 2.8 * u);
      ctx.fillText((igreja || '').toUpperCase(), P, y + 14 * u);
      setLS(ctx, 0); ctx.fillStyle = T.title; ctx.font = '800 ' + titleSize + 'px Montserrat';
      ctx.fillText('Escala de', P, y + 28 * u + lh * 0.8);
      ctx.fillText('Pregadores', P, y + 28 * u + lh * 1.8);
      var bx = W - P - boxW, by = y + (headH - rightH);
      if (T.box === 'filled') { ctx.fillStyle = T.boxFill; rr(ctx, bx, by, boxW, boxH, 4 * u); ctx.fill(); }
      else { ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2 * u; rr(ctx, bx, by, boxW, boxH, 4 * u); ctx.stroke(); }
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '500 ' + (40 * u) + 'px Montserrat';
      if (!semNum) {
        ctx.fillText(String(escala.mes).padStart(2, '0'), bx + 24 * u, by + boxH / 2 + 14 * u);
        ctx.fillRect(bx + 24 * u + numW + 16 * u, by + 11 * u, 2 * u, boxH - 22 * u);
      }
      ctx.font = '800 ' + (46 * u) + 'px Montserrat';
      ctx.fillText(mes, bx + 24 * u + numW + 34 * u, by + boxH / 2 + 16 * u);
      ctx.fillStyle = T.accent; ctx.font = '800 ' + (28 * u) + 'px Montserrat'; setLS(ctx, 3.4 * u);
      ctx.textAlign = 'right'; ctx.fillText(String(escala.ano), W - P, by + boxH + 12 * u + 26 * u); ctx.textAlign = 'left';
      setLS(ctx, 0);
    }
    y += headH + 32 * u;

    // Colunas por dia da semana (ub = escala do corpo)
    var g = groupsFor(escala), gap = 16 * ub;
    var cols = Math.min(3, Math.max(1, g.groups.length));
    var cw = (inner - (cols - 1) * gap) / cols;
    for (var r = 0; r < g.groups.length; r += cols) {
      var rowGroups = g.groups.slice(r, r + cols), heights = [];
      rowGroups.forEach(function (gr) {
        var h = 20 * ub + 22 * ub + 10 * ub;
        gr.cultos.forEach(function (c) { h += entry(ctx, T, c, 0, 0, cw - 40 * ub, ub, false); });
        heights.push(h + 14 * ub);
      });
      var rowH = Math.max.apply(null, heights);
      if (draw) {
        rowGroups.forEach(function (gr, i) {
          var x = P + i * (cw + gap);
          cardBox(ctx, T, x, y, cw, rowH, ub);
          ctx.fillStyle = T.title; var ts = 18 * ub; ctx.font = '800 ' + ts + 'px Montserrat'; setLS(ctx, 1.8 * ub);
          var tw0 = ctx.measureText(gr.titulo.toUpperCase()).width; if (tw0 > cw - 40 * ub) { ts = ts * (cw - 40 * ub) / tw0; ctx.font = '800 ' + ts + 'px Montserrat'; setLS(ctx, 1.8 * ub * ts / (18 * ub)); }
          ctx.fillText(gr.titulo.toUpperCase(), x + 20 * ub, y + 20 * ub + 17 * ub); setLS(ctx, 0);
          var ey = y + 20 * ub + 22 * ub + 10 * ub;
          gr.cultos.forEach(function (c) {
            hline(ctx, T, x + 20 * ub, ey, cw - 40 * ub, ub);
            ey += entry(ctx, T, c, x + 20 * ub, ey, cw - 40 * ub, ub, true);
          });
        });
      }
      y += rowH + gap;
    }

    // Períodos especiais (evangelismo etc.)
    g.periods.forEach(function (p) {
      var pc = Math.min(3, p.cultos.length), pw = (inner - 40 * ub - (pc - 1) * gap) / pc;
      var rows = [], h = 20 * ub + 24 * ub + 10 * ub;
      for (var i = 0; i < p.cultos.length; i += pc) {
        var hs = p.cultos.slice(i, i + pc).map(function (c) { return entry(ctx, T, c, 0, 0, pw, ub, false, true); });
        rows.push(Math.max.apply(null, hs)); h += rows[rows.length - 1];
      }
      h += 14 * ub;
      if (draw) {
        cardBox(ctx, T, P, y, inner, h, ub);
        ctx.strokeStyle = T.hi; ctx.lineWidth = 2 * ub; rr(ctx, P, y, inner, h, 16 * ub); ctx.stroke();
        ctx.fillStyle = T.hi; ctx.font = '800 ' + (19 * ub) + 'px Montserrat'; setLS(ctx, 1.2 * ub);
        ctx.fillText(p.titulo.toUpperCase(), P + 20 * ub, y + 20 * ub + 18 * ub); setLS(ctx, 0);
        var ey = y + 20 * ub + 24 * ub + 10 * ub;
        rows.forEach(function (rh, ri) {
          hline(ctx, T, P + 20 * ub, ey, inner - 40 * ub, ub);
          p.cultos.slice(ri * pc, ri * pc + pc).forEach(function (c, ci) {
            entry(ctx, T, c, P + 20 * ub + ci * (pw + gap), ey, pw, ub, true, true);
          });
          ey += rh;
        });
      }
      y += h + gap;
    });

    // Rodapé
    var footH = 50 * u;
    var used = y - gap + 32 * u + footH + 48 * u;
    if (draw) {
      var fy = H - 48 * u - footH;
      var lx = W - P;
      if (logos.adv) { var ah = 48 * u, aw = ah * logos.adv.width / logos.adv.height; lx -= aw; ctx.drawImage(logos.adv, lx, fy + (footH - ah) / 2, aw, ah); lx -= 28 * u; }
      if (logos.int) { var ih = 42 * u, iw = ih * logos.int.width / logos.int.height; lx -= iw; ctx.drawImage(logos.int, lx, fy + (footH - ih) / 2, iw, ih); lx -= 24 * u; }
      if (escala.incluirCal) {
        ctx.fillStyle = T.sub; ctx.font = '400 ' + (15 * u) + 'px Inter';
        var ft = wrap(ctx, 'Programações conforme o Calendário Oficial ' + escala.ano + ' · Missão Pará-Amapá', lx - P);
        ft.slice(0, 2).forEach(function (l, i) { ctx.fillText(l, P, fy + footH / 2 + 5 * u + (i - (ft.length > 1 ? 0.5 : 0)) * 20 * u); });
      }
    }
    return used;
  }

  async function draw(canvas, escala, igreja, opts) {
    opts = opts || {};
    var F = FORMATS[opts.format] || FORMATS.a4, T = THEMES[opts.theme] || THEMES.roxo, ratio = opts.ratio || 1;
    try { await Promise.all([document.fonts.load('800 20px Montserrat'), document.fonts.load('600 20px Montserrat'), document.fonts.load('700 20px Montserrat'), document.fonts.load('600 20px Inter'), document.fonts.load('500 20px Inter'), document.fonts.load('400 20px Inter')]); } catch (e) {}
    var suf = T.logos === 'roxo' ? '-roxo' : '';
    var logos = { adv: await loadImg('img/adventista' + suf + '.png'), int: await loadImg('img/integrados' + suf + '.png') };
    var W = F.w, H = F.h;
    canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    // procura a maior escala que cabe na página
    var lo = 0.35, hi = 1.25;
    for (var i = 0; i < 18; i++) {
      var mid = (lo + hi) / 2;
      if (layout(ctx, W, H, mid, escala, igreja, T, logos, false) <= H) lo = mid; else hi = mid;
    }
    var k = lo, kb = 1;
    EX = 0;
    if (k >= 1.2) { // pouca coisa: aumenta só o conteúdo, não o título
      var lo2 = 1, hi2 = 2.2;
      var gs = groupsFor(escala).groups.length, colsB = Math.min(3, Math.max(1, gs));
      var cabe = function (kb2) { // o texto de cada culto precisa de largura mínima para não quebrar palavra
        var ub = (W / 1080) * k * kb2, P2 = Math.max(40 * (W / 1080), Math.min(64 * (W / 1080) * k, 80 * (W / 1080)));
        var cw = (W - 2 * P2 - (colsB - 1) * 16 * ub) / colsB;
        return cw - 98 * ub >= 230 * (W / 1080) * k;
      };
      for (var j = 0; j < 14; j++) { var m2 = (lo2 + hi2) / 2; if (cabe(m2) && layout(ctx, W, H, k, escala, igreja, T, logos, false, m2) <= H) lo2 = m2; else hi2 = m2; }
      kb = lo2;
    }
    var used = layout(ctx, W, H, k, escala, igreja, T, logos, false, kb);
    var g0 = groupsFor(escala), cols0 = Math.min(3, Math.max(1, g0.groups.length)), n = 0;
    for (var r0 = 0; r0 < g0.groups.length; r0 += cols0) n += Math.max.apply(null, g0.groups.slice(r0, r0 + cols0).map(function (x) { return x.cultos.length; }));
    g0.periods.forEach(function (pp) { n += Math.ceil(pp.cultos.length / Math.min(3, pp.cultos.length)); });
    if (n && H - used > 0) EX = Math.min((H - used) * 0.85 / n, 110 * (W / 1080));
    ctx.fillStyle = T.bg; ctx.fillRect(0, 0, W, H);
    if (T.glow) {
      var gr = ctx.createRadialGradient(W, 0, 0, W, 0, W * 0.75);
      gr.addColorStop(0, T.glow); gr.addColorStop(1, T.bg);
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    }
    layout(ctx, W, H, k, escala, igreja, T, logos, true, kb);
    return canvas;
  }

  /* ---------- Escala completa: um cartão por culto, com todas as funções; várias páginas ---------- */
  function header(ctx, T, W, u, P, y, escala, igreja, titulo2, pequeno) {
    var mes = escala.rotulo || MESES[escala.mes - 1], semNum = !!escala.rotulo;
    if (pequeno) {
      ctx.fillStyle = T.title; ctx.font = '800 ' + (26 * u) + 'px Montserrat'; setLS(ctx, 0);
      ctx.fillText('Escala de ' + titulo2 + ' · ' + mes + (semNum ? '' : ' ' + escala.ano), P, y + 26 * u);
      ctx.fillStyle = T.accent; ctx.font = '700 ' + (13 * u) + 'px Montserrat'; setLS(ctx, 2 * u);
      ctx.textAlign = 'right'; ctx.fillText((igreja || '').toUpperCase(), W - P, y + 24 * u); ctx.textAlign = 'left'; setLS(ctx, 0);
      return 44 * u;
    }
    ctx.fillStyle = T.accent; ctx.font = '700 ' + (16 * u) + 'px Montserrat'; setLS(ctx, 2.8 * u);
    ctx.fillText((igreja || '').toUpperCase(), P, y + 14 * u); setLS(ctx, 0);
    ctx.fillStyle = T.title; ctx.font = '800 ' + (54 * u) + 'px Montserrat';
    ctx.fillText('Escala de', P, y + 26 * u + 46 * u); ctx.fillText(titulo2, P, y + 26 * u + 103 * u);
    ctx.font = '800 ' + (42 * u) + 'px Montserrat'; var mesW = ctx.measureText(mes).width;
    ctx.font = '500 ' + (36 * u) + 'px Montserrat'; var numW = semNum ? -30 * u : ctx.measureText(String(escala.mes).padStart(2, '0')).width;
    var boxW = 22 * u + numW + 30 * u + mesW + 22 * u, boxH = 60 * u, bx = W - P - boxW, by = y + 30 * u;
    if (T.box === 'filled') { ctx.fillStyle = T.boxFill; rr(ctx, bx, by, boxW, boxH, 4 * u); ctx.fill(); }
    else { ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2 * u; rr(ctx, bx, by, boxW, boxH, 4 * u); ctx.stroke(); }
    ctx.fillStyle = '#FFFFFF';
    if (!semNum) { ctx.fillText(String(escala.mes).padStart(2, '0'), bx + 22 * u, by + boxH / 2 + 13 * u); ctx.fillRect(bx + 22 * u + numW + 14 * u, by + 10 * u, 2 * u, boxH - 20 * u); }
    ctx.font = '800 ' + (42 * u) + 'px Montserrat'; ctx.fillText(mes, bx + 22 * u + numW + 30 * u, by + boxH / 2 + 15 * u);
    ctx.fillStyle = T.accent; ctx.font = '800 ' + (26 * u) + 'px Montserrat'; setLS(ctx, 3 * u);
    ctx.textAlign = 'right'; ctx.fillText(String(escala.ano), W - P, by + boxH + 34 * u); ctx.textAlign = 'left'; setLS(ctx, 0);
    return 150 * u;
  }

  /* cards: [{data, dia, turno, programacao, pregador (texto pronto), pares: [[função, nome]]}] */
  function cardEquipe(ctx, T, card, x, y, w, u, cols, draw) {
    var pad = 18 * u, numW = 58 * u, tx = x + pad + numW, tw = w - pad * 2 - numW, h = pad;
    var topo = [card.dia + (card.turno ? ' · ' + card.turno : ''), card.programacao].filter(Boolean).join(' · ').toUpperCase();
    ctx.font = '700 ' + (13 * u) + 'px Montserrat'; setLS(ctx, 0.9 * u);
    var l1 = wrap(ctx, topo, tw); setLS(ctx, 0);
    ctx.font = '600 ' + (18 * u) + 'px Inter';
    var l2 = wrap(ctx, card.pregador, tw);
    var headH = Math.max(36 * u, l1.length * 17 * u + 4 * u + l2.length * 23 * u);
    if (draw) {
      ctx.fillStyle = card.programacao ? T.hi : T.accent; ctx.font = '800 ' + (34 * u) + 'px Montserrat';
      ctx.fillText(card.data.slice(8), x + pad, y + pad + 30 * u);
      ctx.font = '700 ' + (13 * u) + 'px Montserrat'; setLS(ctx, 0.9 * u); ctx.fillStyle = card.programacao ? T.hi : T.accent;
      l1.forEach(function (l, i) { ctx.fillText(l, tx, y + pad + 12 * u + i * 17 * u); }); setLS(ctx, 0);
      ctx.font = '600 ' + (18 * u) + 'px Inter'; ctx.fillStyle = card.pregadorVazio ? T.muted : T.title;
      l2.forEach(function (l, i) { ctx.fillText(l, tx, y + pad + l1.length * 17 * u + 4 * u + 16 * u + i * 23 * u); });
    }
    h += headH + 12 * u;
    var gap = 14 * u, cw = (w - pad * 2 - gap * (cols - 1)) / cols;
    for (var r = 0; r < card.pares.length; r += cols) {
      var row = card.pares.slice(r, r + cols), rowH = 0, cells = [];
      row.forEach(function (pr) {
        ctx.font = '600 ' + (11.5 * u) + 'px Montserrat'; setLS(ctx, 0.5 * u);
        var lab = wrap(ctx, pr[0].toUpperCase(), cw); setLS(ctx, 0);
        ctx.font = (pr[1] ? '500 ' : '400 ') + (15.5 * u) + 'px Inter';
        var val = wrap(ctx, pr[1] || '—', cw);
        var ch = lab.length * 14 * u + 3 * u + val.length * 20 * u;
        cells.push({ lab: lab, val: val, vazio: !pr[1] }); rowH = Math.max(rowH, ch);
      });
      if (draw) {
        ctx.fillStyle = T.line; ctx.fillRect(x + pad, y + h - 6 * u, w - pad * 2, Math.max(1, u));
        cells.forEach(function (c, i) {
          var cx = x + pad + i * (cw + gap), cy = y + h + 6 * u;
          ctx.font = '600 ' + (11.5 * u) + 'px Montserrat'; setLS(ctx, 0.5 * u); ctx.fillStyle = T.muted;
          c.lab.forEach(function (l, k) { ctx.fillText(l, cx, cy + 10 * u + k * 14 * u); }); setLS(ctx, 0);
          ctx.font = (c.vazio ? '400 ' : '500 ') + (15.5 * u) + 'px Inter'; ctx.fillStyle = c.vazio ? T.muted : T.text;
          c.val.forEach(function (l, k) { ctx.fillText(l, cx, cy + c.lab.length * 14 * u + 3 * u + 15 * u + k * 20 * u); });
        });
      }
      h += rowH + 14 * u;
    }
    return h + pad - 8 * u;
  }

  async function drawEquipes(escala, igreja, cards, opts) {
    opts = opts || {};
    var F = FORMATS[opts.format] || FORMATS.a4, T = THEMES[opts.theme] || THEMES.roxo, ratio = opts.ratio || 1;
    try { await Promise.all(['800 20px Montserrat', '700 20px Montserrat', '600 20px Montserrat', '600 20px Inter', '500 20px Inter', '400 20px Inter'].map(function (f) { return document.fonts.load(f); })); } catch (e) {}
    var suf = T.logos === 'roxo' ? '-roxo' : '';
    var logos = { adv: await loadImg('img/adventista' + suf + '.png'), int: await loadImg('img/integrados' + suf + '.png') };
    var W = F.w, H = F.h, u = W / 1080 * (F.w > 1100 ? 1 : 0.95), P = 56 * (W / 1080), cols = W >= 1200 ? 5 : 3;
    var meas = document.createElement('canvas').getContext('2d');
    var footH = 90 * u, gapC = 14 * u;
    // pagina
    var pages = [[]], y = 48 * u + 150 * u + 20 * u;
    cards.forEach(function (cd) {
      var h = cardEquipe(meas, T, cd, 0, 0, W - 2 * P, u, cols, false);
      if (y + h > H - footH && pages[pages.length - 1].length) { pages.push([]); y = 48 * u + 44 * u + 20 * u; }
      pages[pages.length - 1].push({ cd: cd, h: h }); y += h + gapC;
    });
    return pages.map(function (pg, pi) {
      var cv = document.createElement('canvas'); cv.width = Math.round(W * ratio); cv.height = Math.round(H * ratio);
      var ctx = cv.getContext('2d'); ctx.setTransform(ratio, 0, 0, ratio, 0, 0); ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = T.bg; ctx.fillRect(0, 0, W, H);
      if (T.glow) { var gr = ctx.createRadialGradient(W, 0, 0, W, 0, W * 0.75); gr.addColorStop(0, T.glow); gr.addColorStop(1, T.bg); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); }
      var yy = 48 * u; yy += header(ctx, T, W, u, P, yy, escala, igreja, 'Cultos', pi > 0) + 20 * u;
      pg.forEach(function (it) { cardBox(ctx, T, P, yy, W - 2 * P, it.h, u); cardEquipe(ctx, T, it.cd, P, yy, W - 2 * P, u, cols, true); yy += it.h + gapC; });
      var fy = H - 40 * u - 50 * u, lx = W - P;
      if (logos.adv) { var ah = 44 * u, aw = ah * logos.adv.width / logos.adv.height; lx -= aw; ctx.drawImage(logos.adv, lx, fy + 3 * u, aw, ah); lx -= 24 * u; }
      if (logos.int) { var ih = 38 * u, iw = ih * logos.int.width / logos.int.height; lx -= iw; ctx.drawImage(logos.int, lx, fy + 6 * u, iw, ih); }
      ctx.fillStyle = T.sub; ctx.font = '400 ' + (14 * u) + 'px Inter';
      ctx.fillText('Página ' + (pi + 1) + ' de ' + pages.length, P, fy + 30 * u);
      return cv;
    });
  }

  window.Render = { draw: draw, drawEquipes: drawEquipes, THEMES: THEMES, FORMATS: FORMATS, MESES: MESES, groupsFor: groupsFor };
})();
