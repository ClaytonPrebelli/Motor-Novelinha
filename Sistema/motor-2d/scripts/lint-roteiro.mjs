// Verificador de roteiro da série: aponta o que costuma estragar o episódio.
// Não bloqueia nada: imprime avisos em português simples para o Claude corrigir antes da parada 1.
//
// Uso (da pasta do Método):
//   node Sistema/motor-2d/scripts/lint-roteiro.mjs ep06-dia6
//   node Sistema/motor-2d/scripts/lint-roteiro.mjs ep06-dia6 --detalhes
//   node Sistema/motor-2d/scripts/lint-roteiro.mjs --todos
import fs from 'node:fs';
import path from 'node:path';
import { EPISODIOS, MINHA_SERIE, args, erro, lerJson, lerRoteiro, pastaEpisodio, relKit } from './comum.mjs';

const a = args();
const PALAVRAS_SUSPEITAS = new Set([
  'dissim', 'concerteza', 'derrepente', 'excessao', 'previlegio', 'beneficiente',
  'probrema', 'pobrema', 'seje', 'fizesse', 'menas', 'maiz', 'atravez', 'traz',
  'haver', 'houveram', 'imprecionante', 'reinvindicar', 'advinhar', 'entertenimento',
]);
const NUM = {
  um: 1, dois: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9,
  dez: 10, onze: 11, doze: 12, treze: 13, catorze: 14, quatorze: 14, quinze: 15,
  dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19,
  vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90,
  cem: 100, cento: 100, duzentos: 200, trezentos: 300, quatrocentos: 400, quinhentos: 500,
  seiscentos: 600, setecentos: 700, oitocentos: 800, novecentos: 900,
};
const normal = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const semTags = (s) => String(s).replace(/\[[^\]]*\]/g, ' ');
const palavras = (s) => semTags(s).split(/\s+/).filter((p) => /[\p{L}\p{N}]/u.test(p));
// fala média medida nos 5 episódios: 2,9 palavras por segundo
const PALAVRAS_POR_SEGUNDO = 2.9;
// duração de cada formato (segundos). A série tem a faixa dela; avulso tem a sua.
const LIMITES = {
  serie: [35, 55], curiosidade: [15, 35], historia: [30, 60],
  esquete: [15, 40], explicacao: [25, 50], humor: [10, 30],
};
// número que pode ser dinheiro. "dois bares", "dez dias" e "um bar" são quantidade, não caixa.
const ehDinheiro = (v) => v.valor >= 100;

// valores ditos: "mil quatrocentos e vinte e um", "R$ 1.421", "trezentos", "300"
function valoresDe(texto) {
  const limpo = normal(semTags(texto))
    .replace(/(\d)[.](\d{3})/g, '$1$2')   // 1.421 → 1421
    .replace(/(\d),(\d{2})\b/g, '$1.$2')  // 1.421,50 → 1421.50
    .replace(/[^\p{L}\p{N}\s$]/gu, ' ');
  const t = limpo.split(/\s+/).filter(Boolean);
  const out = [];
  for (const bruto of String(texto).matchAll(/R\$\s*([\d.]+(?:,\d{2})?)/g)) {
    const n = Number(bruto[1].replace(/\./g, '').replace(',', '.'));
    if (Number.isFinite(n)) out.push({ valor: n, bruto: bruto[0], extenso: false });
  }
  for (let i = 0; i < t.length; i++) {
    if (/^\d+(\.\d+)?$/.test(t[i])) { // número em algarismo
      const n = Number(t[i]);
      if (Number.isFinite(n)) out.push({ valor: n, bruto: t[i], extenso: false });
      continue;
    }
    if (!(t[i] in NUM) && t[i] !== 'mil' && t[i] !== 'milhao' && t[i] !== 'milhoes') continue;
    const grupo = [t[i]]; let j = i + 1;
    while (j < t.length && (t[j] in NUM || t[j] === 'mil' || t[j] === 'milhao' || t[j] === 'milhoes' || t[j] === 'e')) {
      if (t[j] === 'e' && !(t[j + 1] in NUM || t[j + 1] === 'mil')) break;
      grupo.push(t[j]); j++;
    }
    let total = 0, atual = 0, multiplicador = 0;
    for (const w of grupo) {
      if (w === 'e') continue;
      if (w === 'mil') { total += (atual || 1) * 1000; atual = 0; }
      else if (w === 'milhao' || w === 'milhoes') { total += (atual || 1) * 1000000; atual = 0; }
      else atual += NUM[w];
    }
    total += atual;
    if (total > 0) out.push({ valor: total, bruto: grupo.join(' '), extenso: true });
    i = j - 1;
  }
  return out;
}

