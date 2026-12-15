/* App Escala de Pregadores – IASD
   Tudo fica salvo no próprio celular (localStorage). */
(function () {
  'use strict';
  var KEY = 'escala-app-v1';
  var MESES = window.Render.MESES;
  var DIA_CURTO = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  var CHIP_ORDEM = [1, 2, 3, 4, 5, 6, 0];

  // ---------- dados ----------
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function load() {
    try { var raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch (e) {}
    return clone(window.SEED);
  }
  var S = load();
  S.prefs = S.prefs || { format: 'a4', theme: 'roxo' };
  var avisoT;
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Não foi possível salvar no aparelho'); }
    clearTimeout(avisoT); avisoT = setTimeout(function () { agendarAvisos(false); }, 1500);
  }
  var UI = { view: 'inicio', p: {} };

  // ---------- utilidades ----------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function uid(p) { return (p || 'id') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function pd(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function wd(s) { return pd(s).getDay(); }
  function hoje() { return iso(new Date()); }
  function escala(id) { return S.escalas.filter(function (e) { return e.id === id; })[0]; }
  function cal(id) { return S.calendarios.filter(function (c) { return c.id === id; })[0]; }
  function nomeEscala(e) { return MESES[e.mes - 1] + ' ' + e.ano; }
  function preenchidos(e) { return e.cultos.filter(function (c) { return c.pregador; }).length; }
  var TURNOS = ['Manhã', 'Tarde', 'Noite'];
  function rankCulto(c) { return c.periodo ? 10 : TURNOS.indexOf(c.turno || '') + 1; }
  function sortCultos(e) { e.cultos.sort(function (a, b) { return a.data < b.data ? -1 : a.data > b.data ? 1 : rankCulto(a) - rankCulto(b); }); }

  var ICON = {
    home: '<svg class="ic" viewBox="0 0 24 24"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    list: '<svg class="ic" viewBox="0 0 24 24"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
    cal: '<svg class="ic" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>',
    users: '<svg class="ic" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5c2 .6 3.2 2.6 3.5 5.5"/></svg>',
    back: '<svg class="ic" viewBox="0 0 24 24" style="width:18px;height:18px"><path d="M15 18l-6-6 6-6"/></svg>',
    gear: '<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    upload: '<svg class="ic" viewBox="0 0 24 24" style="width:30px;height:30px;stroke:#F6B46B"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg>',
    share: '<svg class="ic" viewBox="0 0 24 24" style="stroke:#1A1330"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/></svg>',
    plus: '<svg class="ic" viewBox="0 0 24 24" style="stroke:currentColor"><path d="M12 5v14M5 12h14"/></svg>',
    file2: '<svg class="ic" viewBox="0 0 24 24"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
    file: '<svg class="ic" viewBox="0 0 24 24" style="stroke:#B9A6FF"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5"/></svg>'
  };

  // ---------- avisos ----------
  var toastT;
  function toast(msg) {
    var el = document.querySelector('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); }
    el.textContent = msg; el.style.display = 'block';
    clearTimeout(toastT); toastT = setTimeout(function () { el.style.display = 'none'; }, 2600);
  }
  function busy(on, msg) {
    var el = document.querySelector('.busy');
    if (on) { if (!el) { el = document.createElement('div'); el.className = 'busy'; document.body.appendChild(el); } el.textContent = msg || 'Aguarde…'; }
    else if (el) el.remove();
  }

  // ---------- compartilhar / baixar ----------
  function isNative() { return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); }
  function blobToBase64(blob) {
    return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(String(r.result).split(',')[1]); }; r.onerror = rej; r.readAsDataURL(blob); });
  }
  async function shareBlob(blob, name, title) {
    if (isNative()) {
      var FS = window.capacitorFilesystem.Filesystem, SH = window.capacitorShare.Share;
      var data = await blobToBase64(blob);
      var w = await FS.writeFile({ path: name, data: data, directory: 'CACHE' });
      await SH.share({ title: title, dialogTitle: title, files: [w.uri] });
      return;
    }
    try {
      var file = new File([blob], name, { type: blob.type });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: title }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    download(blob, name);
  }
  async function download(blob, name) {
    if (isNative()) return shareBlob(blob, name, name);
    try {
      if (window.claude && window.claude.use) {
        var dl = await window.claude.use('downloads');
        if (dl) { await dl.save({ filename: name, data: blob }); return; }
      }
    } catch (e) { if (e && e.code === 'declined') return; }
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }

  // ---------- geração da escala ----------
  function turnoDoTitulo(t) {
    if (/\(tarde\)/i.test(t)) return 'Tarde';
    if (/\(manh[ãa]\)/i.test(t)) return 'Manhã';
    if (/\(noite\)/i.test(t)) return 'Noite';
    var h = t.match(/\((\d{1,2})\s*h/i); if (h) { h = +h[1]; return h < 12 ? 'Manhã' : h < 18 ? 'Tarde' : 'Noite'; }
    return '';
  }
  function itensDoDia(data, calIds) {
    var itens = [];
    S.calendarios.forEach(function (c) {
      if (!c.ativo || calIds.indexOf(c.id) < 0) return;
      c.itens.forEach(function (i) { if (i.inicio === data && i.fim === data) i.titulo.split(' · ').forEach(function (t) { t = t.trim(); if (t && itens.indexOf(t) < 0) itens.push(t); }); });
    });
    return itens;
  }
  /* Programação do calendário para um culto. Itens marcados "(Tarde)", "(Manhã)" ou "(20h)" vão
     para o culto daquele horário; os outros vão para o primeiro culto do dia. */
  function programacaoDoCulto(data, turno, turnosDoDia, calIds) {
    var itens = itensDoDia(data, calIds), principal = turnosDoDia[0] || turno || '';
    var sel = itens.filter(function (t) { var tt = turnoDoTitulo(t); return tt ? (tt === turno || !turno) : (turno || '') === principal; });
    var semTag = sel.filter(function (t) { return !turnoDoTitulo(t); }), comTag = sel.filter(function (t) { return turnoDoTitulo(t); });
    var pref = { 6: /^s[áa]bado/i, 3: /^quarta/i, 0: /^domingo/i }[wd(data)];
    if (pref) { var p = semTag.filter(function (t) { return pref.test(t); }); if (p.length) semTag = p; }
    comTag = comTag.map(function (t) { return t.replace(/\s*\((manh[ãa]|tarde|noite)\)/i, '').trim(); });
    return semTag.concat(comTag).slice(0, 2).join(' · ');
  }
  function turnosDoDia(e, data) {
    return e.cultos.filter(function (c) { return c.data === data && !c.periodo; }).map(function (c) { return c.turno || ''; })
      .sort(function (a, b) { return TURNOS.indexOf(a) - TURNOS.indexOf(b); });
  }
  function calcProg(e, c) {
    if (!e.incluirCal || c.periodo) return '';
    return programacaoDoCulto(c.data, c.turno || '', turnosDoDia(e, c.data), e.cals || []);
  }
  function turnosForm(f, d) { var t = (f.turnos && f.turnos[d]) || ['Noite']; return TURNOS.filter(function (x) { return t.indexOf(x) >= 0; }); }
  function contarCultos(f) {
    var n = 0, d = new Date(f.ano, f.mes - 1, 1);
    while (d.getMonth() === f.mes - 1) { if (f.dias[d.getDay()]) n += turnosForm(f, d.getDay()).length; d.setDate(d.getDate() + 1); }
    f.periodos.forEach(function (p) {
      if (!(p.inicio && p.fim && p.fim >= p.inicio)) return;
      var x = pd(p.inicio), end = pd(p.fim);
      while (x <= end) { n++; if (p.substitui !== false && x.getMonth() === f.mes - 1 && f.dias[x.getDay()] && turnosForm(f, x.getDay()).indexOf('Noite') >= 0) n--; x.setDate(x.getDate() + 1); }
    });
    return n;
  }
  function novoCulto(data, turno, periodo) { return { data: data, turno: turno || '', programacao: '', progCal: '', pregador: '', funcao: 'Pregador', plataforma: '', periodo: periodo || '', funcoes: {} }; }
  /* Cria os cultos de um período (ex.: evangelismo, à noite). Com "substitui", o culto da noite
     daquele dia (quarta, domingo…) sai da escala e o evangelismo fica no lugar; quem já estava
     escalado nele passa para o culto do evangelismo. O culto da manhã/tarde continua. */
  function aplicarPeriodo(e, p) {
    p.substituidos = [];
    var x = pd(p.inicio), end = pd(p.fim), n = 0;
    while (x <= end) {
      var d = iso(x), novo = novoCulto(d, 'Noite', p.nome);
      if (p.substitui) {
        var sai = e.cultos.filter(function (c) { return c.data === d && !c.periodo && (c.turno === 'Noite' || (!c.turno && wd(d) !== 6)); });
        sai.forEach(function (c) {
          p.substituidos.push(c);
          if (c.pregador && !novo.pregador) { novo.pregador = c.pregador; novo.funcao = c.funcao; }
          if (c.plataforma && !novo.plataforma) novo.plataforma = c.plataforma;
          Object.keys(c.funcoes || {}).forEach(function (k) { if (!novo.funcoes[k]) novo.funcoes[k] = c.funcoes[k]; });
          if (c.obs && !novo.obs) novo.obs = c.obs;
        });
        e.cultos = e.cultos.filter(function (c) { return sai.indexOf(c) < 0; });
      }
      e.cultos.push(novo); n++;
      x.setDate(x.getDate() + 1);
    }
    return n;
  }
  function escalaAnterior(ano, mes) { var pm = mes === 1 ? 12 : mes - 1, pa = mes === 1 ? ano - 1 : ano; return S.escalas.filter(function (x) { return x.ano === pa && x.mes === pm; })[0]; }
  function copiarAnterior(e, ant, equipe, preg) {
    var conta = {};
    e.cultos.forEach(function (c) {
      if (c.periodo) return;
      var k = wd(c.data) + '|' + (c.turno || ''), n = conta[k] = (conta[k] || 0) + 1;
      var mesmos = ant.cultos.filter(function (o) { return !o.periodo && wd(o.data) + '|' + (o.turno || '') === k; });
      var o = mesmos[n - 1] || mesmos[mesmos.length - 1]; if (!o) return;
      if (equipe) { c.funcoes = clone(o.funcoes || {}); c.plataforma = o.plataforma || ''; }
      if (preg && o.pregador) { c.pregador = o.pregador; c.funcao = o.funcao; }
    });
  }
  function gerarEscala(f) {
    var calIds = f.incluirCal ? Object.keys(f.cals).filter(function (k) { return f.cals[k]; }) : [];
    var e = { id: uid('esc'), status: 'rascunho', criada: hoje(), atualizada: hoje(), ano: f.ano, mes: f.mes, dias: CHIP_ORDEM.filter(function (d) { return f.dias[d]; }), turnos: {}, plataforma: f.plataforma, completa: !!f.completa, incluirCal: f.incluirCal, cals: calIds, periodos: [], cultos: [] };
    e.dias.forEach(function (d) { e.turnos[d] = turnosForm(f, d); });
    var d = new Date(f.ano, f.mes - 1, 1);
    while (d.getMonth() === f.mes - 1) {
      if (f.dias[d.getDay()]) { var s = iso(d); e.turnos[d.getDay()].forEach(function (t) { e.cultos.push(novoCulto(s, t)); }); }
      d.setDate(d.getDate() + 1);
    }
    f.periodos.forEach(function (p) {
      if (!p.nome || !p.inicio || !p.fim || p.fim < p.inicio) return;
      var per = { nome: p.nome, inicio: p.inicio, fim: p.fim, substitui: p.substitui !== false };
      e.periodos.push(per); aplicarPeriodo(e, per);
    });
    e.cultos.forEach(function (c) { c.programacao = c.progCal = calcProg(e, c); });
    sortCultos(e);
    var ant = escalaAnterior(f.ano, f.mes);
    if (ant && (f.copiarEquipe || f.copiarPreg)) copiarAnterior(e, ant, f.copiarEquipe, f.copiarPreg);
    return e;
  }
  /* Programações do calendário que mudaram desde que a escala foi feita (só cultos de hoje em diante). */
  function mudancas(e) {
    if (!e.incluirCal) return [];
    var h = hoje();
    return e.cultos.map(function (c, i) { return { c: c, i: i, novo: calcProg(e, c) }; })
      .filter(function (x) { return x.c.data >= h && x.c.progCal != null && x.novo !== x.c.progCal; });
  }
  var MODELOS_PADRAO = {
    sabado: [
      { sec: 'Geral', itens: ['Recepção', 'Sonoplastia', 'Serviço de cânticos'] },
      { sec: 'Escola Sabatina', itens: ['Escola Sabatina', 'Louvor especial (ES)'] },
      { sec: 'Culto Divino', itens: ['Plataforma', 'Louvor especial', 'Diáconos (ofertas e dízimos)', 'Momento infantil'] }
    ],
    quarta: [
      { sec: 'Equipe', itens: ['Recepção', 'Sonoplastia', 'Serviço de cânticos', 'Diáconos (ofertas e dízimos)', 'Louvor especial'] },
      { sec: 'Momento de oração', itens: ['Pedidos, agradecimentos e testemunhos', 'Oração pelos pedidos'] }
    ],
    normal: [
      { sec: 'Equipe', itens: ['Recepção', 'Sonoplastia', 'Serviço de cânticos', 'Diáconos (ofertas e dízimos)', 'Louvor especial'] }
    ]
  };
  var MODELOS = ['sabado', 'quarta', 'normal'];
  var NOME_MODELO = { sabado: 'Sábado de manhã', quarta: 'Quarta-feira (culto de oração)', normal: 'Outros cultos' };
  function modeloDe(c) {
    if (c.periodo) return 'normal';
    var d = wd(c.data);
    if (d === 6 && (c.turno === 'Manhã' || !c.turno)) return 'sabado';
    if (d === 3) return 'quarta';
    return 'normal';
  }
  function papeis(c) { var r = []; S.modelos[modeloDe(c)].forEach(function (s0) { s0.itens.forEach(function (x) { r.push(x); }); }); return r; }
  function valorPapel(c, r) { return r === 'Plataforma' ? (c.plataforma || '') : r === 'Pregador' ? (c.pregador || '') : ((c.funcoes || {})[r] || ''); }
  function todasFuncoes() {
    var l = ['Pregador'];
    MODELOS.forEach(function (m) { S.modelos[m].forEach(function (sec) { sec.itens.forEach(function (r) { if (l.indexOf(r) < 0) l.push(r); }); }); });
    if (l.indexOf('Plataforma') < 0) l.push('Plataforma');
    return l;
  }
  function semTitulo(n) { return String(n || '').replace(/^(diretora?|pastora?|pr\.?|anci[ãa]o|anciã|irmã|irmão|ir\.)\s+/i, '').trim(); }
  function pessoa(nome) { var k = semTitulo(nome).toLowerCase(); return S.pessoas.filter(function (p) { return p.nome.toLowerCase() === k; })[0]; }
  function pessoasDe(r) { return S.pessoas.filter(function (p) { return p.funcoes.indexOf(r) >= 0; }).map(function (p) { return p.nome; }).sort(function (a, b) { return a.localeCompare(b, 'pt'); }); }
  function opcoes(r) { var reg = pessoasDe(r); return reg.concat(nomesDoPapel(r).filter(function (n) { return reg.indexOf(n) < 0 && !pessoa(n); })); }
  /* nomes novos digitados entram no cadastro de pessoas com aquela função */
  function registrar(nomes, r) {
    nomes.forEach(function (n) {
      var nm = semTitulo(n); if (nm.length < 2) return;
      var p = pessoa(nm);
      if (!p) S.pessoas.push({ id: uid('p'), nome: nm, tipo: 'Pessoa', funcoes: [r], telefone: '' });
      else if (p.funcoes.indexOf(r) < 0) p.funcoes.push(r);
    });
  }
  function equipeCompleta(c) { var p = papeis(c); return { feitos: p.filter(function (r) { return valorPapel(c, r); }).length, total: p.length }; }
  function nomesConhecidos() {
    var set = {};
    S.pessoas.forEach(function (p) { set[p.nome] = 1; });
    S.escalas.forEach(function (e) { e.cultos.forEach(function (c) { Object.keys(c.funcoes || {}).forEach(function (k) { String(c.funcoes[k]).split(/\s*(?:,| e )\s*/).forEach(function (n) { n = n.trim(); if (n.length > 1) set[n] = 1; }); }); }); });
    return Object.keys(set).sort(function (a, b) { return a.localeCompare(b, 'pt'); });
  }
  function separaNomes(v) { return String(v || '').split(/\s*(?:,| e )\s*/).map(function (n) { return n.trim(); }).filter(function (n) { return n.length > 1; }); }
  function juntaNomes(l) { return l.length <= 1 ? (l[0] || '') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]; }
  /* nomes já usados em uma função, os mais frequentes primeiro */
  function nomesDoPapel(r) {
    var cont = {};
    S.escalas.forEach(function (e) { e.cultos.forEach(function (c) { separaNomes(valorPapel(c, r)).forEach(function (n) { cont[n] = (cont[n] || 0) + 1; }); }); });
    return Object.keys(cont).sort(function (a, b) { return cont[b] - cont[a] || a.localeCompare(b, 'pt'); }).slice(0, 12);
  }
  function chipsNomes(alvo, nomes, atual, unico) {
    if (!nomes.length) return '';
    var sel = unico ? [atual] : separaNomes(atual);
    return '<div class="pick">' + nomes.map(function (n) { var on = sel.indexOf(n) >= 0; return '<button type="button" class="' + (on ? 'on' : '') + '" data-a="pick" data-alvo="' + esc(alvo) + '" data-nome="' + esc(n) + '"' + (unico ? ' data-unico="1"' : '') + '>' + esc(n) + '</button>'; }).join('') + '</div>';
  }
  function migrar() {
    S.modelos = S.modelos || clone(MODELOS_PADRAO);
    if (!S.modelos.quarta) S.modelos.quarta = clone(MODELOS_PADRAO.quarta);
    if (!S.pessoas) {
      S.pessoas = (S.pregadores || []).map(function (p) { return { id: p.id || uid('p'), nome: p.nome, tipo: 'Pessoa', funcoes: ['Pregador'], telefone: '' }; });
      S.escalas.forEach(function (e) { e.cultos.forEach(function (c) { if (c.plataforma) registrar(separaNomes(c.plataforma), 'Plataforma'); }); });
      delete S.pregadores;
    }
    S.avisos = S.avisos || { vespera: true, horaVespera: '19:00', semana: true, diaSemana: 0, horaSemana: '18:00' };
    if (S.avisos.backup == null) S.avisos.backup = true;
    if (!S.avisos.quando) S.avisos.quando = 'vespera';
    S.escalas.forEach(function (e) {
      if (!e.status) e.status = 'rascunho';
      e.cultos.forEach(function (c) { if (c.turno == null) c.turno = ''; });
      e.cultos.forEach(function (c) { if (c.progCal == null) c.progCal = calcProg(e, c); });
    });
  }
  migrar();

  function autoPreencher(e) {
    var nomes = pessoasDe('Pregador');
    if (!nomes.length) { toast('Cadastre os pregadores em Pessoas primeiro'); return 0; }
    var count = {}; nomes.forEach(function (n) { count[n] = 0; });
    e.cultos.forEach(function (c) { nomes.forEach(function (n) { if (c.pregador && c.pregador.indexOf(n) >= 0) count[n]++; }); });
    var feitos = 0, ultimo = '', rot = 0;
    e.cultos.forEach(function (c, i) {
      if (c.pregador) { ultimo = c.pregador; return; }
      var mesmoDia = e.cultos.filter(function (o) { return o.data === c.data && o.pregador; }).map(function (o) { return o.pregador; });
      var cand = nomes.filter(function (n) { return ultimo.indexOf(n) < 0 && mesmoDia.join('|').indexOf(n) < 0; });
      if (!cand.length) cand = nomes.slice();
      cand.sort(function (a, b) { return count[a] - count[b] || ((nomes.indexOf(a) - rot + nomes.length) % nomes.length) - ((nomes.indexOf(b) - rot + nomes.length) % nomes.length); });
      c.pregador = cand[0]; c.funcao = 'Pregador'; count[cand[0]]++; ultimo = cand[0]; rot++; feitos++;
    });
    return feitos;
  }

  // ---------- avisos no celular (app instalado) ----------
  var DIA_LONGO = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  function LN() { return isNative() && window.capacitorLocalNotifications ? window.capacitorLocalNotifications.LocalNotifications : null; }
  function quando(dataIso, hora) { var p = (hora || '19:00').split(':'), d = pd(dataIso); d.setHours(+p[0] || 0, +p[1] || 0, 0, 0); return d; }
  function montarAvisos() {
    var A0 = S.avisos, agora = new Date(), lista = [], id = 1, igr = S.igreja;
    if (A0.vespera) {
      var porDia = {};
      S.escalas.forEach(function (e) { e.cultos.forEach(function (c) { (porDia[c.data] = porDia[c.data] || []).push(c); }); });
      Object.keys(porDia).sort().forEach(function (data) {
        var noDia = A0.quando === 'dia', at = quando(data, A0.horaVespera); if (!noDia) at.setDate(at.getDate() - 1);
        if (at <= agora || at - agora > 62 * 864e5) return;
        var cs = porDia[data].sort(function (a, b) { return rankCulto(a) - rankCulto(b); });
        var corpo = 'Toque para enviar a escala do dia no grupo.\n' + cs.map(function (c) { return linhaAviso({ culto: c }); }).join('\n');
        lista.push({ id: id++, title: (noDia ? 'Hoje tem culto' : 'Amanhã tem culto') + ' · ' + igr + ' (' + DIA_CURTO[wd(data)] + ' ' + data.slice(8) + '/' + data.slice(5, 7) + ')',
          body: corpo, largeBody: corpo, extra: { acao: 'enviar', periodo: 'dia', data: data }, schedule: { at: at, allowWhileIdle: true } });
      });
    }
    if (A0.semana) {
      var d = new Date(); d.setHours(0, 0, 0, 0);
      for (var n = 0; n < 60 && lista.length < 60; n++) {
        if (d.getDay() === +A0.diaSemana) {
          var at2 = quando(iso(d), A0.horaSemana);
          if (at2 > agora) {
            var amanha = iso(new Date(d.getTime() + 864e5)), itens = proximosDias(amanha, 7);
            if (itens.length) {
              var corpo2 = 'Toque para enviar a escala da semana no grupo.\n' + itens.slice(0, 10).map(function (x) { return DIA_CURTO[wd(x.data)] + ' ' + x.data.slice(8) + ': ' + linhaAviso(x); }).join('\n') + (itens.length > 10 ? '\n…e mais ' + (itens.length - 10) : '');
              lista.push({ id: 500 + n, title: 'Escala da semana · ' + igr, body: 'Toque para enviar a escala da semana no grupo', largeBody: corpo2,
                extra: { acao: 'enviar', periodo: 'semana', data: amanha }, schedule: { at: at2, allowWhileIdle: true } });
            }
          }
        }
        d.setDate(d.getDate() + 1);
      }
    }
    if (A0.backup !== false) {
      for (var k = 1; k <= 2; k++) {
        var bd = new Date(); bd.setDate(1); bd.setMonth(bd.getMonth() + k); bd.setHours(10, 0, 0, 0);
        lista.push({ id: 900 + k, title: 'Cópia de segurança do app Escala', body: 'Toque para guardar uma cópia das escalas, calendários e pessoas.', extra: { acao: 'backup' }, schedule: { at: bd, allowWhileIdle: true } });
      }
    }
    return lista;
  }
  async function agendarAvisos(pedir) {
    var L = LN(); if (!L) return false;
    try {
      var perm = await L.checkPermissions();
      if (perm.display !== 'granted') { if (!pedir) return false; perm = await L.requestPermissions(); if (perm.display !== 'granted') return false; }
      var pend = await L.getPending();
      if (pend.notifications && pend.notifications.length) await L.cancel({ notifications: pend.notifications.map(function (x) { return { id: x.id }; }) });
      var lista = montarAvisos();
      if (lista.length) await L.schedule({ notifications: lista });
      return true;
    } catch (e) { console.error(e); return false; }
  }

  // ---------- PDF / imagem ----------
  async function canvasDe(e, ratio) {
    var c = document.createElement('canvas');
    await window.Render.draw(c, e, S.igreja, { format: S.prefs.format, theme: S.prefs.theme, ratio: ratio || 2 });
    return c;
  }
  function conteudo(e) { return e.completa ? (S.prefs.conteudo || 'completa') : 'pregadores'; }
  function cardsEquipe(e) {
    return e.cultos.map(function (c) {
      var pares = papeis(c).map(function (r) { return [r, valorPapel(c, r)]; });
      if (c.plataforma && papeis(c).indexOf('Plataforma') < 0) pares.unshift(['Plataforma', c.plataforma]);
      if (c.obs) pares.push(['Observação', c.obs]);
      return { data: c.data, dia: DIA_LONGO[wd(c.data)], turno: c.turno, programacao: c.programacao || c.periodo,
        pregador: c.pregador ? (c.funcao === 'Responsável' ? 'Responsável: ' : 'Pregador: ') + c.pregador : 'Pregador: a definir', pregadorVazio: !c.pregador, pares: pares };
    });
  }
  async function paginas(e, ratio) {
    if (conteudo(e) === 'completa') return window.Render.drawEquipes(e, S.igreja, cardsEquipe(e), { format: S.prefs.format, theme: S.prefs.theme, ratio: ratio });
    return [await canvasDe(e, ratio)];
  }
  async function pdfBlob(e) {
    var pgs = await paginas(e, 2), F = window.Render.FORMATS[S.prefs.format];
    var jsPDF = window.jspdf.jsPDF, fmt = S.prefs.format === 'a4' ? 'a4' : [F.w * 0.75, F.h * 0.75];
    var doc = new jsPDF({ unit: 'pt', format: fmt });
    var w = doc.internal.pageSize.getWidth(), h = doc.internal.pageSize.getHeight();
    doc.setProperties({ title: (conteudo(e) === 'completa' ? 'Escala de Cultos – ' : 'Escala de Pregadores – ') + nomeEscala(e), author: S.igreja });
    pgs.forEach(function (c, i) { if (i) doc.addPage(fmt); doc.addImage(c.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, w, h); });
    return doc.output('blob');
  }
  function arquivo(e, ext) { return 'Escala ' + MESES[e.mes - 1] + ' ' + e.ano + ' - ' + S.igreja.replace(/[^\wÀ-ú ]/g, '') + '.' + ext; }

  // ---------- telas ----------
  function nav() {
    var v = UI.view, on = function (names) { return names.indexOf(v) >= 0 ? ' class="on"' : ''; };
    return '<nav class="nav">' +
      '<button data-a="go" data-v="inicio"' + on(['inicio', 'config']) + '>' + ICON.home + 'Início</button>' +
      '<button data-a="go" data-v="agenda"' + on(['agenda']) + '>' + ICON.cal + 'Agenda</button>' +
      '<button data-a="go" data-v="escalas"' + on(['escalas', 'nova', 'revisar', 'pdf', 'enviar', 'avisar']) + '>' + ICON.list + 'Escalas</button>' +
      '<button data-a="go" data-v="calendarios"' + on(['calendarios', 'calendario', 'importar']) + '>' + ICON.file2 + 'Calendários</button>' +
      '<button data-a="go" data-v="pessoas"' + on(['pessoas']) + '>' + ICON.users + 'Pessoas</button></nav>';
  }
  function back(v, p) { return '<button class="back" data-a="go" data-v="' + v + '"' + (p ? ' data-id="' + esc(p) + '"' : '') + '>' + ICON.back + 'Voltar</button>'; }

  function cultoRow(c, i, completa) {
    var dia = DIA_CURTO[wd(c.data)];
    var tag = [c.turno, c.programacao || c.periodo].filter(Boolean).join(' · ');
    var nome = c.pregador ? (c.funcao === 'Responsável' ? 'Resp.: ' : '') + c.pregador : 'Escolher pregador';
    return '<button class="item" data-a="editCulto" data-i="' + i + '"><span class="date"><b class="' + (c.programacao || c.periodo ? 'hi' : '') + '">' + c.data.slice(8) + '</b><span>' + dia + '</span></span>' +
      '<span class="grow stack" style="gap:2px">' + (tag ? '<span class="tag"' + (c.programacao || c.periodo ? '' : ' style="color:var(--accent)"') + '>' + esc(tag) + '</span>' : '') +
      '<span class="t ' + (c.pregador ? '' : 'empty') + '">' + esc(nome) + '</span>' +
      (c.plataforma ? '<span class="plat">Plataforma: ' + esc(c.plataforma) + '</span>' : '') +
      (c.obs ? '<span class="mini" style="font-style:italic">Obs.: ' + esc(c.obs) + '</span>' : '') +
      (completa ? (function () { var q = equipeCompleta(c); return '<span class="mini" style="color:' + (q.feitos === q.total ? '#8FE3B0' : 'var(--muted)') + '">Equipe: ' + q.feitos + ' de ' + q.total + '</span>'; })() : '') + '</span></button>';
  }
  function dataBr(i) { return i ? i.slice(8, 10) + '/' + i.slice(5, 7) : ''; }
  function concluida(e) { return e.status === 'concluida'; }
  function tocar(e) { e.atualizada = hoje(); }
  function escalaItem(e) {
    var n = preenchidos(e), t = e.cultos.length, info = [];
    if (e.atualizada) info.push('Editada ' + dataBr(e.atualizada));
    if (e.enviadaEm) info.push('Enviada ' + dataBr(e.enviadaEm));
    return '<button class="item" data-a="go" data-v="revisar" data-id="' + e.id + '"><span class="grow stack" style="gap:3px"><span class="t">' + nomeEscala(e) + '</span>' +
      '<span class="s">' + n + ' de ' + t + ' preenchidos · ' + (e.completa ? 'Completa' : 'Só pregadores') + ((e.periodos || []).length ? ' · ' + e.periodos.map(function (p) { return p.nome; }).join(', ') : '') + '</span>' +
      (info.length ? '<span class="mini">' + info.join(' · ') + '</span>' : '') + '</span>' +
      '<span class="pill ' + (concluida(e) ? 'ok' : '') + '">' + (concluida(e) ? 'Concluída' : 'Rascunho') + '</span></button>';
  }
  function escalasOrdenadas() { return S.escalas.slice().sort(function (a, b) { return (b.ano * 12 + b.mes) - (a.ano * 12 + a.mes); }); }

  var V = {};
  V.inicio = function () {
    var prox = null, h = hoje();
    S.escalas.forEach(function (e) { e.cultos.forEach(function (c) { if (c.data >= h && (!prox || c.data < prox.data)) prox = c; }); });
    var proxHtml = prox ? '<div class="card stack"><span class="label">Próximo culto</span><div class="row"><span style="font:800 34px/1 Montserrat;color:var(--hi)">' + prox.data.slice(8) + '</span><div class="stack" style="gap:3px">' +
      '<span class="tag">' + DIA_CURTO[wd(prox.data)] + ' ' + prox.data.slice(8) + '/' + prox.data.slice(5, 7) + (prox.programacao ? ' · ' + esc(prox.programacao) : prox.periodo ? ' · ' + esc(prox.periodo) : '') + '</span>' +
      '<span class="t" style="font-size:16px;font-weight:600;color:#fff">' + (prox.pregador ? (prox.funcao === 'Responsável' ? 'Resp.: ' : 'Pregador: ') + esc(prox.pregador) : 'Pregador a definir') + '</span>' +
      (prox.plataforma ? '<span class="plat">Plataforma: ' + esc(prox.plataforma) + '</span>' : '') + '</div></div></div>' : '';
    return '<div class="head"><div class="stack" style="gap:4px"><span class="kicker">' + esc(S.igreja) + '</span><h1>Escala de Pregadores</h1></div>' +
      '<div class="row"><img src="img/adventista.png" alt="Igreja Adventista do Sétimo Dia"><button class="x" data-a="go" data-v="config" aria-label="Configurações" style="color:var(--accent)">' + ICON.gear + '</button></div></div>' +
      proxHtml +
      (prox ? '<div class="btns2"><button class="btn small" data-a="go" data-v="enviar" data-per="semana" data-data="' + h + '">' + ICON.share + 'Enviar escala</button><button class="btn ghost small" data-a="go" data-v="avisar" data-per="semana" data-data="' + h + '">Avisar no privado</button></div>' : '') +
      (S.escalas.length && (!S.ultimoBackup || (new Date() - pd(S.ultimoBackup)) > 30 * 864e5) ? '<div class="card between" style="border:1.5px solid var(--accent)"><div class="stack" style="gap:3px"><span class="t" style="font-weight:600;color:#fff">Faça a cópia de segurança</span><span class="hint">' + (S.ultimoBackup ? 'A última foi em ' + S.ultimoBackup.split('-').reverse().join('/') : 'Você ainda não fez nenhuma') + '. Guarde no WhatsApp ou no Drive.</span></div><button class="btn small" data-a="backup" style="flex-shrink:0">Fazer</button></div>' : '') +
      S.escalas.map(function (e) { return avisoMudanca(e, true); }).join('') + semanaHtml() +
      '<button class="btn" data-a="go" data-v="nova">' + ICON.plus + 'Nova escala</button>' +
      '<div class="stack" style="gap:10px"><h2>Minhas escalas</h2>' + (S.escalas.length ? '<div class="list">' + escalasOrdenadas().slice(0, 4).map(escalaItem).join('') + '</div>' : '<p class="p">Nenhuma escala ainda.</p>') + '</div>' +
      '<div class="stack" style="gap:10px"><div class="between"><h2>Calendários salvos</h2><button class="back" data-a="go" data-v="calendarios" style="align-self:auto">Ver todos</button></div><div class="list">' +
      S.calendarios.map(function (c) { return '<button class="item" data-a="go" data-v="calendario" data-id="' + c.id + '">' + ICON.file + '<span class="grow stack" style="gap:2px"><span class="t" style="font-size:14px">' + esc(c.nome) + '</span><span class="s">' + c.itens.length + ' programações · ' + (c.ativo ? 'em uso' : 'desligado') + '</span></span></button>'; }).join('') + '</div></div>';
  };
  /* Próximos 7 dias: cultos das escalas + programações dos calendários ligados */
  function proximosDias(inicio, dias) {
    var fim = iso(new Date(pd(inicio).getTime() + dias * 864e5)), lista = [];
    S.escalas.forEach(function (e) { e.cultos.forEach(function (c) { if (c.data >= inicio && c.data < fim) lista.push({ data: c.data, ord: rankCulto(c), culto: c }); }); });
    var vistos = {};
    lista.forEach(function (x) { ((x.culto.programacao || '') + ' · ' + (x.culto.progCal || '')).split(' · ').forEach(function (t) { vistos[x.data + '|' + t.trim()] = 1; }); });
    S.calendarios.forEach(function (cal) {
      if (!cal.ativo) return;
      cal.itens.forEach(function (i) {
        if (i.inicio >= inicio && i.inicio < fim && !vistos[i.inicio + '|' + i.titulo]) { vistos[i.inicio + '|' + i.titulo] = 1; lista.push({ data: i.inicio, ord: 20, item: i }); }
      });
    });
    return lista.sort(function (a, b) { return a.data < b.data ? -1 : a.data > b.data ? 1 : a.ord - b.ord; });
  }
  function linhaAviso(x) {
    var c = x.culto;
    if (c) return [c.turno, c.programacao || c.periodo || 'Culto'].filter(Boolean).join(' · ') + ' — ' + (c.pregador ? (c.funcao === 'Responsável' ? 'Resp.: ' : '') + c.pregador : 'pregador a definir');
    var i = x.item; return i.titulo + (i.fim !== i.inicio ? ' (até ' + i.fim.slice(8) + '/' + i.fim.slice(5, 7) + ')' : '');
  }
  function semanaHtml() {
    var l = proximosDias(hoje(), 7); if (!l.length) return '';
    return '<div class="stack" style="gap:10px"><div class="between"><h2>Próximos 7 dias</h2><button class="back" data-a="go" data-v="agenda" style="align-self:auto">Ver agenda</button></div><div class="list">' + l.slice(0, 8).map(function (x) {
      return '<div class="item" style="cursor:default"><span class="date"><b class="' + (x.culto ? 'hi' : '') + '">' + x.data.slice(8) + '</b><span>' + DIA_CURTO[wd(x.data)] + '</span></span><span class="grow" style="font-size:14px;color:' + (x.culto ? '#fff' : 'var(--sub)') + '">' + esc(linhaAviso(x)) + '</span></div>';
    }).join('') + '</div>' + (l.length > 8 ? '<span class="hint">e mais ' + (l.length - 8) + ' nesta semana</span>' : '') + '</div>';
  }
  // ---------- envio da escala (grupo e PV) ----------
  function periodoDe(periodo, data) {
    if (periodo === 'dia') return { ini: data, fim: data };
    if (periodo === 'semana') { var a = inicioSemana(data); return { ini: a, fim: addDias(a, 6) }; }
    var y = +data.slice(0, 4), m = +data.slice(5, 7);
    return { ini: y + '-' + pad(m) + '-01', fim: y + '-' + pad(m) + '-' + pad(new Date(y, m, 0).getDate()) };
  }
  function rotuloPeriodo(periodo, r) {
    if (periodo === 'dia') return DIA_CURTO[wd(r.ini)] + ' ' + r.ini.slice(8) + '/' + r.ini.slice(5, 7);
    if (periodo === 'semana') return r.ini.slice(8) + ' a ' + r.fim.slice(8) + '/' + r.fim.slice(5, 7);
    return MESES[+r.ini.slice(5, 7) - 1];
  }
  /* junta os cultos de todas as escalas num período (uma semana pode pegar dois meses) */
  function escalaDoPeriodo(periodo, data) {
    var r = periodoDe(periodo, data), cultos = [], periodos = [], completa = false, incl = false;
    S.escalas.forEach(function (e) {
      var cs = e.cultos.filter(function (c) { return c.data >= r.ini && c.data <= r.fim; });
      if (!cs.length) return;
      completa = completa || !!e.completa; incl = incl || !!e.incluirCal;
      cs.forEach(function (c) { var o = clone(c); o._esc = e.id; cultos.push(o); });
      (e.periodos || []).forEach(function (p) { if (p.fim >= r.ini && p.inicio <= r.fim && !periodos.some(function (q) { return q.nome === p.nome; })) periodos.push(p); });
    });
    cultos.sort(function (a, b) { return a.data < b.data ? -1 : a.data > b.data ? 1 : rankCulto(a) - rankCulto(b); });
    return { id: 'periodo', ano: +r.ini.slice(0, 4), mes: +r.ini.slice(5, 7), rotulo: periodo === 'mes' ? '' : rotuloPeriodo(periodo, r), cultos: cultos, periodos: periodos, completa: completa, incluirCal: incl, r: r, periodo: periodo };
  }
  function marcarEnviada(v) {
    if (v.periodo !== 'mes') return;
    var ids = {}; v.cultos.forEach(function (c) { ids[c._esc] = 1; });
    S.escalas.forEach(function (e) { if (ids[e.id]) e.enviadaEm = hoje(); }); save();
  }
  function atribuicoes(c) {
    var l = [];
    if (c.pregador) l.push({ funcao: c.funcao === 'Responsável' ? 'Responsável' : 'Pregador', nomes: [c.pregador] });
    if (c.plataforma) l.push({ funcao: 'Plataforma', nomes: separaNomes(c.plataforma) });
    Object.keys(c.funcoes || {}).forEach(function (r) { var n = separaNomes(c.funcoes[r]); if (n.length) l.push({ funcao: r, nomes: n }); });
    return l;
  }
  function chaveNome(n) { return semTitulo(n).toLowerCase(); }
  function quandoCulto(c) { return DIA_CURTO[wd(c.data)] + ' ' + c.data.slice(8) + '/' + c.data.slice(5, 7) + (c.turno ? ' (' + c.turno.toLowerCase() + ')' : ''); }
  function textoGrupo(v, completa) {
    var titulo = (completa ? 'Escala de Cultos' : 'Escala de Pregadores') + ' – ' + (v.periodo === 'mes' ? MESES[v.mes - 1] + ' ' + v.ano : v.periodo === 'semana' ? 'Semana ' + v.rotulo : v.rotulo);
    var t = '📅 *' + titulo + '*\n_' + S.igreja + '_\n';
    v.cultos.forEach(function (c) {
      t += '\n*' + quandoCulto(c) + '*' + (c.programacao || c.periodo ? ' · ' + (c.programacao || c.periodo) : '') + '\n';
      t += (c.funcao === 'Responsável' ? 'Responsável: ' : 'Pregador: ') + (c.pregador || 'a definir') + '\n';
      if (completa) papeis(c).forEach(function (r) { var vv = valorPapel(c, r); if (vv) t += r + ': ' + vv + '\n'; });
      else if (c.plataforma) t += 'Plataforma: ' + c.plataforma + '\n';
      if (c.obs) t += 'Obs.: ' + c.obs + '\n';
    });
    return t.trim() + '\n\nDeus abençoe! 🙏';
  }
  function pessoasNoPeriodo(v) {
    var m = {};
    v.cultos.forEach(function (c) {
      atribuicoes(c).forEach(function (a) {
        a.nomes.forEach(function (n) {
          var k = chaveNome(n), p = pessoa(n);
          if (!m[k]) m[k] = { nome: p ? p.nome : semTitulo(n), tel: p ? p.telefone : '', tipo: p ? p.tipo : 'Pessoa', itens: [] };
          m[k].itens.push({ c: c, funcao: a.funcao });
        });
      });
    });
    return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt'); });
  }
  function textoPessoa(p) {
    var primeiro = p.tipo === 'Ministério' ? p.nome : p.nome.split(' ')[0];
    return 'Olá, ' + primeiro + '! 👋\nLembrete da escala da *' + S.igreja + '*:\n\n' +
      p.itens.map(function (it) { return '• ' + quandoCulto(it.c) + ' – ' + it.funcao + (it.c.programacao ? ' (' + it.c.programacao + ')' : ''); }).join('\n') +
      '\n\nQualquer imprevisto, me avise. Deus abençoe!';
  }
  function linkWhats(tel, texto) {
    var d = String(tel || '').replace(/\D/g, '');
    if (d && (d.length === 10 || d.length === 11)) d = '55' + d;
    return 'https://wa.me/' + d + '?text=' + encodeURIComponent(texto);
  }
  function abrirLink(url) {
    if (isNative()) { window.location.href = url; return; }
    var a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
  }
  async function compartilharTexto(texto, titulo) {
    try {
      if (isNative()) { await window.capacitorShare.Share.share({ title: titulo, text: texto, dialogTitle: titulo }); return; }
      if (navigator.share) { await navigator.share({ text: texto }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    abrirLink('https://wa.me/?text=' + encodeURIComponent(texto));
  }
  async function copiar(texto) {
    try { await navigator.clipboard.writeText(texto); toast('Texto copiado'); } catch (e) { toast('Não foi possível copiar. Use o botão de enviar.'); }
  }
  function escalaDaPessoa(nomeP, desde, dias) {
    var k = chaveNome(nomeP), ate = addDias(desde, dias), l = [];
    S.escalas.forEach(function (e) { e.cultos.forEach(function (c) {
      if (c.data < desde || c.data > ate) return;
      atribuicoes(c).forEach(function (a) { if (a.nomes.some(function (n) { return chaveNome(n) === k; })) l.push({ c: c, funcao: a.funcao }); });
    }); });
    return l.sort(function (a, b) { return a.c.data < b.c.data ? -1 : a.c.data > b.c.data ? 1 : rankCulto(a.c) - rankCulto(b.c); });
  }
  function conflitos(e) {
    var l = [], ant = null;
    e.cultos.forEach(function (c, i) {
      var vistos = {};
      atribuicoes(c).forEach(function (a) { a.nomes.forEach(function (n) { var k = chaveNome(n); (vistos[k] = vistos[k] || { nome: semTitulo(n), f: [] }).f.push(a.funcao); }); });
      Object.keys(vistos).forEach(function (k) { if (vistos[k].f.length > 1) l.push({ i: i, msg: quandoCulto(c) + ': ' + vistos[k].nome + ' está em ' + vistos[k].f.join(' e ') }); });
      if (!c.periodo) {
        if (ant && c.pregador && ant.pregador && chaveNome(c.pregador) === chaveNome(ant.pregador)) l.push({ i: i, msg: quandoCulto(c) + ': ' + semTitulo(c.pregador) + ' prega em dois cultos seguidos' });
        ant = c;
      }
    });
    return l;
  }

  // ---------- agenda (semana, mês, ano) ----------
  var NOMES_DIA = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  function addDias(isoS, n) { var d = pd(isoS); d.setDate(d.getDate() + n); return iso(d); }
  function inicioSemana(isoS) { return addDias(isoS, -wd(isoS)); }
  function porData(lista) { var m = {}; lista.forEach(function (x) { (m[x.data] = m[x.data] || []).push(x); }); return m; }
  function eventoHtml(x) {
    var c = x.culto;
    if (c) {
      var tag = [c.turno, c.programacao || c.periodo].filter(Boolean).join(' · ') || 'Culto';
      return '<div class="stack" style="gap:2px;padding:8px 0"><span class="tag">' + esc(tag) + '</span><span style="font-size:15px;font-weight:600;color:' + (c.pregador ? '#fff' : 'var(--muted)') + '">' +
        esc(c.pregador ? (c.funcao === 'Responsável' ? 'Resp.: ' : 'Pregador: ') + c.pregador : 'Pregador a definir') + '</span></div>';
    }
    var i = x.item;
    return '<div class="row" style="gap:8px;padding:8px 0"><span style="width:8px;height:8px;border-radius:50%;background:var(--accent);flex-shrink:0"></span><span style="font-size:14px;color:var(--sub)">' + esc(i.titulo) +
      (i.fim !== i.inicio ? ' <span class="mini">(até ' + i.fim.slice(8) + '/' + i.fim.slice(5, 7) + ')</span>' : '') + '</span></div>';
  }
  function diaHtml(data, evs) {
    var h = hoje();
    return '<div class="item" style="cursor:default;align-items:flex-start"><span class="date"><b class="' + (data === h ? 'hi' : '') + '">' + data.slice(8) + '</b><span>' + DIA_CURTO[wd(data)] + '</span></span>' +
      '<div class="grow">' + (evs && evs.length ? evs.map(eventoHtml).join('') : '<span class="mini" style="display:block;padding:10px 0">Sem programação</span>') + '</div></div>';
  }
  V.agenda = function () {
    var modo = UI.p.modo || 'semana', ref = UI.p.ref || hoje(), corpo = '', titulo = '';
    if (modo === 'semana') {
      var ini = inicioSemana(ref), fim = addDias(ini, 6), ev = porData(proximosDias(ini, 7));
      titulo = ini.slice(8) + '/' + ini.slice(5, 7) + ' a ' + fim.slice(8) + '/' + fim.slice(5, 7) + '/' + fim.slice(0, 4);
      corpo = '<div class="list">' + [0, 1, 2, 3, 4, 5, 6].map(function (k) { var d = addDias(ini, k); return diaHtml(d, ev[d]); }).join('') + '</div>';
    } else if (modo === 'mes') {
      var y = +ref.slice(0, 4), m = +ref.slice(5, 7), primeiro = y + '-' + pad(m) + '-01', nd = new Date(y, m, 0).getDate();
      var evm = porData(proximosDias(primeiro, nd)), sel = UI.p.dia && UI.p.dia.slice(0, 7) === primeiro.slice(0, 7) ? UI.p.dia : (hoje().slice(0, 7) === primeiro.slice(0, 7) ? hoje() : primeiro);
      titulo = MESES[m - 1] + ' ' + y;
      var cells = ''; for (var b = 0; b < wd(primeiro); b++) cells += '<span></span>';
      for (var dd = 1; dd <= nd; dd++) {
        var di = y + '-' + pad(m) + '-' + pad(dd), es = evm[di] || [];
        var temC = es.some(function (x) { return x.culto; }), temI = es.some(function (x) { return x.item; });
        cells += '<button class="cal-d' + (di === sel ? ' sel' : '') + (di === hoje() ? ' hoje' : '') + '" data-a="agDia" data-d="' + di + '" aria-label="' + dd + ' de ' + MESES[m - 1] + ', ' + es.length + ' programações">' + dd +
          '<span class="dots">' + (temC ? '<i></i>' : '') + (temI ? '<i class="c"></i>' : '') + '</span></button>';
      }
      corpo = '<div class="cal-grid">' + ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(function (x) { return '<span class="cal-h">' + x + '</span>'; }).join('') + cells + '</div>' +
        '<div class="row mini" style="gap:14px"><span class="row" style="gap:6px"><i class="dot" style="background:var(--hi)"></i>Culto da escala</span><span class="row" style="gap:6px"><i class="dot" style="background:var(--accent)"></i>Programação do calendário</span></div>' +
        '<div class="stack" style="gap:8px"><h2 style="text-transform:none;letter-spacing:0;font-size:16px">' + DIA_CURTO[wd(sel)] + ', ' + sel.slice(8) + ' de ' + MESES[m - 1].toLowerCase() + '</h2><div class="list">' + diaHtml(sel, evm[sel]) + '</div></div>';
    } else {
      var ano = +ref.slice(0, 4), eva = porData(proximosDias(ano + '-01-01', 365 + (new Date(ano, 1, 29).getMonth() === 1 ? 1 : 0)));
      titulo = String(ano);
      corpo = '<div class="ano-grid">' + MESES.map(function (mn, mi) {
        var p0 = ano + '-' + pad(mi + 1) + '-01', n0 = new Date(ano, mi + 1, 0).getDate(), g = '', tot = 0;
        for (var b2 = 0; b2 < wd(p0); b2++) g += '<span></span>';
        for (var d2 = 1; d2 <= n0; d2++) {
          var dx = ano + '-' + pad(mi + 1) + '-' + pad(d2), e2 = eva[dx] || []; tot += e2.length;
          g += '<span class="' + (e2.some(function (x) { return x.culto; }) ? 'c' : e2.length ? 'e' : '') + '">' + d2 + '</span>';
        }
        return '<button class="mini-m" data-a="agMes" data-d="' + p0 + '"><b>' + mn + '</b><span class="mini-g">' + g + '</span><span class="mini" style="display:block;margin-top:auto;padding-top:4px">' + tot + (tot === 1 ? ' item' : ' itens') + '</span></button>';
      }).join('') + '</div><span class="hint">Toque num mês para ver os dias. Laranja forte: culto da escala. Laranja claro: programação do calendário.</span>';
    }
    return '<h1>Agenda</h1><div class="chips" style="grid-template-columns:repeat(3,1fr)">' +
      [['semana', 'Semana'], ['mes', 'Mês'], ['ano', 'Ano']].map(function (o) { return '<button class="chip' + (modo === o[0] ? ' on' : '') + '" data-a="agModo" data-val="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>' +
      '<div class="between"><button class="x" data-a="agNav" data-n="-1" aria-label="Anterior" style="color:var(--accent);font-size:26px">‹</button><b style="font:800 17px Montserrat;color:#fff;text-align:center">' + titulo + '</b>' +
      '<button class="x" data-a="agNav" data-n="1" aria-label="Próximo" style="color:var(--accent);font-size:26px">›</button></div>' +
      '<button class="back" data-a="agHoje" style="align-self:center;margin-top:-10px">Voltar para hoje</button>' + corpo;
  };
  function navPeriodo(periodo, titulo, acao) {
    return '<div class="chips" style="grid-template-columns:repeat(3,1fr)">' + [['dia', 'Dia'], ['semana', 'Semana'], ['mes', 'Mês']].map(function (o) {
      return '<button class="chip' + (periodo === o[0] ? ' on' : '') + '" data-a="' + acao + 'Per" data-val="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>' +
      '<div class="between"><button class="x" data-a="' + acao + 'Nav" data-n="-1" aria-label="Anterior" style="color:var(--accent);font-size:26px">‹</button><b style="font:800 17px Montserrat;color:#fff;text-align:center">' + esc(titulo) + '</b>' +
      '<button class="x" data-a="' + acao + 'Nav" data-n="1" aria-label="Próximo" style="color:var(--accent);font-size:26px">›</button></div>';
  }
  function tituloPeriodo(v) { return v.periodo === 'mes' ? MESES[v.mes - 1] + ' ' + v.ano : v.periodo === 'semana' ? 'Semana ' + v.rotulo : v.rotulo + '/' + v.r.ini.slice(0, 4); }
  V.enviar = function () {
    var per = UI.p.periodo || 'semana', data = UI.p.data || hoje(), v = escalaDoPeriodo(per, data), fmt = UI.p.fmt || 'png';
    var comp = v.completa && (UI.p.cont || 'completa') === 'completa';
    var html = back('inicio') + '<div class="stack" style="gap:4px"><span class="kicker">' + esc(S.igreja) + '</span><h1>Enviar escala</h1></div>' + navPeriodo(per, tituloPeriodo(v), 'env');
    if (!v.cultos.length) return html + '<div class="card"><p class="p">Nenhum culto escalado ' + (per === 'dia' ? 'neste dia' : per === 'semana' ? 'nesta semana' : 'neste mês') + '. Use as setas para mudar.</p></div>';
    html += '<div class="field"><span class="label">Enviar como</span><div class="chips" style="grid-template-columns:repeat(3,1fr)">' +
      [['png', 'Imagem'], ['pdf', 'PDF'], ['texto', 'Texto']].map(function (o) { return '<button class="chip' + (fmt === o[0] ? ' on' : '') + '" data-a="envFmt" data-val="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div></div>';
    if (v.completa) html += '<div class="chips" style="grid-template-columns:1fr 1fr">' + [['completa', 'Escala completa'], ['pregadores', 'Só pregadores']].map(function (o) { return '<button class="chip' + ((UI.p.cont || 'completa') === o[0] ? ' on' : '') + '" data-a="envCont" data-val="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>';
    if (fmt === 'texto') html += '<pre id="txtPrev" class="card" style="white-space:pre-wrap;font:14px/1.5 Inter,sans-serif;color:var(--sub);margin:0">' + esc(textoGrupo(v, comp)) + '</pre>' +
      '<button class="btn" data-a="envTexto">' + ICON.share + 'Enviar no grupo</button><button class="btn ghost" data-a="envCopiar">Copiar texto</button>';
    else html += '<div id="prevs" class="stack" style="gap:10px"><div class="preview" style="aspect-ratio:1/1"></div></div><button class="btn" data-a="envArquivo">' + ICON.share + 'Enviar ' + (fmt === 'pdf' ? 'PDF' : 'imagem') + ' no grupo</button>';
    return html + '<button class="btn ghost" data-a="irAvisar">Avisar cada pessoa no privado</button>';
  };
  V.avisar = function () {
    var per = UI.p.periodo || 'semana', data = UI.p.data || hoje(), v = escalaDoPeriodo(per, data), ps = pessoasNoPeriodo(v), enviados = UI.p.enviados || {};
    var html = '<button class="back" data-a="irEnviar">' + ICON.back + 'Voltar</button><div class="stack" style="gap:4px"><h1>Avisar no privado</h1><p class="p">Cada pessoa recebe no WhatsApp só o que é dela, em nome da ' + esc(S.igreja) + '.</p></div>' + navPeriodo(per, tituloPeriodo(v), 'av');
    if (!ps.length) return html + '<div class="card"><p class="p">Ninguém escalado neste período.</p></div>';
    var semTel = ps.filter(function (p) { return !p.tel; }).length;
    return html + (semTel ? '<span class="hint">' + (semTel === ps.length ? 'Ninguém tem telefone cadastrado' : semTel + ' sem telefone cadastrado') + ': ao tocar em "Enviar", você escolhe o contato no WhatsApp. Cadastre o telefone em Pessoas para ir direto.</span>' : '') + '<div class="list">' + ps.map(function (p, i) {
      return '<div class="item" style="cursor:default;align-items:flex-start"><div class="grow stack" style="gap:3px"><span class="t">' + esc(p.nome) + '</span>' +
        p.itens.map(function (it) { return '<span class="s">' + esc(quandoCulto(it.c) + ' – ' + it.funcao) + '</span>'; }).join('') + '</div>' +
        '<button class="btn small' + (enviados[p.nome] ? ' ghost' : '') + '" data-a="avEnviar" data-i="' + i + '" style="flex-shrink:0;min-height:40px;padding:0 12px">' + (enviados[p.nome] ? 'Enviado ✓' : p.tel ? 'WhatsApp' : 'Enviar') + '</button></div>';
    }).join('') + '</div>';
  };
  V.escalas = function () {
    var f = UI.p.filtroEsc || 'todas', lista = escalasOrdenadas().filter(function (e) { return f === 'todas' || (f === 'concluidas' ? concluida(e) : !concluida(e)); });
    var anos = {}; lista.forEach(function (e) { (anos[e.ano] = anos[e.ano] || []).push(e); });
    var cont = function (k) { return S.escalas.filter(function (e) { return k === 'todas' || (k === 'concluidas' ? concluida(e) : !concluida(e)); }).length; };
    return '<div class="stack" style="gap:4px"><h1>Escalas</h1><span class="hint">Tudo é salvo sozinho no celular a cada mudança.</span></div><button class="btn" data-a="go" data-v="nova">' + ICON.plus + 'Nova escala</button>' +
      '<div class="chips" style="grid-template-columns:repeat(3,1fr)">' + [['todas', 'Todas'], ['rascunhos', 'Rascunhos'], ['concluidas', 'Concluídas']].map(function (o) {
        return '<button class="chip' + (f === o[0] ? ' on' : '') + '" data-a="filtroEsc" data-val="' + o[0] + '">' + o[1] + ' (' + cont(o[0]) + ')</button>'; }).join('') + '</div>' +
      (lista.length ? Object.keys(anos).sort(function (a, b) { return b - a; }).map(function (a) { return '<div class="month-h" style="padding:4px 0 0">' + a + '</div><div class="list">' + anos[a].map(escalaItem).join('') + '</div>'; }).join('')
        : '<p class="p">Nenhuma escala ' + (f === 'concluidas' ? 'concluída' : f === 'rascunhos' ? 'em rascunho' : '') + '.</p>');
  };

  function novoForm() {
    var ult = escalasOrdenadas()[0], ano, mes;
    if (ult) { mes = ult.mes === 12 ? 1 : ult.mes + 1; ano = ult.mes === 12 ? ult.ano + 1 : ult.ano; }
    else { var d = new Date(); d.setMonth(d.getMonth() + 1); mes = d.getMonth() + 1; ano = d.getFullYear(); }
    var cals = {}; S.calendarios.forEach(function (c) { cals[c.id] = c.ativo; });
    return { ano: ano, mes: mes, dias: { 0: true, 1: false, 2: false, 3: true, 4: false, 5: false, 6: true }, turnos: { 0: ['Noite'], 1: ['Noite'], 2: ['Noite'], 3: ['Noite'], 4: ['Noite'], 5: ['Noite'], 6: ['Manhã'] }, incluirCal: true, cals: cals, plataforma: true, completa: false, periodos: [] };
  }
  V.nova = function () {
    var f = UI.p.form || (UI.p.form = novoForm());
    var n = contarCultos(f);
    return back('escalas') + '<h1>Nova escala</h1>' +
      '<div class="field"><span class="label">Tipo de escala</span><div class="chips" style="grid-template-columns:1fr 1fr">' +
      '<button class="chip' + (!f.completa ? ' on' : '') + '" data-a="tipo" data-val="0" aria-pressed="' + !f.completa + '">Só pregadores</button>' +
      '<button class="chip' + (f.completa ? ' on' : '') + '" data-a="tipo" data-val="1" aria-pressed="' + !!f.completa + '">Escala completa</button></div>' +
      '<span class="hint">' + (f.completa ? 'Pregadores e mais: recepção, sonoplastia, cânticos, diáconos e louvor especial. No sábado também Escola Sabatina e momento infantil; na quarta, pedidos, agradecimentos e testemunhos e a oração pelos pedidos. As funções mudam em Configurações.' : 'Só pregador (ou responsável) e plataforma de cada culto, como a escala de janeiro.') + '</span></div>' +
      '<div class="two"><label class="field"><span class="label">Mês</span><select class="input" data-f="mes">' + MESES.map(function (m, i) { return '<option value="' + (i + 1) + '"' + (f.mes === i + 1 ? ' selected' : '') + '>' + m + '</option>'; }).join('') + '</select></label>' +
      '<label class="field"><span class="label">Ano</span><input class="input" type="number" inputmode="numeric" data-f="ano" value="' + f.ano + '"></label></div>' +
      '<div class="field"><span class="label">Dias de culto</span><div class="chips" style="grid-template-columns:repeat(7,1fr)">' +
      CHIP_ORDEM.map(function (d) { return '<button class="chip' + (f.dias[d] ? ' on' : '') + '" data-a="dia" data-d="' + d + '" aria-pressed="' + !!f.dias[d] + '">' + DIA_CURTO[d] + '</button>'; }).join('') + '</div></div>' +
      '<div class="card stack" style="gap:10px"><div class="stack" style="gap:3px"><span class="t" style="font-weight:600;color:#fff">Horários de cada dia</span><span class="hint">Marque mais de um quando houver programação de manhã e culto à noite, por exemplo.</span></div>' +
      CHIP_ORDEM.filter(function (d) { return f.dias[d]; }).map(function (d) {
        var ts = turnosForm(f, d);
        return '<div class="row"><span style="width:38px;font:700 13px Montserrat;color:#fff">' + DIA_CURTO[d] + '</span><div class="chips grow" style="grid-template-columns:repeat(3,1fr)">' +
          TURNOS.map(function (t) { var on = ts.indexOf(t) >= 0; return '<button class="chip' + (on ? ' on' : '') + '" data-a="turno" data-d="' + d + '" data-t="' + t + '" aria-pressed="' + on + '">' + t + '</button>'; }).join('') + '</div></div>';
      }).join('') + '</div>' +
      '<div class="card stack" style="gap:12px"><div class="between"><div class="stack" style="gap:3px"><span class="t" style="font-weight:600;color:#fff">Colocar datas dos calendários</span><span class="hint">Quarta Kids, Mordomia, Quarta do Poder…</span></div>' +
      '<button class="switch' + (f.incluirCal ? ' on' : '') + '" data-a="tog" data-k="incluirCal" aria-pressed="' + f.incluirCal + '" aria-label="Colocar datas dos calendários"></button></div>' +
      (f.incluirCal ? '<div class="stack" style="gap:2px;border-top:1px solid var(--line);padding-top:6px">' + (S.calendarios.length ? S.calendarios.map(function (c) { return '<button class="check' + (f.cals[c.id] ? ' on' : '') + '" data-a="calchk" data-id="' + c.id + '"><i></i>' + esc(c.nome) + '</button>'; }).join('') : '<span class="hint">Nenhum calendário salvo.</span>') + '</div>'
        : '<span class="p" style="border-top:1px solid var(--line);padding-top:10px;font-size:13px">A escala sai só com as datas e os pregadores.</span>') + '</div>' +
      '<div class="card stack" style="gap:12px"><div class="stack" style="gap:3px"><span class="t" style="font-weight:600;color:#fff">Períodos especiais</span><span class="hint">Evangelismo, semana de oração: culto todos os dias de uma data até outra.</span></div>' +
      f.periodos.map(function (p, i) {
        return '<div class="period"><div class="row"><input class="input grow" placeholder="Nome (ex.: Evangelismo)" data-fp="' + i + '" data-k="nome" value="' + esc(p.nome) + '"><button class="x" data-a="rmPer" data-i="' + i + '" aria-label="Remover período">×</button></div>' +
          '<div class="two"><label class="field"><span class="label">De</span><input class="input" type="date" data-fp="' + i + '" data-k="inicio" value="' + esc(p.inicio) + '"></label><label class="field"><span class="label">Até</span><input class="input" type="date" data-fp="' + i + '" data-k="fim" value="' + esc(p.fim) + '"></label></div>' +
          '<button class="check' + (p.substitui !== false ? ' on' : '') + '" data-a="perSubst" data-i="' + i + '"><i></i>Fica no lugar do culto da noite (quarta, domingo…)</button></div>';
      }).join('') +
      '<button class="btn ghost small" data-a="addPer" style="border-style:dashed">' + ICON.plus + 'Adicionar período</button></div>' +
      '<div class="card between"><div class="stack" style="gap:3px"><span class="t" style="font-weight:600;color:#fff">Incluir plataforma</span><span class="hint">Campo extra em cada culto</span></div><button class="switch' + (f.plataforma ? ' on' : '') + '" data-a="tog" data-k="plataforma" aria-pressed="' + f.plataforma + '" aria-label="Incluir plataforma"></button></div>' +

      (function () {
        var ant = escalaAnterior(f.ano, f.mes); if (!ant) return '';
        return '<div class="card stack" style="gap:4px"><span class="t" style="font-weight:600;color:#fff">Copiar de ' + nomeEscala(ant) + '</span><span class="hint">Repete os nomes do mesmo culto do mês anterior (1º sábado com 1º sábado, e assim por diante). Depois é só ajustar.</span>' +
          '<button class="check' + (f.copiarEquipe ? ' on' : '') + '" data-a="tog" data-k="copiarEquipe"><i></i>Copiar a equipe (recepção, sonoplastia, diáconos…)</button>' +
          '<button class="check' + (f.copiarPreg ? ' on' : '') + '" data-a="tog" data-k="copiarPreg"><i></i>Copiar também os pregadores</button></div>';
      })() +
      '<p class="p" style="text-align:center" id="contagem"><b style="color:#fff">' + n + ' cultos</b> em ' + MESES[f.mes - 1].toLowerCase() + '</p>' +
      '<button class="btn" data-a="gerar">Gerar base da escala</button>';
  };

  function avisoMudanca(e, comLink) {
    var m = mudancas(e); if (!m.length) return '';
    return '<div class="card stack" style="gap:10px;border:1.5px solid var(--hi)"><span class="t" style="font-weight:600;color:#fff">O calendário mudou' + (comLink ? ' · ' + nomeEscala(e) : '') + '</span>' +
      '<span class="p" style="font-size:13px">' + m.length + (m.length === 1 ? ' programação desta escala está diferente' : ' programações desta escala estão diferentes') + ' no calendário salvo.</span>' +
      '<button class="btn small" data-a="' + (comLink ? 'go" data-v="revisar" data-id="' + e.id : 'verMud') + '">' + (comLink ? 'Abrir a escala' : 'Ver mudanças') + '</button></div>';
  }
  V.revisar = function () {
    var e = escala(UI.p.id); if (!e) { UI.view = 'escalas'; return V.escalas(); }
    return back('escalas') + '<div class="stack" style="gap:4px"><h1>' + nomeEscala(e) + '</h1><span class="p">' + preenchidos(e) + ' de ' + e.cultos.length + ' preenchidos · toque para editar</span></div>' + avisoMudanca(e) +
      '<div class="card between" style="padding:12px 16px;border:1.5px solid ' + (concluida(e) ? '#8FE3B0' : 'var(--hi)') + '"><div class="stack" style="gap:2px"><span class="t" style="font-weight:600;color:#fff">' + (concluida(e) ? 'Escala concluída' : 'Rascunho') + '</span><span class="hint">' +
        (concluida(e) ? 'Pronta para enviar. Ainda dá para editar.' : 'Salva sozinha a cada mudança. Marque como concluída quando terminar.') + (e.enviadaEm ? ' Enviada em ' + dataBr(e.enviadaEm) + '.' : '') + '</span></div>' +
        '<button class="btn small' + (concluida(e) ? ' ghost' : '') + '" data-a="togStatus" style="flex-shrink:0;min-height:40px;padding:0 12px">' + (concluida(e) ? 'Reabrir' : 'Concluir') + '</button></div>' +
      '<div class="card between" style="padding:12px 16px"><div class="stack" style="gap:2px"><span class="t" style="font-weight:600;color:#fff">' + (e.completa ? 'Escala completa' : 'Só pregadores') + '</span><span class="hint">' + (e.completa ? 'Toque em um culto para preencher a equipe' : 'Ligue para incluir recepção, sonoplastia, diáconos…') + '</span></div><button class="switch' + (e.completa ? ' on' : '') + '" data-a="togCompleta" aria-pressed="' + !!e.completa + '" aria-label="Escala completa"></button></div>' +
      (function () { var cf = conflitos(e); return cf.length ? '<div class="card stack" style="gap:6px;border:1.5px solid var(--danger)"><span class="t" style="font-weight:600;color:#fff">Atenção</span>' + cf.slice(0, 6).map(function (x) { return '<span class="mini" style="color:var(--sub)">• ' + esc(x.msg) + '</span>'; }).join('') + (cf.length > 6 ? '<span class="mini">e mais ' + (cf.length - 6) + '</span>' : '') + '</div>' : ''; })() +
      '<div class="btns2"><button class="btn small" data-a="go" data-v="enviar" data-per="mes" data-data="' + e.ano + '-' + pad(e.mes) + '-01">' + ICON.share + 'Enviar no grupo</button><button class="btn ghost small" data-a="go" data-v="avisar" data-per="mes" data-data="' + e.ano + '-' + pad(e.mes) + '-01">Avisar no privado</button></div>' +
      '<div class="list">' + e.cultos.map(function (c, i) { return cultoRow(c, i, e.completa); }).join('') + '</div>' +
      '<div class="card stack" style="gap:10px"><div class="stack" style="gap:3px"><span class="t" style="font-weight:600;color:#fff">Períodos especiais</span><span class="hint">Evangelismo, semana de oração… Os cultos do período entram na escala e você escolhe quem prega em cada noite.</span></div>' +
        (e.periodos || []).map(function (p, i) { var n = e.cultos.filter(function (c) { return c.periodo === p.nome; }).length; return '<div class="period" style="flex-direction:row;align-items:center"><div class="grow stack" style="gap:2px"><span class="t" style="color:#fff;font-weight:600">' + esc(p.nome) + '</span><span class="mini">' + dataBr(p.inicio) + ' a ' + dataBr(p.fim) + ' · ' + n + ' cultos' + ((p.substituidos || []).length ? ' · no lugar de ' + p.substituidos.length + ' cultos da noite' : '') + '</span></div><button class="x" data-a="perRm" data-i="' + i + '" aria-label="Remover ' + esc(p.nome) + '">×</button></div>'; }).join('') +
        '<button class="btn ghost small" data-a="perAddForm" style="border-style:dashed">' + ICON.plus + 'Adicionar período (ex.: evangelismo)</button></div>' +
      '<button class="btn ghost" data-a="addCulto">' + ICON.plus + 'Adicionar culto avulso</button>' +
      '<button class="btn ghost" data-a="auto">Preencher vazios automaticamente</button>' +
      '<button class="btn" data-a="go" data-v="pdf" data-id="' + e.id + '">Gerar PDF</button>' +
      '<button class="btn ghost" data-a="dupForm">Duplicar para outro mês</button>' +
      '<button class="btn danger" data-a="delEscala">Excluir esta escala</button>';
  };

  V.pdf = function () {
    var e = escala(UI.p.id); if (!e) { UI.view = 'escalas'; return V.escalas(); }
    var R = window.Render;
    return back('revisar', e.id) + '<h1>PDF da escala</h1>' +
      (e.completa ? '<div class="field"><span class="label">Conteúdo</span><div class="chips" style="grid-template-columns:1fr 1fr">' +
        [['completa', 'Escala completa'], ['pregadores', 'Só pregadores']].map(function (o) { return '<button class="chip' + (conteudo(e) === o[0] ? ' on' : '') + '" data-a="pref" data-k="conteudo" data-val="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div></div>' : '') +
      '<div id="prevs" class="stack" style="gap:10px" aria-label="Prévia da escala"><div class="preview" style="aspect-ratio:1/1.4"></div></div>' +
      '<div class="field"><span class="label">Formato</span><div class="chips" style="grid-template-columns:repeat(3,1fr)">' +
      Object.keys(R.FORMATS).map(function (k) { return '<button class="chip' + (S.prefs.format === k ? ' on' : '') + '" data-a="pref" data-k="format" data-val="' + k + '">' + R.FORMATS[k].nome + '</button>'; }).join('') + '</div></div>' +
      '<div class="field"><span class="label">Modelo</span><div class="chips" style="grid-template-columns:repeat(3,1fr)">' +
      Object.keys(R.THEMES).map(function (k) { return '<button class="chip' + (S.prefs.theme === k ? ' on' : '') + '" data-a="pref" data-k="theme" data-val="' + k + '">' + R.THEMES[k].nome + '</button>'; }).join('') + '</div></div>' +
      '<button class="btn" data-a="sharePdf">' + ICON.share + 'Enviar PDF para a igreja</button>' +
      '<div class="btns2"><button class="btn ghost" data-a="dlPdf">Baixar PDF</button><button class="btn ghost" data-a="dlImg">Baixar imagem</button></div>';
  };

  V.calendarios = function () {
    return '<div class="stack" style="gap:6px"><h1>Calendários</h1><p class="p">Mande o PDF do calendário. O app lê as datas e guarda as programações para usar nas escalas.</p></div>' +
      '<button class="drop" data-a="importStart" style="background:none;color:inherit">' + ICON.upload + '<b>Importar calendário em PDF</b><span class="hint">Missão, departamentos, igreja</span></button>' +
      '<div class="stack" style="gap:10px"><h2>Salvos</h2><div class="list">' +
      (S.calendarios.length ? S.calendarios.map(function (c) {
        return '<div class="item" style="cursor:default"><button class="grow stack" data-a="go" data-v="calendario" data-id="' + c.id + '" style="gap:2px;background:none;border:0;padding:0;text-align:left;cursor:pointer"><span class="t" style="font-size:14px">' + esc(c.nome) + '</span><span class="s">' + c.itens.length + ' programações</span></button>' +
          '<button class="switch' + (c.ativo ? ' on' : '') + '" data-a="calAtivo" data-id="' + c.id + '" aria-pressed="' + c.ativo + '" aria-label="Usar nas escalas"></button></div>';
      }).join('') : '<p class="p" style="padding:12px 0">Nenhum calendário.</p>') + '</div><span class="hint">Ligado: as datas desse calendário aparecem ao gerar escalas.</span></div>';
  };

  function itensPorMes(itens, editavel) {
    var html = '', mesAtual = '';
    itens.slice().map(function (it, i) { return { it: it, i: i }; }).sort(function (a, b) { return a.it.inicio < b.it.inicio ? -1 : a.it.inicio > b.it.inicio ? 1 : a.i - b.i; }).forEach(function (o) {
      var it = o.it, m = it.inicio.slice(0, 7);
      if (m !== mesAtual) { mesAtual = m; html += '<div class="month-h">' + MESES[+m.slice(5) - 1] + ' ' + m.slice(0, 4) + '</div>'; }
      var dt = it.inicio.slice(8) + (it.fim && it.fim !== it.inicio ? ' a ' + (it.fim.slice(5, 7) === it.inicio.slice(5, 7) ? it.fim.slice(8) : it.fim.slice(8) + '/' + it.fim.slice(5, 7)) : '');
      html += '<div class="item" style="cursor:default"><span style="font:800 14px Montserrat;color:var(--hi);min-width:54px">' + dt + '</span><span class="grow" style="font-size:14px">' + esc(it.titulo) + '</span>' +
        (editavel === 'import' ? '<select class="input monthsel" data-a2="impMes" data-i="' + o.i + '" aria-label="Mês">' + MESES.map(function (mn, k) { return '<option value="' + (k + 1) + '"' + (+m.slice(5) === k + 1 ? ' selected' : '') + '>' + mn.slice(0, 3) + '</option>'; }).join('') + '</select>' : '') +
        '<button class="x" data-a="' + (editavel === 'import' ? 'impRm' : 'calRm') + '" data-i="' + o.i + '" aria-label="Remover">×</button></div>';
    });
    return html || '<p class="p" style="padding:12px 0">Sem programações.</p>';
  }
  V.calendario = function () {
    var c = cal(UI.p.id); if (!c) { UI.view = 'calendarios'; return V.calendarios(); }
    return back('calendarios') + '<label class="field"><span class="label">Nome do calendário</span><input class="input" data-a2="calNome" value="' + esc(c.nome) + '"></label>' +
      '<div class="card stack" style="gap:10px"><span class="t" style="font-weight:600;color:#fff">Adicionar programação</span><div class="two"><label class="field"><span class="label">De</span><input class="input" type="date" id="ni"></label><label class="field"><span class="label">Até (opcional)</span><input class="input" type="date" id="nf"></label></div>' +
      '<input class="input" id="nt" placeholder="Ex.: Sábado Jovem"><button class="btn small" data-a="calAdd">Adicionar</button></div>' +
      '<button class="btn ghost" data-a="importStart" data-id="' + c.id + '">Atualizar com PDF novo</button><span class="hint" style="margin-top:-10px">Mudou o calendário? Mande o PDF novo: o app mostra o que entrou, saiu ou mudou de data.</span>' +
      '<div class="list">' + itensPorMes(c.itens, 'cal') + '</div><button class="btn danger" data-a="calDel">Excluir calendário</button>';
  };
  function normT(t) { return String(t).toLowerCase().replace(/\s+/g, ' ').trim(); }
  function diffCal(velhos, novos) {
    var k = function (i) { return i.inicio + '|' + i.fim + '|' + normT(i.titulo); };
    var vk = {}, nk = {}; velhos.forEach(function (i) { vk[k(i)] = i; }); novos.forEach(function (i) { nk[k(i)] = i; });
    var entrou = novos.filter(function (i) { return !vk[k(i)]; }), saiu = velhos.filter(function (i) { return !nk[k(i)]; }), mudou = [];
    entrou = entrou.filter(function (n) {
      var j = -1; saiu.forEach(function (o, x) { if (j < 0 && normT(o.titulo) === normT(n.titulo)) j = x; });
      if (j >= 0) { mudou.push({ de: saiu[j], para: n }); saiu.splice(j, 1); return false; }
      return true;
    });
    return { entrou: entrou, saiu: saiu, mudou: mudou };
  }
  function dtCurta(i) { return i.inicio.slice(8) + '/' + i.inicio.slice(5, 7) + (i.fim !== i.inicio ? ' a ' + i.fim.slice(8) + '/' + i.fim.slice(5, 7) : ''); }
  V.importar = function () {
    var im = UI.p.imp; if (!im) { UI.view = 'calendarios'; return V.calendarios(); }
    var alvo = im.target && cal(im.target), dif = '';
    if (alvo) {
      var d = diffCal(alvo.itens, im.itens), bloco = function (titulo, arr, fn, cor) {
        if (!arr.length) return '';
        return '<details' + (arr.length && arr.length < 8 ? ' open' : '') + '><summary style="cursor:pointer;padding:8px 0;font-weight:600;color:' + cor + '">' + titulo + ': ' + arr.length + '</summary>' +
          arr.slice(0, 60).map(function (x) { return '<div class="mini" style="padding:4px 0;border-top:1px solid var(--line)">' + fn(x) + '</div>'; }).join('') + '</details>';
      };
      dif = '<div class="card stack" style="gap:4px;border:1.5px solid var(--hi)"><span class="t" style="font-weight:600;color:#fff">Comparado com o calendário salvo</span>' +
        (d.entrou.length + d.saiu.length + d.mudou.length === 0 ? '<span class="p" style="font-size:13px">Nada mudou.</span>' :
          bloco('Mudaram de data', d.mudou, function (x) { return esc(x.para.titulo) + ': <s>' + dtCurta(x.de) + '</s> → <b style="color:var(--hi)">' + dtCurta(x.para) + '</b>'; }, 'var(--hi)') +
          bloco('Novas', d.entrou, function (x) { return '<b style="color:#fff">' + dtCurta(x) + '</b> ' + esc(x.titulo); }, '#8FE3B0') +
          bloco('Saíram', d.saiu, function (x) { return '<b style="color:#fff">' + dtCurta(x) + '</b> ' + esc(x.titulo); }, 'var(--danger)')) + '</div>';
    }
    return back(alvo ? 'calendario' : 'calendarios', alvo ? alvo.id : '') + '<h1>' + (alvo ? 'Atualizar calendário' : 'Conferir calendário') + '</h1>' + dif + '<p class="p">Achei <b style="color:#fff">' + im.itens.length + ' programações</b>. Confira o mês de cada uma (o PDF nem sempre diz o mês no texto) e remova o que não precisar.</p>' +
      '<label class="field"><span class="label">Nome do calendário</span><input class="input" data-a2="impNome" value="' + esc(im.nome) + '"></label>' +
      '<div class="list">' + itensPorMes(im.itens, 'import') + '</div><button class="btn" data-a="impSalvar">' + (alvo ? 'Aplicar mudanças' : 'Salvar calendário') + '</button>';
  };

  V.pessoas = function () {
    var filtro = UI.p.filtro || '', lista = S.pessoas.slice().sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt'); });
    if (filtro) lista = lista.filter(function (p) { return p.funcoes.indexOf(filtro) >= 0; });
    return '<div class="stack" style="gap:6px"><h1>Pessoas e ministérios</h1><p class="p">Cadastre quem ajuda e o que cada um faz. Na hora de montar a escala, é só tocar nos nomes.</p></div>' +
      '<button class="btn" data-a="pessoaEdit">' + ICON.plus + 'Cadastrar pessoa ou ministério</button>' +
      '<div class="pick">' + [''].concat(todasFuncoes()).map(function (f) { return '<button type="button" class="' + (filtro === f ? 'on' : '') + '" data-a="filtro" data-val="' + esc(f) + '">' + esc(f || 'Todos') + ' (' + (f ? pessoasDe(f).length : S.pessoas.length) + ')</button>'; }).join('') + '</div>' +
      '<div class="list">' + (lista.length ? lista.map(function (p) {
        return '<button class="item" data-a="pessoaEdit" data-id="' + p.id + '"><span class="grow stack" style="gap:3px"><span class="t">' + esc(p.nome) + (p.tipo === 'Ministério' ? ' <span class="pill" style="font-size:10px;padding:2px 8px;margin-left:6px">Ministério</span>' : '') + '</span>' +
          '<span class="s">' + (p.funcoes.length ? esc(p.funcoes.join(' · ')) : 'Sem função marcada') + '</span></span></button>';
      }).join('') : '<p class="p" style="padding:12px 0">Ninguém cadastrado' + (filtro ? ' nesta função' : '') + '.</p>') + '</div>';
  };

  V.config = function () {
    var av = S.avisos, sw = function (k, label, hint) { return '<div class="between"><div class="stack" style="gap:3px"><span class="t" style="font-weight:600;color:#fff">' + label + '</span><span class="hint">' + hint + '</span></div><button class="switch' + (av[k] ? ' on' : '') + '" data-a="avTog" data-k="' + k + '" aria-pressed="' + !!av[k] + '" aria-label="' + label + '"></button></div>'; };
    return back('inicio') + '<h1>Configurações</h1><label class="field"><span class="label">Nome da igreja</span><input class="input" data-a2="igreja" value="' + esc(S.igreja) + '"></label>' +
      '<div class="card stack" style="gap:14px"><span class="t" style="font-weight:600;color:#fff;font-size:16px">Avisos no celular</span>' +
      sw('vespera', 'Lembrete antes de cada culto', 'Para enviar a escala do dia no grupo. Tocar no aviso abre a tela de envio.') +
      (av.vespera ? '<div class="two"><label class="field"><span class="label">Quando</span><select class="input" data-a2="avQuando"><option value="vespera"' + (av.quando !== 'dia' ? ' selected' : '') + '>Na véspera</option><option value="dia"' + (av.quando === 'dia' ? ' selected' : '') + '>No dia</option></select></label>' +
        '<label class="field"><span class="label">Horário</span><input class="input" type="time" data-a2="avHora" data-k="horaVespera" value="' + esc(av.horaVespera) + '"></label></div>' : '') +
      sw('semana', 'Lembrete da semana', 'Para enviar a escala da semana no grupo') +
      (av.semana ? '<div class="two"><label class="field"><span class="label">Dia</span><select class="input" data-a2="avDia">' + DIA_LONGO.map(function (n, i) { return '<option value="' + i + '"' + (+av.diaSemana === i ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>' +
        '<label class="field"><span class="label">Horário</span><input class="input" type="time" data-a2="avHora" data-k="horaSemana" value="' + esc(av.horaSemana) + '"></label></div>' : '') +
      sw('backup', 'Lembrete da cópia de segurança', 'Todo dia 1º do mês') +
      (isNative() ? '<button class="btn ghost small" data-a="avPermitir">Permitir avisos neste celular</button><button class="btn ghost small" data-a="avTeste">Mandar um aviso de teste</button>'
        : '<span class="hint">Os avisos aparecem no app instalado (APK). Nesta versão de teste eles não funcionam.</span>') + '</div>' +
      '<div class="card stack" style="gap:10px"><span class="t" style="font-weight:600;color:#fff;font-size:16px">Funções da escala completa</span><span class="hint">Usadas quando a escala é do tipo "Escala completa". O pregador fica sempre fora desta lista.</span>' +
      MODELOS.map(function (m) {
        return '<div class="month-h" style="padding:8px 0 0">' + NOME_MODELO[m] + '</div>' + S.modelos[m].map(function (sec, si) {
          return '<div class="stack" style="gap:6px;border-top:1px solid var(--line);padding-top:8px"><span class="mini" style="font-weight:600;color:var(--sub)">' + esc(sec.sec) + '</span>' +
            sec.itens.map(function (r, ri) { return '<div class="between" style="min-height:36px"><span style="font-size:14px">' + esc(r) + '</span><button class="x" data-a="rmRole" data-m="' + m + '" data-s="' + si + '" data-r="' + ri + '" aria-label="Remover ' + esc(r) + '">×</button></div>'; }).join('') +
            '<div class="row"><input class="input grow" id="nr-' + m + '-' + si + '" placeholder="Nova função" style="min-height:40px"><button class="btn small" data-a="addRole" data-m="' + m + '" data-s="' + si + '" style="flex-shrink:0;min-height:40px">Adicionar</button></div></div>';
        }).join('');
      }).join('') + '<button class="btn ghost small" data-a="resetRoles">Voltar às funções padrão</button></div>' +
      '<div class="card stack" style="gap:10px"><span class="t" style="font-weight:600;color:#fff">Cópia de segurança</span><span class="hint">Guarde um arquivo com tudo (escalas, calendários, pessoas) para trocar de celular ou não perder nada.</span>' +
      '<button class="btn ghost small" data-a="backup">Exportar cópia</button><button class="btn ghost small" data-a="restore">Importar cópia</button></div>' +
      '<button class="btn danger" data-a="reset">Apagar tudo e voltar ao início</button><p class="hint" style="text-align:center">App Escala de Pregadores · versão 1.0</p>';
  };

  // ---------- render ----------
  function render() {
    var app = document.getElementById('app');
    app.innerHTML = '<main class="screen">' + V[UI.view]() + '</main>' + nav();
    if (UI.view === 'pdf') desenharPrevia();
    if (UI.view === 'enviar' && (UI.p.fmt || 'png') !== 'texto') previaEnvio();
  }
  var prevToken = 0;
  async function paginasPeriodo(v, ratio) {
    var comp = v.completa && (UI.p.cont || 'completa') === 'completa', fmtImg = v.periodo === 'mes' ? S.prefs.format : 'quadrado';
    if (comp) return window.Render.drawEquipes(v, S.igreja, cardsEquipe(v), { format: fmtImg, theme: S.prefs.theme, ratio: ratio });
    var c = document.createElement('canvas'); await window.Render.draw(c, v, S.igreja, { format: fmtImg, theme: S.prefs.theme, ratio: ratio }); return [c];
  }
  async function previaEnvio() {
    var v = escalaDoPeriodo(UI.p.periodo || 'semana', UI.p.data || hoje()); if (!v.cultos.length) return;
    var t = ++prevToken, pgs = await paginasPeriodo(v, 1), box = document.getElementById('prevs');
    if (t !== prevToken || !box) return;
    box.innerHTML = ''; pgs.forEach(function (c) { c.className = 'preview'; box.appendChild(c); });
  }
  async function pngDe(v, ratio) {
    var pgs = await paginasPeriodo(v, ratio), c = pgs[0];
    if (pgs.length > 1) { c = document.createElement('canvas'); c.width = pgs[0].width; c.height = pgs.reduce(function (a, p) { return a + p.height; }, 0); var cx = c.getContext('2d'), yy = 0; pgs.forEach(function (p) { cx.drawImage(p, 0, yy); yy += p.height; }); }
    return new Promise(function (res) { c.toBlob(res, 'image/png'); });
  }
  async function pdfDe(v, ratio) {
    var pgs = await paginasPeriodo(v, ratio), F = window.Render.FORMATS[v.periodo === 'mes' ? S.prefs.format : 'quadrado'];
    var jsPDF = window.jspdf.jsPDF, fmt = F === window.Render.FORMATS.a4 ? 'a4' : [F.w * 0.75, F.h * 0.75], doc = new jsPDF({ unit: 'pt', format: fmt });
    var w = doc.internal.pageSize.getWidth(), h = doc.internal.pageSize.getHeight();
    pgs.forEach(function (c, i) { if (i) doc.addPage(fmt); doc.addImage(c.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, w, h); });
    return doc.output('blob');
  }
  async function desenharPrevia() {
    var e = escala(UI.p.id); if (!e || !document.getElementById('prevs')) return;
    var t = ++prevToken, pgs = await paginas(e, 1), box = document.getElementById('prevs');
    if (t !== prevToken || !box) return;
    box.innerHTML = '';
    pgs.forEach(function (c, i) { c.className = 'preview'; c.setAttribute('aria-label', 'Página ' + (i + 1)); box.appendChild(c); });
    if (pgs.length > 1) { var h = document.createElement('span'); h.className = 'hint'; h.textContent = pgs.length + ' páginas no PDF'; box.appendChild(h); }
  }
  function navPer(n) {
    var per = UI.p.periodo || 'semana', d = UI.p.data || hoje();
    if (per === 'dia') d = addDias(d, n); else if (per === 'semana') d = addDias(d, 7 * n);
    else { var x = pd(d.slice(0, 8) + '01'); x.setMonth(x.getMonth() + n); d = iso(x); }
    UI.p.data = d; UI.p.enviados = {}; render();
  }
  function go(view, p) { if (view === 'pregadores') view = 'pessoas'; UI.view = view; UI.p = p || {}; render(); window.scrollTo(0, 0); }

  // ---------- folha de edição ----------
  function sheet(html) {
    closeSheet();
    var bg = document.createElement('div'); bg.className = 'sheet-bg';
    bg.innerHTML = '<div class="sheet" role="dialog" aria-modal="true">' + html + '</div>';
    bg.addEventListener('click', function (ev) { if (ev.target === bg) closeSheet(); });
    document.body.appendChild(bg);
  }
  function ask(msg, sim) {
    return new Promise(function (res) {
      sheet('<p class="p" style="font-size:16px;color:#fff;line-height:1.45">' + esc(msg) + '</p><button class="btn" id="askSim">' + esc(sim || 'Sim') + '</button><button class="btn ghost" id="askNao">Cancelar</button>');
      document.getElementById('askSim').onclick = function () { closeSheet(); res(true); };
      document.getElementById('askNao').onclick = function () { closeSheet(); res(false); };
    });
  }
  function closeSheet() { var s = document.querySelector('.sheet-bg'); if (s) s.remove(); }
  function editCulto(i, novo) {
    var e = escala(UI.p.id), c = novo ? novoCulto(iso(new Date(e.ano, e.mes - 1, 1)), 'Noite') : e.cultos[i];
    var dl = '<datalist id="dlp">' + pessoasDe('Pregador').map(function (n) { return '<option value="' + esc(n) + '">'; }).join('') + '</datalist>';
    sheet('<div class="between"><h1 style="font-size:20px">' + (novo ? 'Novo culto' : DIA_CURTO[wd(c.data)] + ' ' + c.data.slice(8) + '/' + c.data.slice(5, 7)) + '</h1><button class="x" data-a="closeSheet" aria-label="Fechar">×</button></div>' +
      '<div class="two">' + (novo ? '<label class="field"><span class="label">Data</span><input class="input" type="date" id="sd" value="' + c.data + '"></label>' : '') +
      '<label class="field"' + (novo ? '' : ' style="grid-column:1/-1"') + '><span class="label">Horário</span><select class="input" id="st">' + ['', 'Manhã', 'Tarde', 'Noite'].map(function (t) { return '<option value="' + t + '"' + ((c.turno || '') === t ? ' selected' : '') + '>' + (t || 'Sem horário') + '</option>'; }).join('') + '</select></label></div>' +
      '<div class="two"><label class="field"><span class="label">Função</span><select class="input" id="sf"><option' + (c.funcao !== 'Responsável' ? ' selected' : '') + '>Pregador</option><option' + (c.funcao === 'Responsável' ? ' selected' : '') + '>Responsável</option></select></label>' +
      '<label class="field"><span class="label">Nome</span><input class="input" id="sn" list="dlp" value="' + esc(c.pregador) + '" placeholder="Escolha ou digite" autocomplete="off">' + dl + '</label></div>' +
      chipsNomes('#sn', pessoasDe('Pregador'), c.pregador, true) +
      '<label class="field"><span class="label">Programação</span><input class="input" id="sp" value="' + esc(c.programacao) + '" placeholder="Ex.: Sábado Igreja Local"></label>' +
      '<label class="field"><span class="label">Observação (opcional)</span><input class="input" id="sobs" value="' + esc(c.obs || '') + '" placeholder="Ex.: Santa Ceia, visita do pastor distrital"></label>' +
      (e.completa && papeis(c).indexOf('Plataforma') >= 0 ? '' : '<div class="field"><label class="field"><span class="label">Plataforma</span><input class="input" id="spl" value="' + esc(c.plataforma) + '" placeholder="Toque num nome ou digite"></label>' + chipsNomes('#spl', opcoes('Plataforma'), c.plataforma) + '</div>') +
      (e.completa ? '<datalist id="dlg">' + nomesConhecidos().map(function (n) { return '<option value="' + esc(n) + '">'; }).join('') + '</datalist>' +
        S.modelos[modeloDe(c)].map(function (sec) {
          return '<div class="month-h" style="padding:6px 0 0">' + esc(sec.sec) + '</div>' + sec.itens.map(function (r) {
            return '<div class="field"><label class="field"><span class="label" style="text-transform:none;letter-spacing:0;font-size:13px">' + esc(r) + '</span><input class="input" data-role="' + esc(r) + '" list="dlg" value="' + esc(valorPapel(c, r)) + '" placeholder="Toque num nome ou digite" autocomplete="off"></label>' +
              chipsNomes('[data-role="' + r.replace(/"/g, '') + '"]', opcoes(r), valorPapel(c, r)) + '</div>';
          }).join('');
        }).join('') : '') +
      '<button class="btn" data-a="saveCulto" data-i="' + (novo ? -1 : i) + '">Salvar</button>' +
      (novo ? '' : '<button class="btn danger" data-a="rmCulto" data-i="' + i + '">Remover este culto</button>'));
  }

  // ---------- ações ----------
  var A = {
    go: function (el) { var p = {}; if (el.dataset.id) p.id = el.dataset.id; if (el.dataset.per) { p.periodo = el.dataset.per; p.data = el.dataset.data; } go(el.dataset.v, p); },
    closeSheet: closeSheet,
    dia: function (el) { var f = UI.p.form; f.dias[el.dataset.d] = !f.dias[el.dataset.d]; render(); },
    pick: function (el) {
      var inp = document.querySelector('.sheet ' + el.dataset.alvo); if (!inp) return;
      var n = el.dataset.nome;
      if (el.dataset.unico) { inp.value = inp.value === n ? '' : n; el.parentNode.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.nome === inp.value); }); return; }
      var l = separaNomes(inp.value), k = l.indexOf(n);
      if (k >= 0) l.splice(k, 1); else l.push(n);
      inp.value = juntaNomes(l); el.classList.toggle('on', k < 0);
    },
    irAvisar: function () { go('avisar', { periodo: UI.p.periodo, data: UI.p.data }); },
    irEnviar: function () { go('enviar', { periodo: UI.p.periodo, data: UI.p.data }); },
    envPer: function (el) { UI.p.periodo = el.dataset.val; render(); },
    avPer: function (el) { UI.p.periodo = el.dataset.val; render(); },
    envNav: function (el) { navPer(+el.dataset.n); },
    avNav: function (el) { navPer(+el.dataset.n); },
    envFmt: function (el) { UI.p.fmt = el.dataset.val; render(); },
    envCont: function (el) { UI.p.cont = el.dataset.val; render(); },
    envTexto: function () { var v = escalaDoPeriodo(UI.p.periodo || 'semana', UI.p.data || hoje()); marcarEnviada(v); compartilharTexto(textoGrupo(v, v.completa && (UI.p.cont || 'completa') === 'completa'), 'Escala ' + S.igreja); },
    envCopiar: function () { var v = escalaDoPeriodo(UI.p.periodo || 'semana', UI.p.data || hoje()); copiar(textoGrupo(v, v.completa && (UI.p.cont || 'completa') === 'completa')); },
    envArquivo: async function () {
      var v = escalaDoPeriodo(UI.p.periodo || 'semana', UI.p.data || hoje()), fmt = UI.p.fmt || 'png';
      busy(true, fmt === 'pdf' ? 'Gerando PDF…' : 'Gerando imagem…');
      try {
        var nome = 'Escala ' + S.igreja.replace(/[^\wÀ-ú ]/g, '') + ' - ' + tituloPeriodo(v).replace(/\//g, '-');
        var b = fmt === 'pdf' ? await pdfDe(v, 2) : await pngDe(v, 1.5);
        busy(false); marcarEnviada(v); await shareBlob(b, nome + (fmt === 'pdf' ? '.pdf' : '.png'), 'Escala ' + S.igreja);
      } catch (err) { busy(false); console.error(err); toast('Não foi possível gerar o arquivo'); }
    },
    avEnviar: function (el) {
      var v = escalaDoPeriodo(UI.p.periodo || 'semana', UI.p.data || hoje()), p = pessoasNoPeriodo(v)[+el.dataset.i], txt = textoPessoa(p);
      if (p.tel) abrirLink(linkWhats(p.tel, txt)); else compartilharTexto(txt, 'Aviso para ' + p.nome);
      UI.p.enviados = UI.p.enviados || {}; UI.p.enviados[p.nome] = 1; render();
    },
    pessoaWhats: function (el) {
      var p = S.pessoas.filter(function (x) { return x.id === el.dataset.id; })[0], its = escalaDaPessoa(p.nome, hoje(), 45);
      var txt = textoPessoa({ nome: p.nome, tipo: p.tipo, itens: its });
      if (p.telefone) abrirLink(linkWhats(p.telefone, txt)); else compartilharTexto(txt, 'Aviso para ' + p.nome);
    },
    agModo: function (el) { UI.p.modo = el.dataset.val; render(); },
    agHoje: function () { UI.p.ref = hoje(); UI.p.dia = hoje(); render(); },
    agDia: function (el) { UI.p.dia = el.dataset.d; render(); },
    agMes: function (el) { UI.p.modo = 'mes'; UI.p.ref = el.dataset.d; UI.p.dia = null; render(); window.scrollTo(0, 0); },
    agNav: function (el) {
      var n = +el.dataset.n, modo = UI.p.modo || 'semana', ref = UI.p.ref || hoje();
      if (modo === 'semana') ref = addDias(ref, 7 * n);
      else if (modo === 'mes') { var d = pd(ref.slice(0, 8) + '01'); d.setMonth(d.getMonth() + n); ref = iso(d); UI.p.dia = null; }
      else ref = (+ref.slice(0, 4) + n) + '-01-01';
      UI.p.ref = ref; render();
    },
    tipo: function (el) { UI.p.form.completa = el.dataset.val === '1'; render(); },
    turno: function (el) {
      var f = UI.p.form, d = el.dataset.d, t = el.dataset.t, ts = turnosForm(f, d).slice();
      var k = ts.indexOf(t); if (k >= 0) { if (ts.length === 1) { toast('Deixe pelo menos um horário'); return; } ts.splice(k, 1); } else ts.push(t);
      f.turnos = f.turnos || {}; f.turnos[d] = ts; render();
    },
    tog: function (el) { var f = UI.p.form; f[el.dataset.k] = !f[el.dataset.k]; render(); },
    calchk: function (el) { var f = UI.p.form; f.cals[el.dataset.id] = !f.cals[el.dataset.id]; render(); },
    addPer: function () { UI.p.form.periodos.push({ nome: 'Evangelismo', inicio: '', fim: '', substitui: true }); render(); },
    perSubst: function (el) { var p = UI.p.form.periodos[+el.dataset.i]; p.substitui = p.substitui === false; render(); },
    rmPer: function (el) { UI.p.form.periodos.splice(+el.dataset.i, 1); render(); },
    gerar: async function () {
      var f = UI.p.form;
      if (!contarCultos(f)) { toast('Escolha pelo menos um dia de culto'); return; }
      var ruim = f.periodos.filter(function (p) { return !p.nome || !p.inicio || !p.fim || p.fim < p.inicio; });
      if (ruim.length) { toast('Confira nome e datas dos períodos'); return; }
      var existe = S.escalas.filter(function (x) { return x.ano === f.ano && x.mes === f.mes; })[0];
      if (existe && !(await ask('Já existe a escala de ' + MESES[f.mes - 1] + ' ' + f.ano + '. Substituir por uma nova?', 'Substituir'))) return;
      if (existe) S.escalas = S.escalas.filter(function (x) { return x !== existe; });
      var e = gerarEscala(f); S.escalas.push(e); save(); go('revisar', { id: e.id });
    },
    editCulto: function (el) { editCulto(+el.dataset.i); },
    addCulto: function () { editCulto(-1, true); },
    saveCulto: function (el) {
      var e = escala(UI.p.id), i = +el.dataset.i, c = i < 0 ? novoCulto('') : e.cultos[i];
      if (i < 0) { var d = document.getElementById('sd').value; if (!d) { toast('Escolha a data'); return; } c.data = d; e.cultos.push(c); }
      c.turno = document.getElementById('st').value;
      c.funcao = document.getElementById('sf').value; c.pregador = document.getElementById('sn').value.trim();
      c.programacao = document.getElementById('sp').value.trim(); c.obs = document.getElementById('sobs').value.trim();
      var plEl = document.getElementById('spl'); if (plEl) c.plataforma = plEl.value.trim();
      c.funcoes = c.funcoes || {};
      document.querySelectorAll('.sheet [data-role]').forEach(function (inp) { var r = inp.dataset.role, v = inp.value.trim(); if (r === 'Plataforma') c.plataforma = v; else if (v) c.funcoes[r] = v; else delete c.funcoes[r]; });
      if (c.pregador && c.funcao === 'Pregador') registrar([c.pregador], 'Pregador');
      if (c.plataforma) registrar(separaNomes(c.plataforma), 'Plataforma');
      Object.keys(c.funcoes).forEach(function (r) { registrar(separaNomes(c.funcoes[r]), r); });
      if (i < 0) c.progCal = calcProg(e, c);
      sortCultos(e); tocar(e); save(); closeSheet(); render();
    },
    rmCulto: async function (el) { if (!(await ask('Remover este culto da escala?', 'Remover'))) return; var e = escala(UI.p.id); e.cultos.splice(+el.dataset.i, 1); save(); closeSheet(); render(); },
    auto: function () { var e = escala(UI.p.id), n = autoPreencher(e); if (n) { tocar(e); save(); render(); toast(n + ' cultos preenchidos. Confira e troque se quiser.'); } else if (pessoasDe('Pregador').length) toast('Não há cultos vazios'); },
    delEscala: async function () { var e = escala(UI.p.id); if (!(await ask('Excluir a escala de ' + nomeEscala(e) + '?', 'Excluir'))) return; S.escalas = S.escalas.filter(function (x) { return x !== e; }); save(); go('escalas'); },
    filtroEsc: function (el) { UI.p.filtroEsc = el.dataset.val; render(); },
    togStatus: function () { var e = escala(UI.p.id); e.status = concluida(e) ? 'rascunho' : 'concluida'; tocar(e); save(); render(); toast(concluida(e) ? 'Escala concluída' : 'Escala voltou para rascunho'); },
    perAddForm: function () {
      var e = escala(UI.p.id), ini = e.ano + '-' + pad(e.mes) + '-01';
      sheet('<div class="between"><h1 style="font-size:20px">Novo período</h1><button class="x" data-a="closeSheet" aria-label="Fechar">×</button></div>' +
        '<label class="field"><span class="label">Nome</span><input class="input" id="pnome" value="Evangelismo" autocomplete="off"></label>' +
        '<div class="two"><label class="field"><span class="label">De</span><input class="input" type="date" id="pini" value="' + ini + '"></label><label class="field"><span class="label">Até</span><input class="input" type="date" id="pfim" value="' + ini + '"></label></div>' +
        '<button class="check on" data-a="pfun" id="psub"><i></i>Fica no lugar do culto da noite (quarta, domingo…)</button>' +
        '<span class="hint">Cria um culto à noite para cada dia do período. Ligado acima, o culto normal da noite desses dias sai da escala e quem já estava escalado nele passa para o evangelismo. O culto de sábado de manhã continua.</span>' +
        '<button class="btn" data-a="perAdd">Adicionar período</button>');
    },
    perAdd: function () {
      var e = escala(UI.p.id), nome = document.getElementById('pnome').value.trim(), ini = document.getElementById('pini').value, fim = document.getElementById('pfim').value;
      if (!nome || !ini || !fim) { toast('Preencha o nome e as datas'); return; }
      if (fim < ini) { toast('A data final vem antes da inicial'); return; }
      if (Math.round((pd(fim) - pd(ini)) / 864e5) > 60) { toast('Período longo demais (máximo 60 dias)'); return; }
      e.periodos = e.periodos || [];
      if (e.periodos.some(function (p) { return p.nome.toLowerCase() === nome.toLowerCase(); })) { toast('Já existe um período com esse nome'); return; }
      var per = { nome: nome, inicio: ini, fim: fim, substitui: document.getElementById('psub').classList.contains('on') };
      e.periodos.push(per); var n = aplicarPeriodo(e, per);
      sortCultos(e); tocar(e); save(); closeSheet(); render();
      toast(n + ' cultos de ' + nome + ' adicionados' + (per.substituidos.length ? '; ' + per.substituidos.length + ' cultos da noite substituídos' : ''));
    },
    perRm: async function (el) {
      var e = escala(UI.p.id), p = e.periodos[+el.dataset.i];
      if (!(await ask('Remover o período "' + p.nome + '" e os cultos dele desta escala?' + ((p.substituidos || []).length ? ' Os cultos normais da noite desses dias voltam para a escala.' : ''), 'Remover'))) return;
      e.cultos = e.cultos.filter(function (c) { return c.periodo !== p.nome; }).concat(p.substituidos || []); e.periodos.splice(+el.dataset.i, 1); sortCultos(e); tocar(e); save(); render();
    },
    dupForm: function () {
      var e = escala(UI.p.id), mes = e.mes === 12 ? 1 : e.mes + 1, ano = e.mes === 12 ? e.ano + 1 : e.ano;
      sheet('<div class="between"><h1 style="font-size:20px">Duplicar escala</h1><button class="x" data-a="closeSheet" aria-label="Fechar">×</button></div>' +
        '<span class="hint">Cria a escala de outro mês com os mesmos dias, horários e tipo. Os nomes são copiados pelo mesmo culto (1º sábado com 1º sábado…).</span>' +
        '<div class="two"><label class="field"><span class="label">Mês</span><select class="input" id="dmes">' + MESES.map(function (m, i) { return '<option value="' + (i + 1) + '"' + (mes === i + 1 ? ' selected' : '') + '>' + m + '</option>'; }).join('') + '</select></label>' +
        '<label class="field"><span class="label">Ano</span><input class="input" type="number" id="dano" value="' + ano + '"></label></div>' +
        '<button class="check on" data-a="pfun"><i></i>Copiar a equipe</button><button class="check" data-a="pfun"><i></i>Copiar os pregadores</button>' +
        '<button class="btn" data-a="dupFazer">Duplicar</button>');
    },
    dupFazer: async function () {
      var e = escala(UI.p.id), mes = +document.getElementById('dmes').value, ano = +document.getElementById('dano').value, chk = document.querySelectorAll('.sheet .check');
      var equipe = chk[0].classList.contains('on'), preg = chk[1].classList.contains('on');
      var existe = S.escalas.filter(function (x) { return x.ano === ano && x.mes === mes; })[0];
      if (existe === e) { toast('Escolha outro mês'); return; }
      if (existe && !(await ask('Já existe a escala de ' + MESES[mes - 1] + ' ' + ano + '. Substituir?', 'Substituir'))) return;
      if (existe) S.escalas = S.escalas.filter(function (x) { return x !== existe; });
      var dias = {}, cals = {}; (e.dias || []).forEach(function (d) { dias[d] = true; }); (e.cals || []).forEach(function (c) { cals[c] = true; });
      var nova = gerarEscala({ ano: ano, mes: mes, dias: dias, turnos: clone(e.turnos || {}), incluirCal: e.incluirCal, cals: cals, plataforma: e.plataforma, completa: e.completa, periodos: [] });
      copiarAnterior(nova, e, equipe, preg); tocar(nova);
      S.escalas.push(nova); save(); closeSheet(); toast('Escala de ' + MESES[mes - 1] + ' criada'); go('revisar', { id: nova.id });
    },
    togCompleta: function () { var e = escala(UI.p.id); e.completa = !e.completa; save(); render(); },
    verMud: function () {
      var e = escala(UI.p.id), m = mudancas(e);
      sheet('<div class="between"><h1 style="font-size:20px">Mudanças do calendário</h1><button class="x" data-a="closeSheet" aria-label="Fechar">×</button></div>' +
        m.map(function (x) {
          var c = x.c;
          return '<div class="card stack" style="gap:6px;background:#1B1938"><span class="tag">' + DIA_CURTO[wd(c.data)] + ' ' + c.data.slice(8) + '/' + c.data.slice(5, 7) + (c.turno ? ' · ' + c.turno : '') + '</span>' +
            '<span class="mini">Na escala: <b style="color:#fff">' + esc(c.programacao || 'sem programação') + '</b></span>' +
            '<span class="mini">Calendário agora: <b style="color:var(--hi)">' + esc(x.novo || 'sem programação') + '</b></span>' +
            '<div class="btns2"><button class="btn small" data-a="mudUsar" data-i="' + x.i + '">Usar nova</button><button class="btn ghost small" data-a="mudManter" data-i="' + x.i + '">Manter</button></div></div>';
        }).join('') + (m.length > 1 ? '<button class="btn" data-a="mudTodas">Usar todas as novas</button>' : ''));
    },
    mudUsar: function (el) { var e = escala(UI.p.id), c = e.cultos[+el.dataset.i], n = calcProg(e, c); c.programacao = n; c.progCal = n; save(); render(); if (mudancas(e).length) A.verMud(); else closeSheet(); },
    mudManter: function (el) { var e = escala(UI.p.id), c = e.cultos[+el.dataset.i]; c.progCal = calcProg(e, c); save(); render(); if (mudancas(e).length) A.verMud(); else closeSheet(); },
    mudTodas: function () { var e = escala(UI.p.id); mudancas(e).forEach(function (x) { x.c.programacao = x.novo; x.c.progCal = x.novo; }); save(); closeSheet(); render(); toast('Programações atualizadas'); },
    pref: function (el) { S.prefs[el.dataset.k] = el.dataset.val; save(); render(); },
    sharePdf: async function () { var e = escala(UI.p.id); busy(true, 'Gerando PDF…'); try { var b = await pdfBlob(e); busy(false); e.enviadaEm = hoje(); save(); await shareBlob(b, arquivo(e, 'pdf'), 'Escala de Pregadores – ' + nomeEscala(e)); } catch (err) { busy(false); toast('Não foi possível gerar o PDF'); console.error(err); } },
    dlPdf: async function () { var e = escala(UI.p.id); busy(true, 'Gerando PDF…'); try { var b = await pdfBlob(e); busy(false); download(b, arquivo(e, 'pdf')); } catch (err) { busy(false); toast('Não foi possível gerar o PDF'); console.error(err); } },
    dlImg: async function () {
      var e = escala(UI.p.id); busy(true, 'Gerando imagem…');
      try {
        var pgs = await paginas(e, 1.5), c = pgs[0];
        if (pgs.length > 1) { c = document.createElement('canvas'); c.width = pgs[0].width; c.height = pgs.reduce(function (a, p) { return a + p.height; }, 0); var cx = c.getContext('2d'), yy = 0; pgs.forEach(function (p) { cx.drawImage(p, 0, yy); yy += p.height; }); }
        c.toBlob(function (b) { busy(false); download(b, arquivo(e, 'png')); }, 'image/png');
      } catch (err) { busy(false); toast('Não foi possível gerar a imagem'); }
    },
    calAtivo: function (el) { var c = cal(el.dataset.id); c.ativo = !c.ativo; save(); render(); },
    calRm: function (el) { var c = cal(UI.p.id); c.itens.splice(+el.dataset.i, 1); save(); render(); },
    calAdd: function () {
      var c = cal(UI.p.id), ini = document.getElementById('ni').value, fim = document.getElementById('nf').value || ini, t = document.getElementById('nt').value.trim();
      if (!ini || !t) { toast('Preencha a data e o nome'); return; }
      if (fim < ini) fim = ini;
      c.itens.push({ inicio: ini, fim: fim, titulo: t }); save(); render(); toast('Programação adicionada');
    },
    calDel: async function () { var c = cal(UI.p.id); if (!(await ask('Excluir o calendário "' + c.nome + '"?', 'Excluir'))) return; S.calendarios = S.calendarios.filter(function (x) { return x !== c; }); save(); go('calendarios'); },
    importStart: function (el) {
      var alvo = el && el.dataset.id ? cal(el.dataset.id) : null;
      var y = alvo && alvo.itens.length ? +alvo.itens[0].inicio.slice(0, 4) : (new Date().getMonth() >= 9 ? new Date().getFullYear() + 1 : new Date().getFullYear());
      sheet('<div class="between"><h1 style="font-size:20px">' + (alvo ? 'PDF novo do calendário' : 'Importar PDF') + '</h1><button class="x" data-a="closeSheet" aria-label="Fechar">×</button></div>' +
        '<input type="hidden" id="itg" value="' + (alvo ? esc(alvo.id) : '') + '">' +
        '<label class="field"><span class="label">Nome do calendário</span><input class="input" id="in" placeholder="Ex.: Calendário Jovem 2027" value="' + (alvo ? esc(alvo.nome) : '') + '"></label>' +
        '<div class="two"><label class="field"><span class="label">Ano</span><input class="input" type="number" id="ia" value="' + y + '"></label><label class="field"><span class="label">Começa em</span><select class="input" id="im">' + MESES.map(function (m, i) { return '<option value="' + (i + 1) + '">' + m + '</option>'; }).join('') + '</select></label></div>' +
        '<span class="hint">O PDF precisa ter texto (não pode ser foto). Depois você confere tudo antes de salvar.</span>' +
        '<button class="btn" data-a="importPick">Escolher o PDF</button>');
    },
    importPick: function () {
      var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/pdf,.pdf';
      inp.onchange = async function () {
        var file = inp.files[0]; if (!file) return;
        var nome = (document.getElementById('in').value || file.name.replace(/\.pdf$/i, '')).trim(), ano = +document.getElementById('ia').value, mes = +document.getElementById('im').value, alvoId = document.getElementById('itg').value;
        closeSheet(); busy(true, 'Lendo o calendário…');
        try {
          var r = await window.PdfImport.read(file, ano, mes); busy(false);
          if (!r.itens.length) { toast('Não achei datas nesse PDF. Ele pode ser uma imagem.'); return; }
          go('importar', { imp: { nome: nome, ano: ano, itens: r.itens, target: alvoId } });
        } catch (err) { busy(false); console.error(err); toast('Não consegui ler esse PDF'); }
      };
      inp.click();
    },
    impRm: function (el) { UI.p.imp.itens.splice(+el.dataset.i, 1); render(); },
    impSalvar: function () {
      var im = UI.p.imp, alvo = im.target && cal(im.target);
      if (alvo) {
        alvo.itens = im.itens; alvo.nome = im.nome || alvo.nome; save();
        var afet = S.escalas.filter(function (e) { return mudancas(e).length; }).length;
        toast(afet ? 'Calendário atualizado. ' + afet + (afet === 1 ? ' escala tem' : ' escalas têm') + ' mudanças para conferir.' : 'Calendário atualizado');
        go('calendario', { id: alvo.id }); return;
      }
      S.calendarios.push({ id: uid('cal'), nome: im.nome || 'Calendário', ativo: true, itens: im.itens }); save(); toast('Calendário salvo'); go('calendarios');
    },
    filtro: function (el) { UI.p.filtro = el.dataset.val; render(); },
    pessoaEdit: function (el) {
      var p = el.dataset.id ? S.pessoas.filter(function (x) { return x.id === el.dataset.id; })[0] : { id: '', nome: '', tipo: 'Pessoa', funcoes: UI.p.filtro ? [UI.p.filtro] : [], telefone: '' };
      sheet('<div class="between"><h1 style="font-size:20px">' + (p.id ? 'Editar cadastro' : 'Novo cadastro') + '</h1><button class="x" data-a="closeSheet" aria-label="Fechar">×</button></div>' +
        '<div class="field"><span class="label">Tipo</span><div class="chips" style="grid-template-columns:1fr 1fr">' +
        ['Pessoa', 'Ministério'].map(function (t) { return '<button type="button" class="chip ptipo' + (p.tipo === t ? ' on' : '') + '" data-a="ptipo" data-val="' + t + '">' + (t === 'Ministério' ? 'Ministério ou grupo' : 'Pessoa') + '</button>'; }).join('') + '</div></div>' +
        '<label class="field"><span class="label">Nome</span><input class="input" id="pn" value="' + esc(p.nome) + '" placeholder="Ex.: Bruno Barros ou Ministério Jovem" autocomplete="off"></label>' +
        '<div class="field"><span class="label">O que pode fazer (toque em uma ou mais)</span><div class="pick" style="flex-wrap:wrap">' +
        todasFuncoes().map(function (f) { return '<button type="button" class="pf' + (p.funcoes.indexOf(f) >= 0 ? ' on' : '') + '" data-a="pfun" data-val="' + esc(f) + '">' + esc(f) + '</button>'; }).join('') + '</div></div>' +
        '<label class="field"><span class="label">Telefone (opcional)</span><input class="input" id="ptel" type="tel" inputmode="tel" value="' + esc(p.telefone || '') + '" placeholder="(91) 9 0000-0000"></label>' +
        (p.id ? (function () { var its = escalaDaPessoa(p.nome, hoje(), 60); return '<div class="field"><span class="label">Próximas escalas</span>' + (its.length ? '<div class="list">' + its.map(function (it) { return '<div class="item" style="cursor:default;min-height:40px;padding:8px 0"><span class="date"><b class="hi">' + it.c.data.slice(8) + '</b><span>' + DIA_CURTO[wd(it.c.data)] + '</span></span><span class="grow" style="font-size:14px">' + esc((it.c.turno ? it.c.turno + ' · ' : '') + it.funcao) + '</span></div>'; }).join('') + '</div><button class="btn ghost small" data-a="pessoaWhats" data-id="' + p.id + '">Avisar no WhatsApp</button>' : '<span class="hint">Nenhuma escala nos próximos 60 dias.</span>') + '</div>'; })() : '') +
        '<button class="btn" data-a="pessoaSalvar" data-id="' + p.id + '">Salvar</button>' +
        (p.id ? '<button class="btn danger" data-a="pessoaRm" data-id="' + p.id + '">Remover cadastro</button>' : ''));
    },
    ptipo: function (el) { document.querySelectorAll('.sheet .ptipo').forEach(function (b) { b.classList.toggle('on', b === el); }); },
    pfun: function (el) { el.classList.toggle('on'); },
    pessoaSalvar: function (el) {
      var nome = document.getElementById('pn').value.trim(); if (!nome) { toast('Digite o nome'); return; }
      var tipoEl = document.querySelector('.sheet .ptipo.on'), funcs = [];
      document.querySelectorAll('.sheet .pf.on').forEach(function (b) { funcs.push(b.dataset.val); });
      var p = el.dataset.id ? S.pessoas.filter(function (x) { return x.id === el.dataset.id; })[0] : null;
      var outra = pessoa(nome);
      if (!p && outra) { toast('Esse nome já está cadastrado'); return; }
      if (!p) { p = { id: uid('p') }; S.pessoas.push(p); }
      p.nome = nome; p.tipo = tipoEl ? tipoEl.dataset.val : 'Pessoa'; p.funcoes = funcs; p.telefone = document.getElementById('ptel').value.trim();
      save(); closeSheet(); render(); toast('Cadastro salvo');
    },
    pessoaRm: async function (el) {
      var p = S.pessoas.filter(function (x) { return x.id === el.dataset.id; })[0];
      if (!(await ask('Remover ' + p.nome + ' do cadastro? As escalas já feitas não mudam.', 'Remover'))) return;
      S.pessoas = S.pessoas.filter(function (x) { return x !== p; }); save(); render();
    },
    rmRole: function (el) { S.modelos[el.dataset.m][+el.dataset.s].itens.splice(+el.dataset.r, 1); save(); render(); },
    addRole: function (el) { var inp = document.getElementById('nr-' + el.dataset.m + '-' + el.dataset.s), v = inp.value.trim(); if (!v) return; S.modelos[el.dataset.m][+el.dataset.s].itens.push(v); save(); render(); },
    resetRoles: async function () { if (!(await ask('Voltar às funções padrão da escala completa?', 'Voltar'))) return; S.modelos = clone(MODELOS_PADRAO); save(); render(); },
    avTog: function (el) { S.avisos[el.dataset.k] = !S.avisos[el.dataset.k]; save(); render(); },
    avPermitir: async function () { var ok = await agendarAvisos(true); toast(ok ? 'Avisos ligados' : 'O celular não permitiu os avisos. Libere nas configurações do Android.'); },
    avTeste: async function () {
      var L = LN(); if (!L) return;
      var ok = await agendarAvisos(true); if (!ok) { toast('Permita os avisos primeiro'); return; }
      var prox = proximosDias(hoje(), 7)[0];
      await L.schedule({ notifications: [{ id: 999, title: 'Teste · ' + S.igreja, body: 'Toque para abrir a tela de envio da escala da semana.' + (prox ? '\nPróximo: ' + linhaAviso(prox) : ''), extra: { acao: 'enviar', periodo: 'semana', data: hoje() }, schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true } }] });
      toast('O aviso chega em 5 segundos');
    },
    backup: async function () { var b = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }); await shareBlob(b, 'escala-backup-' + hoje() + '.json', 'Cópia do app Escala'); S.ultimoBackup = hoje(); save(); render(); },
    restore: function () {
      var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/json,.json';
      inp.onchange = async function () {
        try { var d = JSON.parse(await inp.files[0].text()); if (!d.escalas || !d.calendarios) throw 0; if (!(await ask('Substituir os dados deste celular pela cópia?', 'Substituir'))) return; S = d; S.prefs = S.prefs || { format: 'a4', theme: 'roxo' }; migrar(); save(); toast('Cópia restaurada'); go('inicio'); }
        catch (e) { toast('Arquivo de cópia inválido'); }
      };
      inp.click();
    },
    reset: async function () { if (!(await ask('Apagar tudo deste celular e voltar aos dados iniciais?', 'Apagar tudo'))) return; S = clone(window.SEED); S.prefs = { format: 'a4', theme: 'roxo' }; migrar(); save(); go('inicio'); }
  };

  document.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-a]'); if (!el) return;
    var fn = A[el.dataset.a]; if (fn) { ev.preventDefault(); fn(el, ev); }
  });
  document.addEventListener('input', function (ev) {
    var el = ev.target;
    if (el.dataset.f && UI.p.form) {
      var f = UI.p.form; f[el.dataset.f] = +el.value || f[el.dataset.f];
      var cEl = document.getElementById('contagem'); if (cEl) cEl.innerHTML = '<b style="color:#fff">' + contarCultos(f) + ' cultos</b> em ' + MESES[f.mes - 1].toLowerCase();
    }
    if (el.dataset.fp != null && UI.p.form) {
      UI.p.form.periodos[+el.dataset.fp][el.dataset.k] = el.value;
      var c2 = document.getElementById('contagem'); if (c2) c2.innerHTML = '<b style="color:#fff">' + contarCultos(UI.p.form) + ' cultos</b> em ' + MESES[UI.p.form.mes - 1].toLowerCase();
    }
    if (el.closest && el.closest('.sheet') && (el.dataset.role || el.id === 'sn' || el.id === 'spl')) {
      var box = el.closest('.field'), pk = box && box.parentNode.querySelector('.pick');
      if (box && box.nextElementSibling && box.nextElementSibling.classList.contains('pick')) pk = box.nextElementSibling;
      if (!pk && el.id === 'sn') { var tw = el.closest('.two'); pk = tw && tw.nextElementSibling && tw.nextElementSibling.classList.contains('pick') ? tw.nextElementSibling : null; }
      if (pk) { var sel = el.id === 'sn' ? [el.value.trim()] : separaNomes(el.value); pk.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', sel.indexOf(b.dataset.nome) >= 0); }); }
    }
    if (el.dataset.a2 === 'igreja') { S.igreja = el.value; save(); }
    if (el.dataset.a2 === 'avHora' && el.value) { S.avisos[el.dataset.k] = el.value; save(); }
    if (el.dataset.a2 === 'avDia') { S.avisos.diaSemana = +el.value; save(); }
    if (el.dataset.a2 === 'avQuando') { S.avisos.quando = el.value; save(); }
    if (el.dataset.a2 === 'calNome') { cal(UI.p.id).nome = el.value; save(); }
    if (el.dataset.a2 === 'impNome') { UI.p.imp.nome = el.value; }
  });
  document.addEventListener('change', function (ev) {
    var el = ev.target;
    if (el.dataset.a2 === 'impMes') {
      var it = UI.p.imp.itens[+el.dataset.i], m = pad(+el.value);
      var shift = function (s) { return s.slice(0, 5) + m + s.slice(7); };
      var mesmoMes = it.fim.slice(5, 7) === it.inicio.slice(5, 7);
      it.inicio = shift(it.inicio); if (mesmoMes) it.fim = shift(it.fim);
      if (it.fim < it.inicio) it.fim = it.inicio;
      render();
    }
    if ((el.dataset.f === 'mes' || el.dataset.f === 'ano') && UI.p.form) render();
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter' && ev.target.id === 'pn') { var b = document.querySelector('.sheet [data-a="pessoaSalvar"]'); if (b) A.pessoaSalvar(b); }
  });
  // botão "voltar" do Android
  document.addEventListener('backbutton', function () { if (document.querySelector('.sheet-bg')) closeSheet(); else if (UI.view !== 'inicio') go('inicio'); });
  if (isNative() && window.capacitorApp) {
    var CapApp = window.capacitorApp.App;
    CapApp.addListener('backButton', function () {
      if (document.querySelector('.sheet-bg')) closeSheet(); else if (UI.view !== 'inicio') go('inicio'); else CapApp.exitApp();
    });
  }

  if (LN()) {
    LN().addListener('localNotificationActionPerformed', function (ev) {
      var ex = ev && ev.notification && ev.notification.extra; if (!ex) return;
      if (ex.acao === 'enviar') go('enviar', { periodo: ex.periodo, data: ex.data });
      if (ex.acao === 'backup') go('config');
    });
  }
  render();
  setTimeout(function () { var primeira = !S.avisosPedidos; S.avisosPedidos = true; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} agendarAvisos(primeira && isNative()); }, 2000);
})();
