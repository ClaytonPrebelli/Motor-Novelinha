// Conta os votos de um episódio e monta o extrato do próximo dia (dinheiro fictício da série).
//
// Uso (da pasta do Método):
//   node Sistema/motor-2d/scripts/votos.mjs <episodio> --metricas "seguiu=2,curtiu=18,salvou=3,compartilhou=0,comentou=13"
//   node Sistema/motor-2d/scripts/votos.mjs <episodio> --api <id_do_reel>   (lê comentários e métricas pela API do Instagram do aluno)
//
// Comentários: cole tudo em <episodio>/votos/comentarios.txt (do jeito que copiar do Instagram; pode vir bagunçado).
// Cada linha que tem só a opção A (ou só a B) conta um voto. Linha com as duas não conta.
// Quando dá para saber quem comentou (linha com o @ ou "nome: texto"), conta também as contas diferentes.
// Métricas: as do Insights do Reel (ou de votos/metricas.txt, uma por linha: seguiu=2).
// Valores de cada ação: tabela "placar" do SERIE.md.
// Saída: votos/RESULTADO.md e votos/resultado.json (o próximo episódio usa "caixaAnterior" e "caixa").
import fs from 'node:fs';
import path from 'node:path';
import { KIT, args, erro, lerJson, lerSerie, pastaEpisodio, pastaSerie, relKit } from './comum.mjs';

const a = args();
const pasta = pastaEpisodio(a._[0]);
const { serie } = lerSerie(pastaSerie(pasta));
const ep = lerJson(path.join(pasta, 'episodio.json'), {});
const dir = path.join(pasta, 'votos'); fs.mkdirSync(dir, { recursive: true });

// Livro-caixa da série (Minha Serie/caixa.json). Quando existe, ele manda no saldo:
// o caixa do dia N é o fechamento do dia N, e a caixinha contada agora entra como lançamento do dia N.
const livroArq = path.join(pastaSerie(pasta), 'caixa.json');
const livro = fs.existsSync(livroArq) ? lerJson(livroArq, null) : null;
const L = livro && Array.isArray(livro.lancamentos) ? livro.lancamentos : null;
const arred = (v) => Math.round((v + Number.EPSILON) * 100) / 100;
const soma = (f) => L.filter(f).reduce((s, x) => s + (Number(x.valor) || 0), 0);
const fechamento = (d) => arred(soma((x) => x.dia < d || (x.dia === d && x.tipo !== 'caixinha')));
const abertura = (d) => arred(soma((x) => x.dia < d));
if (!ep.voto || !ep.voto.a || !ep.voto.b) erro('O episodio.json não tem o voto do dia ("voto": {"a": "...", "b": "..."}).');
const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const A = ep.voto.a, B = ep.voto.b;
const re = (w) => new RegExp(`(^|[^a-z0-9])${norm(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`);
const reA = re(A), reB = re(B);
const reLetra = (letra) => new RegExp(`(^|[^A-Za-z0-9])${letra}+(?!${letra}|[A-Za-z0-9])`);
const reLetraA = reLetra('A'), reLetraB = reLetra('B');
const lerEnv = () => {
  const env = {};
  const arq = path.join(KIT, '.env');
  if (fs.existsSync(arq)) for (const l of fs.readFileSync(arq, 'utf8').split(/\r?\n/)) { const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(l); if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }
  return env;
};
const apiJson = async (url, token, tolerante = false) => {
  const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!r.ok) {
    const txt = (await r.text()).slice(0, 300);
    if (tolerante) return { _erro: `${r.status}: ${txt}` };
    erro(`A API do Instagram respondeu ${r.status}: ${txt}`);
  }
  return await r.json();
};

let linhas = [];
let fonteComentarios = 'comentarios.txt colado';
let metApi = {};
let detalhesApi = null;
const avisosApi = [];

