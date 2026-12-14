/* Lê um calendário em PDF e tenta achar as datas e programações.
   Funciona com PDFs que têm texto (não com foto/scan). O resultado sempre
   passa por uma tela de revisão, onde a secretaria confere o mês de cada item. */
(function () {
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* Lê o texto com a posição de cada linha e separa em blocos (um bloco = um mês).
     Calendários em grade (3 colunas x 4 linhas, por exemplo) são lidos linha por linha da grade. */
  async function extractBlocks(file) {
    var pdfjsLib = window.pdfjsLib;
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.js';
    var pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
    var allBlocks = [];
    for (var pn = 1; pn <= pdf.numPages; pn++) {
      var page = await pdf.getPage(pn), vh = page.getViewport({ scale: 1 }).height;
      var tc = await page.getTextContent(), lines = [], cur = null;
      tc.items.forEach(function (it) {
        if (!it.str && !it.hasEOL) return;
        var x = it.transform[4], y = vh - it.transform[5], w = it.width || 0;
        if (cur && Math.abs(y - cur.y) <= 2.5 && x >= cur.end - 2 && x - cur.end < 14) { cur.t += it.str; cur.end = x + w; }
        else { if (cur && cur.t.trim()) lines.push(cur); cur = { t: it.str, x: x, y: y, end: x + w }; }
        if (it.hasEOL) { if (cur && cur.t.trim()) lines.push(cur); cur = null; }
      });
      if (cur && cur.t.trim()) lines.push(cur);
      lines.forEach(function (l) { l.t = l.t.replace(/\s+/g, ' ').trim(); });
      lines = lines.filter(function (l) { return l.t; });
      if (!lines.length) continue;
      // colunas: agrupa o x das linhas que começam com número
      var xs = lines.filter(function (l) { return /^\d/.test(l.t); }).map(function (l) { return l.x; }).sort(function (a, b) { return a - b; });
      var bands = [];
      xs.forEach(function (x) { if (!bands.length || x - bands[bands.length - 1].max > 90) bands.push({ min: x, max: x }); else bands[bands.length - 1].max = x; });
      if (!bands.length) bands = [{ min: 0, max: 0 }];
      var cols = bands.map(function () { return []; });
      lines.forEach(function (l) {
        var ci = 0; bands.forEach(function (b, i) { if (l.x >= b.min - 40) ci = i; });
        cols[ci].push(l);
      });
      var blocks = [];
      cols.forEach(function (col, ci) {
        col.sort(function (a, b) { return a.y - b.y || a.x - b.x; });
        var gaps = []; for (var i = 1; i < col.length; i++) { var g = col[i].y - col[i - 1].y; if (g > 1) gaps.push(g); }
        gaps.sort(function (a, b) { return a - b; });
        var med = gaps.length ? gaps[Math.floor(gaps.length / 2)] : 12, blk = null;
        col.forEach(function (l, i) {
          if (!blk || l.y - col[i - 1].y > Math.max(med * 3, 30)) { blk = { col: ci, top: l.y, lines: [] }; blocks.push(blk); }
          blk.lines.push(l);
        });
      });
      // ordena os blocos pela linha da grade e depois pela coluna
      var tops = blocks.map(function (b) { return b.top; }).sort(function (a, b) { return a - b; }), rows = [];
      tops.forEach(function (t) { if (!rows.length || t - rows[rows.length - 1] > 60) rows.push(t); });
      blocks.forEach(function (b) { var r = 0; rows.forEach(function (t, i) { if (b.top >= t - 30) r = i; }); b.row = r; });
      blocks.sort(function (a, b) { return a.row - b.row || a.col - b.col; });
      allBlocks = allBlocks.concat(blocks.map(function (b) { return b.lines.map(function (l) { return l.t; }); }));
    }
    return allBlocks;
  }

  /* Transforma as linhas em itens {mes, inicio, fim, titulo}. */
  function parse(lines, year, startMonth, inBlock) {
    var items = [], month = startMonth || 1, prevDay = 0, last = null, pendingRange = null;
    var MES = { janeiro: 1, fevereiro: 2, 'março': 3, marco: 3, abril: 4, maio: 5, junho: 6, julho: 7, agosto: 8, setembro: 9, outubro: 10, novembro: 11, dezembro: 12 };
    var rng = null; // intervalo dd/mm quebrado em várias linhas
    lines.forEach(function (raw) {
      var l = raw.replace(/^[•·\-–]\s*/, '').trim();
      if (!l || /^(a|-|–)$/i.test(l)) return;
      var dm = l.match(/^(?:a\s*)?(\d{1,2})\/(\d{1,2})\s*-?$/);
      if (dm && !rng) { rng = { d: +dm[1], m: +dm[2], t: [] }; return; }
      if (dm && rng) {
        var ye = +dm[2] < rng.m ? year + 1 : year;
        last = { inicio: year + '-' + pad(rng.m) + '-' + pad(rng.d), fim: ye + '-' + pad(+dm[2]) + '-' + pad(+dm[1]), titulo: rng.t.join(' ') };
        if (last.titulo) items.push(last); else pendingRange = last;
        rng = null; return;
      }
      if (rng && !/^\d/.test(l)) { rng.t.push(l); return; }
      rng = null;
      var lower = l.toLowerCase();
      // título de mês ("01 Janeiro", "Janeiro")
      var mh = lower.match(/^(?:\d{1,2}\s*\|?\s*)?(janeiro|fevereiro|março|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)$/);
      if (mh) { month = MES[mh[1]]; prevDay = 0; return; }
      var m;
      // 21/03 a 09/04 - Título   ou  21/03 - a 09/04 Título
      if ((m = l.match(/^(\d{1,2})\/(\d{1,2})\s*-?\s*a\s*(\d{1,2})\/(\d{1,2})\s*-?\s*(.*)$/))) {
        var y2 = Number(m[4]) < Number(m[2]) ? year + 1 : year;
        last = { inicio: year + '-' + pad(+m[2]) + '-' + pad(+m[1]), fim: y2 + '-' + pad(+m[4]) + '-' + pad(+m[3]), titulo: m[5] || '' };
        if (last.titulo) items.push(last); else pendingRange = last;
        return;
      }
      if ((m = l.match(/^(\d{1,2})\/(\d{1,2})\s*-?$/))) { pendingRange = { start: m }; return; }
      if (pendingRange && pendingRange.start && (m = l.match(/^a\s*(\d{1,2})\/(\d{1,2})\s*-?\s*(.*)$/))) {
        var s = pendingRange.start;
        last = { inicio: year + '-' + pad(+s[2]) + '-' + pad(+s[1]), fim: year + '-' + pad(+m[2]) + '-' + pad(+m[1]), titulo: m[3] || '' };
        if (last.titulo) { items.push(last); pendingRange = null; } else pendingRange = last;
        return;
      }
      // 05 - 10 - Título
      if ((m = l.match(/^(\d{1,2})\s*-\s*(\d{1,2})\s*-\s*(.+)$/))) {
        var d1 = +m[1], d2 = +m[2];
        if (!inBlock && d1 < prevDay - 10) month = Math.min(12, month + 1);
        prevDay = Math.max(prevDay, d1);
        last = { inicio: year + '-' + pad(month) + '-' + pad(d1), fim: year + '-' + pad(month) + '-' + pad(d2), titulo: m[3] };
        items.push(last); pendingRange = null;
        return;
      }
      // 02 - Título
      if ((m = l.match(/^(\d{1,2})\s*[-–]\s*(.+)$/))) {
        var d = +m[1];
        if (d < 1 || d > 31) return;
        if (!inBlock && d < prevDay - 10) month = Math.min(12, month + 1);
        prevDay = d;
        last = { inicio: year + '-' + pad(month) + '-' + pad(d), fim: year + '-' + pad(month) + '-' + pad(d), titulo: m[2] };
        items.push(last); pendingRange = null;
        return;
      }
      // título pendente de um intervalo
      if (pendingRange && pendingRange.inicio && !pendingRange.titulo) { pendingRange.titulo = l; items.push(pendingRange); last = pendingRange; pendingRange = null; return; }
      // linha sem data: continuação (minúscula) ou outra programação no mesmo dia
      if (last) {
        if (/^[a-zà-ú(]/.test(l) || /\s(e|de|do|da|dos|das)$/.test(last.titulo) || (last.titulo.length >= 36 && l.split(' ').length <= 3 && l.indexOf('(') < 0 && !/^(congresso|celebra|dia|projeto|encontro|trimestral|start|curso|webinar|live|lan[çc]amento|semana|s[áa]bado|quarta|domingos?|conc[íi]lio|femusa|vig[íi]lia|aula|treinamento|escola|in[íi]cio|fim|retorno)\b/i.test(l))) { last.titulo += ' ' + l; }
        else if (/[A-Za-zÀ-ú]/.test(l) && l.length > 3) { last = { inicio: last.inicio, fim: last.fim, titulo: l }; items.push(last); }
      }
    });
    return { itens: items, mes: month };
  }

  async function read(file, year, startMonth) {
    var blocks = await extractBlocks(file), itens = [], m = startMonth || 1;
    var y = year || new Date().getFullYear();
    blocks.forEach(function (lines) {
      var r = parse(lines, y, m, true);
      itens = itens.concat(r.itens);
      m = Math.min(12, r.mes + 1);
    });
    return { ano: y, itens: itens.filter(function (i) { return i.titulo && i.titulo.length > 1; }), blocos: blocks.length };
  }

  window.PdfImport = { read: read, parse: parse, blocks: extractBlocks };
})();
