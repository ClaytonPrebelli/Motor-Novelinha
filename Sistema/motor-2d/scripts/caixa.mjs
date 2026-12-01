// Livro-caixa da série: um lançamento por linha, saldo sempre calculado.
//
// Uso (da pasta do Método):
//   node Sistema/motor-2d/scripts/caixa.mjs saldo 5            saldo ao fim do Dia 5
//   node Sistema/motor-2d/scripts/caixa.mjs abertura 5         saldo no primeiro quadro do Dia 5
//   node Sistema/motor-2d/scripts/caixa.mjs extrato 5          JSON pronto para o cartão M.extrato
//   node Sistema/motor-2d/scripts/caixa.mjs validar            confere o livro contra os episódios
//   node Sistema/motor-2d/scripts/caixa.mjs aplicar 5          grava caixaPorFala no episodio.json do Dia 5
//   node Sistema/motor-2d/scripts/caixa.mjs aplicar --todos    grava em todos os episódios encontrados
//   node Sistema/motor-2d/scripts/caixa.mjs novo 6 caixinha 95 "Dia 6: 20 curtidas, ..."
//   node Sistema/motor-2d/scripts/caixa.mjs novo 6 historia 300 "cachê do bar da praça" --fala l08
//
// Regra da série: caixinha entra na ABERTURA do episódio seguinte (é contada depois de publicar).
// Dinheiro de história com "fala" entra no HUD no começo daquela fala. Sem fala, entra na abertura.
import fs from 'node:fs';
import path from 'node:path';
import { EPISODIOS, MINHA_SERIE, args, erro, lerJson, lerRoteiro, relKit } from './comum.mjs';

const ARQ = path.join(MINHA_SERIE, 'caixa.json');
const a = args();
const moeda = (v) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);
const r2 = (v) => Math.round((v + Number.EPSILON) * 100) / 100;
const num = (v) => Number(String(v).replace(',', '.'));
// mesmo estilo dos episodio.json atuais: 2 espaços, listas curtas de números/texto na mesma linha
function formatar(v, ind = 0) {
  const pad = '  '.repeat(ind), pad2 = '  '.repeat(ind + 1);
  if (Array.isArray(v)) {
    if (!v.length) return '[]';
    const simples = v.every((x) => x === null || typeof x !== 'object');
    if (simples && JSON.stringify(v).length <= 90) return '[' + v.map((x) => JSON.stringify(x)).join(', ') + ']';
    return '[\n' + v.map((x) => pad2 + formatar(x, ind + 1)).join(',\n') + '\n' + pad + ']';
  }
  if (v && typeof v === 'object') {
    const e = Object.entries(v);
    if (!e.length) return '{}';
    return '{\n' + e.map(([k, x]) => pad2 + JSON.stringify(k) + ': ' + formatar(x, ind + 1)).join(',\n') + '\n' + pad + '}';
  }
  return JSON.stringify(v);
}

const livro = lerJson(ARQ, null);
if (!livro) erro(`Falta ${relKit(ARQ)}. Peça ao Claude: monta o livro-caixa da série.`);
const L = Array.isArray(livro.lancamentos) ? livro.lancamentos : [];
L.forEach((x, i) => {
  if (!Number.isFinite(x.valor)) erro(`O lançamento ${i + 1} (${x.descricao || 'sem descrição'}) não tem valor numérico.`);
  if (!Number.isFinite(x.dia)) erro(`O lançamento ${i + 1} (${x.descricao || 'sem descrição'}) não tem "dia".`);
});

const doDia = (dia) => L.filter((x) => x.dia === dia);
const abertura = (dia) => r2(L.filter((x) => x.dia < dia).reduce((s, x) => s + x.valor, 0));
const fechamento = (dia) => r2(abertura(dia) + doDia(dia).filter((x) => x.tipo !== 'caixinha').reduce((s, x) => s + x.valor, 0));
const saldo = (dia) => r2(L.filter((x) => x.dia <= dia).reduce((s, x) => s + x.valor, 0));
const eventos = (dia) => doDia(dia).filter((x) => x.tipo !== 'caixinha' && x.fala).sort((p, q) => String(p.fala).localeCompare(String(q.fala), 'pt-BR', { numeric: true }));

