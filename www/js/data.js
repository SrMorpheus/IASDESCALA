/* Dados iniciais do app.
   Calendário Oficial 2027 – Missão Pará-Amapá, transcrito do PDF oficial.
   Formato de cada linha: [mês, dia | 'dd-dd' | 'dd/mm-dd/mm', título] */
(function () {
  var C = [
    [1, '01-30', 'Evangelismo das Primícias'], [1, '02', 'Sábado Missionário Primícias'], [1, '06', 'Quarta Kids'],
    [1, '05-10', 'VI Campori Sul-Americano de DBV'], [1, '09', 'Sábado Igreja Local'], [1, '16', 'Sábado Mordomia Cristã EDMC'],
    [1, '16', 'Retorno Férias Pastorais'], [1, '18', 'Início Ano Letivo Educação Adventista'], [1, '23', 'Sábado Igreja Local'],
    [1, '23', 'Início do Projeto Conte Comigo'], [1, '27', 'Quarta do Poder MM'], [1, '29-30', 'Webinar GA Mídia Teen'],
    [1, '30', 'Sábado Igreja Local'],

    [2, '02', 'Live Lançamento ‘A Busca’ (ODTN)'], [2, '03', 'Quarta Teen'], [2, '05-10', 'Retiro Espiritual'],
    [2, '06', 'Sábado Igreja Local'], [2, '12', 'Experiência do Sábado'], [2, '12', 'Meu 1º Estudo Bíblico'],
    [2, '13', 'Dia D do Estudo Bíblico'], [2, '13', 'Lançamento EDMC Belém'], [2, '14', 'Lançamento Domingos Especiais EBNT'],
    [2, '14', 'Lançamento EDMC Amapá'], [2, '14', 'Escola de Formação do Ancionato Belém e Ilhas'], [2, '18-27', '10 Dias de Clamor'],
    [2, '20-27', 'Programa Adorai'], [2, '20', 'Sábado Adorai'], [2, '21', 'Início Domingos Especiais EBNT'],
    [2, '24', 'Quarta do Poder MM'], [2, '27', 'Sábado Adorai'], [2, '27', 'Festival das Duplas Missionárias (Tarde)'],
    [2, '28', 'Domingos Especiais EBNT'],

    [3, '01-04', 'Concílio Pastoral'], [3, '03', 'Quarta Kids'], [3, '06', 'Sábado Missionário Semana Santa'],
    [3, '06', 'Treinamento Master Belém e Ilhas (Tarde)'], [3, '06', 'Aula Inaugural do Maranata Academy e Fábrica de Líderes (Tarde)'],
    [3, '06', 'Dia da igreja acolhedora'], [3, '07', 'Domingos Especiais EBNT'], [3, '07', 'Trimestral Belém'],
    [3, '11-13', 'Vida por Vidas'], [3, '13', 'Sábado Mordomia Cristã EDMC'], [3, '13', 'Projeto Tudo Começa em Casa (Tarde)'],
    [3, '14', 'Domingos Especiais EBNT'], [3, '14', 'Trimestral Ilhas'], [3, '20', 'Dia Mundial do Jovem Adventista'],
    [3, '21', 'Domingos Especiais EBNT'], [3, '21', 'Trimestral Macapá'], [3, '21-27', 'Evangelismo de Semana Santa'],
    [3, '21/03-09/04', 'Evangelismo Master'], [3, '27', 'Sábado Igreja Local'], [3, '27', 'GER Grupo Especial de Revisão (Tarde)'],
    [3, '27', 'Vigília Dia de Pôr em Dia (20h)'], [3, '28', 'Domingos Especiais EBNT'], [3, '31', 'Quarta do Poder MM'],

    [4, '03', 'Sábado Missionário Pontos de Luz'], [4, '04', 'Domingos Especiais EBNT'], [4, '04', 'Webinar Maranata'],
    [4, '05-25', 'Evangelismo Pastoral'], [4, '07', 'Quarta Teen'], [4, '10', 'Sábado Igreja Local'],
    [4, '11', 'Domingos Especiais EBNT'], [4, '11', 'Encontro de Diretores do MAP Amapá (Tarde)'], [4, '17', 'Sábado Mordomia Cristã EDMC'],
    [4, '18', 'Domingos Especiais EBNT'], [4, '18', 'Universidade da Escola Sabatina'], [4, '24', 'Sábado Dia do MAP'],
    [4, '24', 'Encontro de Diret. MAP Belém (Tarde)'], [4, '25', 'Domingos Especiais EBNT'], [4, '28', 'Quarta do Poder MM'],
    [4, '30', 'Experiência do Sábado'],

    [5, '01', 'Dia D do Estudo Bíblico'], [5, '01', 'Lançamento das Classes Bíblicas da Primavera'],
    [5, '01', 'Primeira Colheita das Duplas Missionárias'], [5, '02', 'Domingos Especiais EBNT'],
    [5, '02', 'Live Lançamento Classes Bíblicas Primavera'], [5, '02-08', 'Semana de Oração Diretores de Mordomia Online (5h)'],
    [5, '03-15', 'Identidade Digital Online'], [5, '05', 'Quarta Kids'], [5, '08', 'Sábado Mordomia Cristã EDMC - Saúde'],
    [5, '08', 'Congresso de Saúde e Publicações (Tarde)'], [5, '09', 'Domingos Especiais EBNT'], [5, '09-15', 'Semana do Lenço Aventureiros'],
    [5, '15', 'Sábado da Criança e Dia Mundial dos Aventureiros'], [5, '16', 'Domingos Especiais EBNT'],
    [5, '22', 'Sábado do Serviço Voluntário Adventista SVA'], [5, '22', 'Congresso SVA (Tarde)'],
    [5, '22-23', 'Fim de Semana da Família Amapá'], [5, '22-23', 'Casais de Esperança e Renovação de Votos Amapá'],
    [5, '23', 'Domingos Especiais EBNT'], [5, '23', 'Concílio do Ancionato Amapá'], [5, '26', 'Quarta do Poder MM'],
    [5, '29', 'Sábado de Liberdade Religiosa'], [5, '29', 'CFC - Centro de Formação de Calebes Distrital (Tarde)'],
    [5, '29/05-05/06', 'Semana de Colheita do Evangelismo Feminino'], [5, '30', 'Domingos Especiais EBNT'],

    [6, '02', 'Quarta Teen'], [6, '05', 'Sábado Missionário da Mulher Adventista'], [6, '06', 'Domingos Especiais EBNT'],
    [6, '06', 'Trimestral Belém'], [6, '06', 'Concílio do Ancionato Belém e Ilhas'], [6, '07-08', 'Concílio Pastoral Belém e Ilhas'],
    [6, '10-11', 'Concílio Pastoral Amapá'], [6, '10-12', 'Vida por Vidas'], [6, '11-13', 'Fim de Semana da Família Belém e Ilhas'],
    [6, '11-13', 'Casais de Esperança e Renovação de Votos Belém e Ilhas'], [6, '12', 'Sábado Igreja Local'],
    [6, '12', 'Projeto Tudo Começa em Casa (Tarde)'], [6, '13', 'Domingos Especiais EBNT'], [6, '13', 'Start Calebe Amapá (Manhã)'],
    [6, '13', 'Trimestral Ilhas'], [6, '18-20', 'Campal das Águas'], [6, '19', 'Sábado Mordomia Cristã EDMC'],
    [6, '20', 'Domingos Especiais EBNT'], [6, '20', 'Trimestral Macapá'], [6, '20', 'Curso de Noivos Presencial'],
    [6, '20-26', 'Semana Decisão Jovem Reencontro'], [6, '26', 'Sábado Igreja Local'], [6, '26', 'Dia do Ancionato'],
    [6, '27', 'Domingos Especiais EBNT'], [6, '27', 'Start Calebe 2027 Belém e Ilhas'], [6, '30', 'Quarta do Poder MM'],

    [7, '03', 'Sábado Missionário Calebe'], [7, '03', 'Concílio de Treinamento da Liderança (Tarde)'], [7, '03-31', 'Missão Calebe'],
    [7, '03-31', 'Escola Cristã de Férias'], [7, '04', 'Domingos Especiais EBNT'], [7, '07', 'Quarta Kids'], [7, '10', 'Dia do Colportor'],
    [7, '11', 'Domingos Especiais EBNT'], [7, '17', 'Sábado Mordomia Cristã EDMC'], [7, '18', 'Domingos Especiais EBNT'],
    [7, '24', 'Sábado Igreja Local'], [7, '25', 'Domingos Especiais EBNT'], [7, '25-31', 'Celebração Calebe Distrital'],
    [7, '28', 'Quarta do Poder MM'], [7, '31', 'Sábado Igreja Local'],

    [8, '01', 'Congresso de Música Pará'], [8, '04', 'Quarta da Família'], [8, '06-08', 'Campais MPA'], [8, '07', 'Sábado Missionário ASA'],
    [8, '08', 'Domingos Especiais EBNT'], [8, '11', 'Quarta da Família'], [8, '13-14', 'Congresso do MM Amapá'], [8, '14', 'Dia do Diaconato'],
    [8, '14', 'Encontro para Novos Conversos (Tarde)'], [8, '15', 'Domingos Especiais EBNT'], [8, '15', 'Treinamento Evangelismo Master'],
    [8, '18', 'Quarta da Família'], [8, '21', 'Projeto Quebrando o Silêncio'], [8, '22', 'Domingos Especiais EBNT'],
    [8, '22', 'Congresso de Música Amapá'], [8, '22-28', 'Semana Fidelidade'], [8, '25', 'Quarta da Família'],
    [8, '28', 'Encontro EDMCs 2.0 Belém e Ilhas'], [8, '29', 'Domingos Especiais EBNT'], [8, '29', 'Projeto Maná'],

    [9, '01', 'Quarta da Família'], [9, '01-21', 'Evangelismo Master'], [9, '03', 'Experiência do Sábado'], [9, '04', 'Dia D do Estudo Bíblico'],
    [9, '04', 'Projeto Tudo Começa em Casa (Tarde)'], [9, '05', 'Domingos Especiais EBNT / Trimestral Belém'],
    [9, '06-25', 'Evangelismo Pastoral Onevoice27'], [9, '08', 'Quarta da Família'], [9, '11', 'Impacto Esperança'],
    [9, '11', 'Concílio de Treinamento da Liderança (Tarde)'], [9, '12', 'Domingos Especiais EBNT / Trimestral Macapá'],
    [9, '12', 'Webinar Universitário - Campus Mission'], [9, '13-18', 'Semana do Lenço Desbravadores'], [9, '15', 'Quarta da Família'],
    [9, '18', 'Dia Mundial do Desbravador / Batismo da Primavera'], [9, '18', 'Onevoice27 / Concentração Batismal'],
    [9, '19', 'Domingos Especiais EBNT / Trimestral Ilhas'], [9, '19-24', 'Semana da Esperança'], [9, '22', 'Quarta da Família'],
    [9, '25', 'Sábado Mordomia Cristã EDMC'], [9, '25', 'Celebração Onevoice27 / Batismos'], [9, '26', 'Domingos Especiais EBNT'],
    [9, '29', 'Quarta da Família'],

    [10, '02', 'Sábado Missionário da Educação Adventista'], [10, '03', 'Domingos Especiais EBNT'], [10, '06', 'Quarta Teen'],
    [10, '09', 'Sábado Igreja Local'], [10, '09', 'Aniversário da Escola Sabatina'], [10, '10', 'Domingos Especiais EBNT'],
    [10, '15-17', 'EJC - Encontro de Jovens com Cristo Macapá'], [10, '16', 'Sábado Mordomia Cristã EDMC'],
    [10, '17', 'Domingos Especiais EBNT'], [10, '23', 'Sábado da Criação'], [10, '23', 'Reencontro MM (Tarde)'],
    [10, '24', 'Domingos Especiais EBNT'], [10, '27', 'Quarta do Poder MM'], [10, '29/10-01/11', 'Congresso do MM Belém'],
    [10, '30', 'Sábado Igreja Local'], [10, '30', 'Dia do Pastor e das Vocações Ministeriais'], [10, '31', 'Domingos Especiais EBNT'],

    [11, '02', 'Projeto Bálsamo'], [11, '03', 'Quarta Kids'], [11, '05', 'Experiência do Sábado'], [11, '06', 'Dia D do Estudo Bíblico'],
    [11, '06', 'Dia do Espírito de Profecia'], [11, '07', 'Domingos Especiais EBNT'], [11, '13', 'Sábado Mordomia Cristã - EDMC'],
    [11, '14', 'Domingos Especiais EBNT'], [11, '20', 'Sábado Igreja Local'], [11, '20', 'Congresso Distrital Identidade (Tarde)'],
    [11, '20-21', 'Assembleia Ordinária MPA'], [11, '21', 'Domingos Especiais EBNT'], [11, '24', 'Quarta do Poder MM'],
    [11, '27', 'Sábado Igreja Local'], [11, '27', 'Celebra Teen Pará / Final Beep Teen'], [11, '28', 'Domingos Especiais EBNT'],

    [12, '01', 'Quarta Teen'], [12, '04', 'Sábado Missionário'], [12, '04', 'FEMUSA'], [12, '04', 'Projeto Tudo Começa em Casa (Tarde)'],
    [12, '05', 'Domingos Especiais EBNT'], [12, '11', 'Sábado Mordomia Cristã - EDMC'], [12, '11', 'Sábado de Celebração SVA Belém e Ilhas'],
    [12, '11', 'Celebra Teen Amapá'], [12, '12', 'Fim dos Domingos Especiais EBNT (Batismos)'], [12, '15', 'Celebração Família Pastoral'],
    [12, '16', 'Férias Pastorais'], [12, '18', 'Mutirão de Natal'], [12, '25', 'Dia de Natal'], [12, '29', 'Quarta do Poder MM']
  ];

  var MM = [
    [1, '27', 'Quarta do Poder MM'], [2, '12', 'Experiência do Sábado · Meu 1º Estudo Bíblico'], [2, '18-27', '10 Dias de Oração'],
    [2, '24', 'Quarta do Poder MM'], [3, '31', 'Quarta do Poder MM'], [4, '28', 'Quarta do Poder MM'], [4, '30', 'Experiência do Sábado'],
    [5, '26', 'Quarta do Poder MM'], [5, '29/05-05/06', 'Semana de Colheita do Evangelismo Feminino'],
    [6, '05', 'Sábado Missionário da Mulher Adventista'], [6, '30', 'Quarta do Poder MM'], [7, '28', 'Quarta do Poder MM'],
    [8, '13-14', 'Congresso do MM Amapá'], [8, '21', 'Projeto Quebrando o Silêncio'], [9, '03', 'Experiência do Sábado'],
    [10, '23', 'Reencontro MM (Tarde)'], [10, '27', 'Quarta do Poder MM'], [10, '29/10-01/11', 'Congresso do MM Belém'],
    [11, '05', 'Experiência do Sábado'], [11, '24', 'Quarta do Poder MM'], [12, '29', 'Quarta do Poder MM']
  ];

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function toItems(rows, year) {
    return rows.map(function (r) {
      var m = r[0], d = String(r[1]), ini, fim;
      var mm = d.match(/^(\d{2})\/(\d{2})-(\d{2})\/(\d{2})$/);
      if (mm) {
        ini = year + '-' + mm[2] + '-' + mm[1];
        var y2 = Number(mm[4]) < Number(mm[2]) ? year + 1 : year;
        fim = y2 + '-' + mm[4] + '-' + mm[3];
      } else if (d.indexOf('-') > 0) {
        var p = d.split('-');
        ini = year + '-' + pad(m) + '-' + p[0];
        fim = year + '-' + pad(m) + '-' + p[1];
      } else {
        ini = fim = year + '-' + pad(m) + '-' + d;
      }
      return { inicio: ini, fim: fim, titulo: r[2] };
    });
  }

  function cultoJan(data, prog, pregador, funcao, plataforma) {
    var d = new Date(+data.slice(0, 4), +data.slice(5, 7) - 1, +data.slice(8)).getDay();
    return { data: data, turno: d === 6 ? 'Manhã' : 'Noite', programacao: prog || '', pregador: pregador || '', funcao: funcao || 'Pregador', plataforma: plataforma || '', periodo: '' };
  }

  window.SEED = {
    versao: 1,
    igreja: 'IASD Remédios II',
    pregadores: ['Aderaldo Baeta', 'Carla Jati', 'Maria do Carmo', 'Francisca Jati', 'Bruno Barros', 'Lucas Lopes'].map(function (n, i) {
      return { id: 'p' + (i + 1), nome: n };
    }),
    calendarios: [
      { id: 'cal-mpa-2027', nome: 'Calendário Oficial 2027 · Missão Pará-Amapá', ativo: true, itens: toItems(C, 2027) },
      { id: 'cal-mm-2027', nome: 'Ministério da Mulher 2027', ativo: true, itens: toItems(MM, 2027) }
    ],
    escalas: [{
      id: 'esc-2027-01', ano: 2027, mes: 1, dias: [6, 0, 3], turnos: { 6: ['Manhã'], 0: ['Noite'], 3: ['Noite'] }, plataforma: true, incluirCal: true,
      cals: ['cal-mpa-2027', 'cal-mm-2027'], periodos: [],
      cultos: [
        cultoJan('2027-01-02', 'Sábado Missionário Primícias', 'Diretor Aderaldo Baeta', 'Responsável'),
        cultoJan('2027-01-03'),
        cultoJan('2027-01-06', 'Quarta Kids', 'Diretora Carla Jati', 'Responsável'),
        cultoJan('2027-01-09', 'Sábado Igreja Local', 'Bruno Barros', 'Pregador', 'Luan Kairo e Salomão'),
        cultoJan('2027-01-10'),
        cultoJan('2027-01-13'),
        cultoJan('2027-01-16', 'Mordomia Cristã (EDMC)', 'Diretora Maria do Carmo', 'Responsável'),
        cultoJan('2027-01-17'),
        cultoJan('2027-01-20'),
        cultoJan('2027-01-23', 'Sábado Igreja Local'),
        cultoJan('2027-01-24'),
        cultoJan('2027-01-27', 'Quarta do Poder MM', 'Diretora Francisca Jati', 'Responsável'),
        cultoJan('2027-01-30', 'Sábado Igreja Local'),
        cultoJan('2027-01-31', '', 'Lucas Lopes', 'Pregador')
      ]
    }]
  };
})();