if (a.api) {
  const env = lerEnv();
  const token = env.IG_ACCESS_TOKEN || process.env.IG_ACCESS_TOKEN;
  if (!token) erro('Falta IG_ACCESS_TOKEN no arquivo .env (o dono do canal cola o token dele lá, sem mandar no chat).');
  const baseApi = env.IG_API_BASE || process.env.IG_API_BASE || 'https://graph.instagram.com/v21.0';
  const mid = encodeURIComponent(String(a.api).trim());
  let url = `${baseApi}/${mid}/comments?fields=username,text&limit=50`;
  let paginas = 0;
  while (url && paginas < 200) {
    const j = await apiJson(url, token);
    for (const c of j.data || []) {
      const autor = c.username || (c.from && c.from.username);
      linhas.push(autor ? `@${autor}: ${c.text || ''}` : String(c.text || ''));
    }
    url = j.paging && j.paging.next; paginas++;
  }
  fs.writeFileSync(path.join(dir, 'comentarios.txt'), linhas.join('\n'), 'utf8');

  const media = await apiJson(`${baseApi}/${mid}?fields=like_count,comments_count,saved_count,shares_count`, token);
  for (const [campo, acao] of [['like_count', 'curtiu'], ['comments_count', 'comentou'], ['saved_count', 'salvou'], ['shares_count', 'compartilhou']]) {
    if (typeof media[campo] === 'number') metApi[acao] = media[campo];
    else avisosApi.push(`A API não trouxe ${campo}. Passe ${acao} pelo Insights se quiser contar.`);
  }

  let followersTotal = null;
  const eu = await apiJson(`${baseApi}/me?fields=id,followers_count`, token, true);
  if (eu._erro) avisosApi.push(`Não li seguidores pela API (${eu._erro}). Passe seguiu pelo Insights.`);
  else if (typeof eu.followers_count === 'number') followersTotal = eu.followers_count;
  else avisosApi.push('A API não trouxe followers_count. Passe seguiu pelo Insights.');

  const arqBase = path.join(pastaSerie(pasta), 'votos', 'seguidores-base.json');
  const baseAnt = lerJson(arqBase, {});
  const totalBase = Number.isFinite(baseAnt.base) ? baseAnt.base : (Number.isFinite(baseAnt.total) ? baseAnt.total : null);
  if (followersTotal !== null) {
    if (totalBase === null) avisosApi.push('Primeira leitura de seguidores: guardei o total como base. "seguiu" entra no próximo episódio.');
    else if (followersTotal >= totalBase) metApi.seguiu = followersTotal - totalBase;
    else avisosApi.push('O total de seguidores caiu. Não contei como negativo e mantive a base anterior.');
    fs.mkdirSync(path.dirname(arqBase), { recursive: true });
    fs.writeFileSync(arqBase, JSON.stringify({ base: totalBase === null ? followersTotal : totalBase, total: followersTotal, episodio: relKit(pasta), atualizadoEm: new Date().toISOString() }, null, 2), 'utf8');
  }

  detalhesApi = { mediaId: String(a.api).trim(), baseApi, lidoEm: new Date().toISOString(), comentarios: linhas.length, metricas: metApi, avisos: avisosApi };
  fs.writeFileSync(path.join(dir, 'metricas-api.json'), JSON.stringify(detalhesApi, null, 2), 'utf8');
  fonteComentarios = 'API do Instagram';
  console.log(`Lidos ${linhas.length} comentários e ${Object.keys(metApi).length} métricas pela API.`);
} else {
  const arq = path.join(dir, 'comentarios.txt');
  if (!fs.existsSync(arq)) { fs.writeFileSync(arq, '', 'utf8'); erro(`Cole os comentários em ${relKit(arq)} e rode de novo.`); }
  linhas = fs.readFileSync(arq, 'utf8').split(/\r?\n/);
}

const votos = { a: 0, b: 0 }, contas = { a: new Set(), b: new Set() };
let ambos = 0, autor = null;
for (const bruta of linhas) {
  const l = bruta.trim(); if (!l) continue;
  const m = /^@?([a-z0-9._]{2,30})\s*:\s*(.*)$/i.exec(l);
  let texto = l;
  if (m) { autor = m[1].toLowerCase(); texto = m[2]; }
  const t = norm(texto), temA = reA.test(t) || reLetraA.test(texto), temB = reB.test(t) || reLetraB.test(texto);
  if (!temA && !temB) { if (/^@?[a-z0-9._]{2,30}$/i.test(l)) autor = l.replace(/^@/, '').toLowerCase(); continue; }
  if (temA && temB) { ambos++; continue; }
  const k = temA ? 'a' : 'b'; votos[k]++; if (autor) contas[k].add(autor);
}
const totV = votos.a + votos.b;
const venc = votos.a === votos.b ? null : votos.a > votos.b ? A : B;