function dadosDoCaixa() {
  const livro = lerJson(path.join(MINHA_SERIE, 'caixa.json'), null);
  if (!livro) return null;
  const L = livro.lancamentos || [];
  const doDia = (d) => L.filter((x) => x.dia === d);
  const abertura = (d) => L.filter((x) => x.dia < d).reduce((s, x) => s + x.valor, 0);
  const fechamento = (d) => abertura(d) + doDia(d).filter((x) => x.tipo !== 'caixinha').reduce((s, x) => s + x.valor, 0);
  return { livro, L, doDia, abertura, fechamento };
}

function fiosAbertos(biblia, dia) {
  if (!fs.existsSync(biblia)) return [];
  const md = fs.readFileSync(biblia, 'utf8');
  const sec = /## 4\. Fios abertos([\s\S]*?)(?:\n## |$)/.exec(md);
  if (!sec) return [];
  const out = [];
  for (const linha of sec[1].split(/\r?\n/)) {
    if (!linha.startsWith('|') || /^\|\s*-+/.test(linha) || /Fio\s*\|/.test(linha)) continue;
    const cels = linha.split('|').map((c) => c.trim()).filter(Boolean);
    if (cels.length < 4) continue;
    const aberto = Number((/Dia\s+(\d+)/.exec(cels[1]) || [])[1]);
    const estado = cels[2].toLowerCase();
    if (!aberto || !/aberto|latente|atrasado/.test(estado)) continue;
    out.push({ fio: cels[0], dia: aberto, estado: cels[2] });
  }
  return out;
}