// ---------- episódios no disco ----------
function pastasComEpisodio() {
  const out = [];
  const entra = (dir, prefixo = '') => {
    if (!fs.existsSync(dir)) return;
    for (const n of fs.readdirSync(dir)) {
      const p = path.join(dir, n);
      if (n.startsWith('_') || !fs.statSync(p).isDirectory()) continue;
      if (fs.existsSync(path.join(p, 'episodio.json'))) out.push({ nome: prefixo + n, pasta: p });
      if (n === 'Meus Videos') continue;
    }
    const testes = path.join(dir, '_testes');
    if (fs.existsSync(testes)) for (const n of fs.readdirSync(testes)) {
      const p = path.join(testes, n);
      if (fs.statSync(p).isDirectory() && fs.existsSync(path.join(p, 'episodio.json'))) out.push({ nome: '_testes/' + n, pasta: p });
    }
  };
  entra(EPISODIOS);
  return out;
}
function mapaDeDias() {
  const m = new Map();
  for (const ep of pastasComEpisodio()) {
    const j = lerJson(path.join(ep.pasta, 'episodio.json'), {});
    if (!j.dia) continue;
    const atual = m.get(j.dia);
    // prefere a pasta "ep0N-diaN" em vez de teste
    if (!atual || (atual.nome.startsWith('_testes/') && !ep.nome.startsWith('_testes/'))) m.set(j.dia, { ...ep, json: j });
  }
  return m;
}

// ---------- comandos ----------
const cmd = String(a._[0] || '').toLowerCase();
if (!cmd) erro('Diga o comando: saldo, abertura, extrato, validar, aplicar ou novo. Exemplo: caixa.mjs saldo 5');

if (cmd === 'saldo' || cmd === 'abertura') {
  const dia = Number(a._[1]);
  if (!dia) erro('Diga o dia. Exemplo: caixa.mjs saldo 5');
  const v = cmd === 'saldo' ? saldo(dia) : abertura(dia);
  console.log(`${cmd === 'saldo' ? 'Saldo' : 'Abertura'} do Dia ${dia}: ${moeda(v)}`);
  process.exit(0);
}

if (cmd === 'extrato') {
  const dia = Number(a._[1]);
  if (!dia) erro('Diga o dia. Exemplo: caixa.mjs extrato 5');
  const linhas = eventos(dia).map((x) => [x.descricao, x.valor]);
  if (!linhas.length) erro(`O Dia ${dia} não tem lançamento de história em cena. Use saldo ou abertura.`);
  console.log(JSON.stringify({ titulo: `EXTRATO DO DIA ${dia}`, anterior: abertura(dia), linhas, total: fechamento(dia) }, null, 2));
  process.exit(0);
}

if (cmd === 'validar') {
  const mapa = mapaDeDias();
  const problemas = [];
  const avisos = [];
  const dias = [...new Set(L.map((x) => x.dia))].sort((p, q) => p - q);
  for (const dia of dias) {
    const ep = mapa.get(dia);
    if (!ep) { avisos.push(`Dia ${dia}: livro tem lançamento, mas não achei a pasta do episódio.`); continue; }
    const j = ep.json;
    const ab = abertura(dia), fe = fechamento(dia), sa = saldo(dia);
    const cp = j.caixaPorFala;
    if (j.caixaAnterior !== undefined && r2(j.caixaAnterior) !== ab) {
      problemas.push(`${ep.nome}: caixaAnterior ${moeda(j.caixaAnterior)} deve ser ${moeda(ab)} (abertura do Dia ${dia}).`);
    }
    if (j.caixa !== undefined && r2(j.caixa) !== fe) {
      problemas.push(`${ep.nome}: caixa ${moeda(j.caixa)} deve ser ${moeda(fe)} (fechamento em cena do Dia ${dia}).`);
    }
    if (!cp) {
      if (ab !== fe) avisos.push(`${ep.nome}: sem caixaPorFala. O HUD mostra o número final desde o começo. Rode: caixa.mjs aplicar ${dia}`);
      continue;
    }
    if (r2(cp.inicial) !== ab) problemas.push(`${ep.nome}: caixaPorFala.inicial ${moeda(cp.inicial)} deve ser ${moeda(ab)}.`);
    const somaCp = r2((cp.eventos || []).reduce((s, x) => s + x.soma, 0));
    const somaCx = r2(doDia(dia).filter((x) => x.tipo !== 'caixinha').reduce((s, x) => s + x.valor, 0));
    if (somaCp !== somaCx) problemas.push(`${ep.nome}: eventos do caixaPorFala somam ${moeda(somaCp)}, o livro soma ${moeda(somaCx)}.`);
    const roteiro = lerRoteiro(ep.pasta).map((f) => f.id);
    for (const ev of cp.eventos || []) if (!roteiro.includes(ev.fala)) problemas.push(`${ep.nome}: caixaPorFala aponta para a fala ${ev.fala}, que não existe no roteiro.`);
    const esperado = eventos(dia).map((x) => ({ fala: x.fala, soma: x.valor }));
    const atual = (cp.eventos || []).map((x) => ({ fala: x.fala, soma: x.soma }));
    if (JSON.stringify(esperado) !== JSON.stringify(atual)) problemas.push(`${ep.nome}: os eventos do caixaPorFala não batem com o livro (${JSON.stringify(atual)} x ${JSON.stringify(esperado)}).`);
    if (sa !== r2(fe + doDia(dia).filter((x) => x.tipo === 'caixinha').reduce((s, x) => s + x.valor, 0))) {
      problemas.push(`${ep.nome}: saldo do livro não fecha (${moeda(sa)}).`);
    }
  }
  console.log(`Livro: ${L.length} lançamentos, saldo final ${moeda(L.length ? saldo(Math.max(...L.map((x) => x.dia))) : 0)}.`);
  for (const aviso of avisos) console.log('AVISO: ' + aviso);
  if (!problemas.length) {
    console.log(`\nValidado: ${dias.length} dia(s) conferidos e sem divergência.`);
    process.exit(0);
  }
  console.log('\nDivergências:');
  for (const p of problemas) console.log(' - ' + p);
  console.log('\nCorrija o livro ou rode: caixa.mjs aplicar <dia>');
  process.exit(1);
}