const metManual = {};
const fonteMet = a.metricas ? String(a.metricas) : fs.existsSync(path.join(dir, 'metricas.txt')) ? fs.readFileSync(path.join(dir, 'metricas.txt'), 'utf8') : '';
for (const p of fonteMet.split(/[,\n]/)) { const m = /^\s*([a-zçãé]+)\s*=\s*(-?\d+)/i.exec(p); if (m) metManual[norm(m[1])] = +m[2]; }
const met = { ...metApi, ...metManual };
const anterior = L ? fechamento(ep.dia || 0) : (ep.caixa ?? ep.caixaAnterior ?? serie.caixaInicial ?? 0);
if (L && ep.caixa !== undefined && Math.abs(Number(ep.caixa) - anterior) > 0.009) {
  avisosApi.push(`O episodio.json fecha em ${ep.caixa} e o livro-caixa diz ${anterior}. O livro manda. Rode: caixa.mjs aplicar ${ep.dia}.`);
}
const linhasEx = [];
for (const it of serie.placar || []) {
  const q = met[norm(it.acao)]; if (q === undefined) continue;
  linhasEx.push({ rotulo: `${q} ${it.rotulo || it.acao.toUpperCase()}`, acao: it.acao, quantidade: q, valor: it.valor, subtotal: +(q * it.valor).toFixed(2) });
}
const total = +(anterior + linhasEx.reduce((s, l) => s + l.subtotal, 0)).toFixed(2);
const dinheiro = (v) => `${serie.moeda || 'R$'} ${v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;

// A caixinha entra no livro como lançamento do próprio dia. A abertura do episódio seguinte soma tudo.
if (L) {
  const valorCaixinha = arred(total - anterior);
  const nomeMetrica = { seguiu: 'seguidores novos', curtiu: 'curtidas', comentou: 'comentários', salvou: 'salvamentos', compartilhou: 'compartilhamentos' };
  const descricao = `Dia ${ep.dia || '?'}: ${linhasEx.map((l) => {
    const nome = nomeMetrica[l.acao] || String(l.rotulo || l.acao).toLowerCase();
    return `${l.quantidade} ${nome}`;
  }).join(', ') || 'sem métrica'}`;
  const item = { id: `cx-d${ep.dia}`, dia: ep.dia || 0, tipo: 'caixinha', descricao, valor: valorCaixinha, fonte: `${relKit(pasta)}/votos/resultado.json` };
  const i = L.findIndex((x) => x.dia === ep.dia && x.tipo === 'caixinha');
  if (i >= 0) L[i] = { ...L[i], ...item }; else L.push(item);
  L.sort((p, q) => p.dia - q.dia);
  livro.lancamentos = L;
  livro.atualizado = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(livroArq, JSON.stringify(livro, null, 2) + '\n', 'utf8');
  console.log(`Livro-caixa: Dia ${ep.dia}, caixinha +${dinheiro(valorCaixinha)}.`);
}
const agora = new Date();
const quando = agora.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }) + ' (Brasília)';

const res = {
  episodio: relKit(pasta), contadoEm: agora.toISOString(), fonte: fonteComentarios,
  fontes: { comentarios: fonteComentarios, metricas: a.api ? 'API do Instagram' : 'informadas' },
  avisos: avisosApi, metricasApi: detalhesApi,
  voto: { a: { nome: A, votos: votos.a, contas: contas.a.size }, b: { nome: B, votos: votos.b, contas: contas.b.size }, comAsDuas: ambos, vencedor: venc },
  extrato: { anterior, linhas: linhasEx, total, metricas: met },
  proximoEpisodio: L
    ? { dia: (ep.dia || 0) + 1, caixaAnterior: anterior, caixa: abertura((ep.dia || 0) + 1) }
    : { dia: (ep.dia || 0) + 1, caixaAnterior: anterior, caixa: total },
};
fs.writeFileSync(path.join(dir, 'resultado.json'), JSON.stringify(res, null, 2));
const pct = (v) => (totV ? Math.round(100 * v / totV) : 0);
fs.writeFileSync(path.join(dir, 'RESULTADO.md'), `# Resultado do voto: ${serie.nome}, Dia ${ep.dia || '?'}

Contado em ${quando}, fonte dos comentários: ${res.fonte}.

| Opção | Votos | % | Contas diferentes |
|---|---:|---:|---:|
| ${A} | ${votos.a} | ${pct(votos.a)}% | ${contas.a.size || '(não deu para saber)'} |
| ${B} | ${votos.b} | ${pct(votos.b)}% | ${contas.b.size || '(não deu para saber)'} |

Comentários com as duas opções (não contam): ${ambos}.
**Vencedor: ${venc || 'empate (você decide o desempate e conta no episódio)'}**

## Caixinha do Dia ${ep.dia || '?'} (dinheiro fictício)
Entra na abertura do Dia ${(ep.dia || 0) + 1}. Caixa de ontem já com tudo do dia: ${dinheiro(anterior)}.
| Item | Qtd | Vale | Soma |
|---|---:|---:|---:|
| Caixa de ontem | | | ${dinheiro(anterior)} |
${linhasEx.map((l) => `| ${l.acao} | ${l.quantidade} | ${dinheiro(l.valor)} | +${dinheiro(l.subtotal)} |`).join('\n')}
| **Caixa novo** | | | **${dinheiro(total)}** |

Métricas usadas: ${Object.keys(met).length ? Object.entries(met).map(([k, v]) => `${k}=${v}`).join(', ') : 'nenhuma (passe --metricas ou use --api)'}.
Fonte das métricas: ${res.fontes.metricas}${a.metricas || fs.existsSync(path.join(dir, 'metricas.txt')) ? ' + valores informados' : ''}.
${avisosApi.length ? `\nAvisos da leitura automática:\n${avisosApi.map((x) => `- ${x}`).join('\n')}\n` : ''}
Anote de onde e quando leu as métricas no EPISODIO.md.
`, 'utf8');
const vv = (n) => `${n} voto${n === 1 ? '' : 's'}`;
console.log(`${A}: ${vv(votos.a)} (${pct(votos.a)}%) · ${B}: ${vv(votos.b)} (${pct(votos.b)}%) · com as duas: ${ambos}`);
console.log(`Vencedor: ${venc || 'empate'} · Caixa: ${dinheiro(anterior)} -> ${dinheiro(total)}`);
if (avisosApi.length) console.log(`Avisos: ${avisosApi.join(' | ')}`);
console.log(`Pronto: ${relKit(path.join(dir, 'RESULTADO.md'))}`);