function analisar(pasta, detalhes = false) {
  const avisos = [];
  const roteiro = lerRoteiro(pasta);
  const ep = lerJson(path.join(pasta, 'episodio.json'), {});
  const dia = ep.dia || 0;
  // série interativa tem "dia" e voto. Vídeo avulso só passa pelas regras de fala e de gancho.
  const ehSerie = !!ep.dia;
  const narrador = roteiro.filter((f) => f.quem === 'narrador');
  const totalPalavras = roteiro.reduce((s, f) => s + palavras(f.texto).length, 0);
  const duracao = totalPalavras / PALAVRAS_POR_SEGUNDO;
  // episódio já renderizado é histórico: não adianta cobrar estilo de vídeo publicado
  const arquivado = fs.existsSync(path.join(pasta, 'saida', 'video.mp4'));
  const aviso = (tipo, texto) => avisos.push({ tipo, texto });

  // 1. narrador (regra da série; em vídeo avulso a narração é o normal)
  const pctNarrador = roteiro.length ? Math.round(100 * narrador.length / roteiro.length) : 0;
  if (!arquivado && ehSerie && pctNarrador > 35) aviso('narrador', `O narrador fala ${pctNarrador}% das falas (${narrador.length} de ${roteiro.length}). O limite é 35%. Passe informação para cena ou para os personagens.`);

  // 2. tamanho das falas
  if (!arquivado) for (const f of roteiro) {
    const n = palavras(f.texto).length;
    if (n > 14) aviso('fala-longa', `${f.id} (${f.quem}) tem ${n} palavras. Corte para 14 ou menos, ou parta em duas falas.`);
  }

  // 3. gancho
  const primeira = roteiro[0];
  const inicio = normal(semTags(primeira.texto)).trim();
  if (!arquivado && /^(ontem|voces votaram|voce votou|no episodio anterior)/.test(inicio)) aviso('gancho', `${primeira.id} começa com recap ("${primeira.texto.slice(0, 40)}..."). A primeira fala tem que ser conflito, pergunta ou consequência.`);
  if (!arquivado && valoresDe(primeira.texto).some(ehDinheiro) && primeira.quem === 'narrador') aviso('gancho', `${primeira.id} começa com valor de dinheiro. Abra com conflito; o número vai para cartão.`);

  // 4. número recitado pelo narrador (só valor de dinheiro; "dez bares" é quantidade)
  if (!arquivado) for (const f of narrador) {
    const v = valoresDe(f.texto).filter((x) => x.extenso && ehDinheiro(x));
    if (v.length) aviso('numero-na-voz', `${f.id}: o narrador recita ${v.map((x) => `"${x.bruto}"`).join(', ')}. No máximo 2 números por episódio na voz; o resto vai para cartão.`);
  }

  // 5. palavras estranhas
  for (const f of roteiro) {
    for (const p of palavras(f.texto)) {
      const n = normal(p).replace(/[^a-z]/g, '');
      if (PALAVRAS_SUSPEITAS.has(n)) aviso('palavra', `${f.id}: "${p}" não parece português. Confira (pode ser "dissesse", "de repente"...).`);
    }
  }

  // 6. caixa: número dito antes do evento e HUD divergente
  const cx = ehSerie ? dadosDoCaixa() : null;
  if (cx) {
    const ab = cx.abertura(dia), fe = cx.fechamento(dia);
    if (ep.caixaAnterior !== undefined && Math.abs(ep.caixaAnterior - ab) > 0.009) aviso('caixa', `O episodio.json abre em R$ ${ep.caixaAnterior.toFixed(2)} e o livro-caixa diz R$ ${ab.toFixed(2)}. Rode caixa.mjs aplicar ${dia}.`);
    if (ep.caixa !== undefined && Math.abs(ep.caixa - fe) > 0.009) aviso('caixa', `O episodio.json fecha em R$ ${ep.caixa.toFixed(2)} e o livro-caixa diz R$ ${fe.toFixed(2)}. Rode caixa.mjs aplicar ${dia}.`);
    const idx = Object.fromEntries(roteiro.map((f, i) => [f.id, i]));
    const eventosEmCena = cx.doDia(dia)
      .filter((x) => x.tipo !== 'caixinha' && x.fala && idx[x.fala] !== undefined)
      .sort((p, q) => idx[p.fala] - idx[q.fala]);
    const caixaEm = (i) => cx.abertura(dia) + eventosEmCena.filter((x) => idx[x.fala] < i).reduce((s, x) => s + x.valor, 0);
    // na mesma fala o dinheiro pode entrar no meio: vale o saldo antes e o depois dela
    const caixaDepois = (i) => caixaEm(i) + eventosEmCena.filter((x) => idx[x.fala] === i).reduce((s, x) => s + x.valor, 0);
    const futuros = new Set(eventosEmCena.map((x) => Math.round(caixaDepois(idx[x.fala]))));
    const fechado = Math.round(fe);
    roteiro.forEach((f, i) => {
      const atual = Math.round(caixaEm(i)), depois = Math.round(caixaDepois(i));
      for (const v of valoresDe(f.texto)) {
        if (!ehDinheiro(v)) continue;
        const n = Math.round(v.valor);
        if (n === atual || n === depois) continue;
        if (fechado === atual || !futuros.has(n)) continue;
        aviso('caixa', `${f.id}: diz "${v.bruto}", mas nesse ponto o caixa é R$ ${atual.toFixed(2)}. Esse valor só entra depois, na cena que justifica o dinheiro.`);
      }
    });
  }

  // 7. duração (cada formato tem a sua faixa)
  const formato = ep.formato || (ehSerie ? 'serie' : 'curiosidade');
  const [minDur, maxDur] = LIMITES[formato] || [15, 60];
  if (!arquivado && duracao > maxDur) aviso('duracao', `Estimativa de ${duracao.toFixed(0)} s com ${totalPalavras} palavras. O formato ${formato} pede até ${maxDur} s. Corte cena, não piada.`);
  if (!arquivado && duracao < minDur) aviso('duracao', `Estimativa de ${duracao.toFixed(0)} s. O formato ${formato} pede de ${minDur} a ${maxDur} s.`);

  // 8. fios da bíblia parados (a meta de bares é o fio principal, sempre lembrado em cena)
  if (ehSerie) for (const fio of fiosAbertos(path.join(MINHA_SERIE, 'BIBLIA.md'), dia)) {
    if (/atrasado/.test(fio.estado)) continue;
    const idade = dia - fio.dia;
    if (idade > 3 && (idade - 4) % 3 === 0) aviso('fio', `Fio aberto no Dia ${fio.dia} e ainda "${fio.estado}": ${fio.fio}. Já são ${idade} episódios. Retome ou feche.`);
  }

  // 9. ficha A/B e consequência do voto
  const md = path.join(pasta, 'EPISODIO.md');
  const textoMd = fs.existsSync(md) ? fs.readFileSync(md, 'utf8') : '';
  if (!arquivado && ehSerie) {
    const temFicha = /\|\s*Ganha\s*\|/i.test(textoMd) && /\|\s*Perde\s*\|/i.test(textoMd) && /Risco escondido/i.test(textoMd);
    if (!temFicha) aviso('ficha', 'Falta a ficha A/B no EPISODIO.md (tabela com Ganha, Perde e Risco escondido para A e B). Sem isso, uma opção fica obviamente melhor.');
    if (dia > 1) {
      const temVotoOntem = /voto de ontem|resultado do dia anterior|venceu no dia/i.test(textoMd) || roteiro.slice(0, 4).some((f) => /venceu|voces escolheram|voces votaram|votaram|voto de voce/i.test(normal(f.texto)));
      if (!temVotoOntem) aviso('consequencia', 'Não achei a consequência do voto anterior nem no roteiro nem no EPISODIO.md. O resultado tem que aparecer em cena, não só em recado.');
    }
  }

  // 10. fecho (o CTA pode vir antes da linha do dinheiro fictício)
  const fim = roteiro.slice(-3);
  if (!arquivado && ehSerie && !fim.some((f) => /comenta/.test(normal(f.texto)) && /\bou\b/.test(normal(f.texto)))) aviso('cta', `As últimas falas (${fim.map((f) => f.id).join(', ')}) não têm "Comenta ... ou ...".`);
  const temAvisoDinheiro = roteiro.some((f) => /dinheiro.*ficticio|ficticio|de mentira/i.test(normal(f.texto)));
  if (!arquivado && ehSerie && !temAvisoDinheiro && ep.formato !== 'curiosidade') aviso('dinheiro', 'Nenhuma fala avisa que o dinheiro é fictício. A regra 7 do CLAUDE.md pede o aviso na legenda e uma linha curta no fim.');

  return { pasta, ep, dia, roteiro, totalPalavras, duracao, pctNarrador, arquivado, ehSerie, avisos, detalhes };
}