if (cmd === 'aplicar') {
  const alvos = a['todos'] ? [...mapaDeDias().values()] : [mapaDeDias().get(Number(a._[1]))].filter(Boolean);
  if (!alvos.length) erro('Diga o dia ou use --todos. Exemplo: caixa.mjs aplicar 5');
  for (const ep of alvos) {
    const dia = ep.json.dia;
    const cp = { inicial: abertura(dia), animacao: Number(livro.animacao) || 0, eventos: eventos(dia).map((x) => ({ fala: x.fala, soma: x.valor, descricao: x.descricao })) };
    const j = { ...ep.json, caixaAnterior: abertura(dia), caixa: fechamento(dia) };
    if (cp.eventos.length) j.caixaPorFala = cp; else delete j.caixaPorFala;
    fs.writeFileSync(path.join(ep.pasta, 'episodio.json'), formatar(j) + '\n', 'utf8');
    console.log(`${ep.nome}: abertura ${moeda(abertura(dia))} → fechamento ${moeda(fechamento(dia))}${cp.eventos.length ? `, ${cp.eventos.length} evento(s)` : ''}.`);
  }
  process.exit(0);
}

if (cmd === 'novo') {
  const dia = Number(a._[1]);
  const tipo = String(a._[2] || '').toLowerCase();
  const valor = num(a._[3]);
  const descricao = a._[4];
  if (!dia || !['caixinha', 'historia'].includes(tipo) || !Number.isFinite(valor) || !descricao) {
    erro('Use: caixa.mjs novo <dia> caixinha|historia <valor> "<descrição>" [--fala l08]');
  }
  if (tipo === 'caixinha' && a.fala) erro('Caixinha não tem fala: ela entra na abertura do episódio seguinte.');
  const item = { id: `${tipo === 'caixinha' ? 'cx' : 'h'}-d${dia}-${Date.now().toString(36)}`, dia, tipo, descricao, valor: r2(valor) };
  if (a.fala) item.fala = a.fala;
  L.push(item);
  L.sort((x, y) => x.dia - y.dia);
  livro.lancamentos = L;
  livro.atualizado = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(ARQ, JSON.stringify(livro, null, 2) + '\n', 'utf8');
  console.log(`Lançado: Dia ${dia}, ${tipo}, ${moeda(valor)}. Saldo do dia: ${moeda(saldo(dia))}.`);
  console.log(`Agora rode: caixa.mjs aplicar ${dia}`);
  process.exit(0);
}

erro(`Comando "${cmd}" não existe. Use: saldo, abertura, extrato, validar, aplicar ou novo.`);