function imprimir(r) {
  const nome = relKit(r.pasta);
  console.log(`\n=== ${nome}${r.ehSerie ? ` (Dia ${r.dia})` : ' (vídeo avulso)'}${r.arquivado ? ' · já renderizado' : ''} ===`);
  console.log(`${r.roteiro.length} falas · ${r.totalPalavras} palavras · ~${r.duracao.toFixed(0)} s · narrador ${r.pctNarrador}%`);
  if (!r.avisos.length) { console.log('Sem avisos. Roteiro dentro das regras.'); return; }
  const ordem = ['gancho', 'narrador', 'numero-na-voz', 'caixa', 'fala-longa', 'duracao', 'palavra', 'fio', 'ficha', 'consequencia', 'cta', 'dinheiro'];
  const rotulo = {
    gancho: 'GANCHO', narrador: 'NARRADOR', 'numero-na-voz': 'NÚMERO NA VOZ', caixa: 'CAIXA',
    'fala-longa': 'FALA LONGA', duracao: 'DURAÇÃO', palavra: 'PALAVRA', fio: 'FIO ABERTO',
    ficha: 'FICHA A/B', consequencia: 'CONSEQUÊNCIA', cta: 'CTA', dinheiro: 'DINHEIRO FICTÍCIO',
  };
  for (const tipo of ordem) for (const av of r.avisos.filter((x) => x.tipo === tipo)) console.log(`  [${rotulo[tipo]}] ${av.texto}`);
}

if (a.todos) {
  console.log('Confere todos os roteiros. Episódio já renderizado só é conferido no caixa.');
  const pastas = fs.readdirSync(EPISODIOS).filter((n) => !n.startsWith('_') && fs.existsSync(path.join(EPISODIOS, n, 'roteiro.txt')));
  for (const n of pastas) imprimir(analisar(path.join(EPISODIOS, n), a.detalhes));
  const testes = path.join(EPISODIOS, '_testes');
  if (fs.existsSync(testes)) for (const n of fs.readdirSync(testes)) {
    const p = path.join(testes, n);
    if (fs.existsSync(path.join(p, 'roteiro.txt'))) imprimir(analisar(p, a.detalhes));
  }
  process.exit(0);
}

const nome = a._[0];
if (!nome) erro('Diga o episódio ou use --todos. Exemplo: lint-roteiro.mjs ep06-dia6');
const r = analisar(pastaEpisodio(nome), a.detalhes);
imprimir(r);
if (a.detalhes) {
  console.log('\nFalas:');
  for (const f of r.roteiro) console.log(`  ${f.id} ${f.quem}: ${f.texto}`);
  console.log('\nValores ditos por fala:');
  for (const f of r.roteiro) { const v = valoresDe(f.texto); if (v.length) console.log(`  ${f.id}: ${v.map((x) => `${x.bruto} (${x.valor})`).join(', ')}`); }
}
