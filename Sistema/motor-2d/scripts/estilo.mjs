// Estilos visuais do aluno: cria, mostra e escolhe. Ficam em "Minha Serie/estilos/<id>.json".
// Uso (da pasta do Método):
//   node Sistema/motor-2d/scripts/estilo.mjs lista                              os estilos que existem
//   node Sistema/motor-2d/scripts/estilo.mjs novo <id> --preset papel           cria a partir de um preset
//        [--base chapado|contorno] [--titulo "papel recortado colorido"] [--hud nenhum|pilulas|paineis]
//        [--cores "amarelo=#f7c548,vermelho=#e2553b"] [--de-referencia <pasta em Referencias>]
//   node Sistema/motor-2d/scripts/estilo.mjs look <id>                          folha do look para aprovar
//   node Sistema/motor-2d/scripts/estilo.mjs usar <id>                          vira o estilo da série (SERIE.md)
// Presets: papel (papel recortado), massinha (stop motion), anime, marca (cores da sua marca),
// ou nenhum (parte do chapado ou do contorno). Depois de criado, o Claude ajusta o JSON à mão.
import fs from 'node:fs';
import path from 'node:path';
import { KIT, MINHA_SERIE, abrirNavegador, abrirPagina, args, erro, lerSerie, relKit, servidor } from './comum.mjs';

const a = args();
const [cmd, id] = a._;
const DIR = path.join(MINHA_SERIE, 'estilos');
const PRESETS = { papel: 'chapado', massinha: 'chapado', anime: 'contorno', marca: 'chapado' };
const arq = (i) => path.join(DIR, `${i}.json`);

// ---------- cores: da referência para a paleta do motor (pelo tom mais parecido) ----------
const hexRgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const hsl = (h) => {
  const [r, g, b] = hexRgb(h).map((v) => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  let hh = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(hh * 60 + 360) % 360, s, l];
};
const ALVOS = { vermelho: 5, laranja: 30, amarelo: 50, verde: 130, azul: 210, roxo: 270, rosa: 330 };
const coresDaPaleta = (paleta) => {
  const cores = {}, usadas = new Set();
  const escuras = paleta.filter((c) => hsl(c)[2] < 0.22);
  if (escuras.length) { cores.tinta = escuras[0]; cores.noite = escuras[0]; cores.painel = escuras[0]; usadas.add(escuras[0]); }
  const claras = paleta.filter((c) => hsl(c)[2] > 0.82 && hsl(c)[1] < 0.5);
  if (claras.length) cores.creme = claras[0];
  // cada cor viva vai para o tom mais perto; em cada tom fica a mais viva (saturação x brilho)
  const hsv = (c) => { const v = hexRgb(c).map((x) => x / 255), mx = Math.max(...v), mn = Math.min(...v); return [mx ? (mx - mn) / mx : 0, mx]; };
  for (const c of paleta) {
    if (usadas.has(c)) continue;
    const [hh] = hsl(c), [sv, vv] = hsv(c);
    if (sv < 0.4 || vv < 0.35) continue;
    let alvo = null, dist = 23;
    for (const [k, h] of Object.entries(ALVOS)) { const d = Math.min(Math.abs(hh - h), 360 - Math.abs(hh - h)); if (d < dist) { dist = d; alvo = k; } }
    if (alvo && (!cores[alvo] || sv * vv > hsv(cores[alvo])[0] * hsv(cores[alvo])[1])) cores[alvo] = c;
  }
  return cores;
};

const lerEstilo = (i) => { if (!fs.existsSync(arq(i))) erro(`O estilo "${i}" não existe em ${relKit(DIR)}. Crie: node Sistema/motor-2d/scripts/estilo.mjs novo ${i} --preset papel`); return JSON.parse(fs.readFileSync(arq(i), 'utf8')); };

if (cmd === 'lista') {
  const fs2 = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((n) => n.endsWith('.json')) : [];
  console.log('Estilos que vêm com o Método: chapado (Fogão da Jé), contorno (Imagenópolis)');
  console.log(`Presets para estilo novo: ${Object.keys(PRESETS).join(', ')}`);
  console.log(`Seus estilos (${relKit(DIR)}): ${fs2.map((n) => n.replace(/\.json$/, '')).join(', ') || '(nenhum ainda)'}`);
  process.exit(0);
}

if (cmd === 'novo') {
  if (!id || !/^[a-z0-9-]+$/.test(id)) erro('Dê um id só com letras minúsculas, números e hífen. Exemplo: papel-recortado');
  if (['chapado', 'contorno', 'cartoon-chapado', 'contorno-grosso'].includes(id)) erro(`"${id}" é um estilo que já vem no Método. Escolha outro nome.`);
  if (fs.existsSync(arq(id)) && !a.trocar) erro(`Já existe ${relKit(arq(id))}. Para refazer do zero: --trocar`);
  const preset = a.preset ? String(a.preset) : null;
  if (preset && !PRESETS[preset]) erro(`Preset "${preset}" não existe. Use: ${Object.keys(PRESETS).join(', ')}`);
  const e = { id, titulo: a.titulo ? String(a.titulo) : id.replace(/-/g, ' '), descricao: a.descricao ? String(a.descricao) : '' };
  if (preset) e.preset = preset;
  e.base = a.base ? String(a.base) : preset ? PRESETS[preset] : 'chapado';
  if (!['chapado', 'contorno'].includes(e.base)) erro('A base é chapado ou contorno.');
  if (a.hud) e.hud = String(a.hud);
  else if (!preset) e.hud = 'nenhum';
  e.cores = {};
  if (a['de-referencia']) {
    const dj = path.join(KIT, 'Referencias', String(a['de-referencia']), 'dados.json');
    if (!fs.existsSync(dj)) erro(`Não achei ${relKit(dj)}. Rode antes: node Sistema/motor-2d/scripts/referencia.mjs <link ou arquivo> ${a['de-referencia']}`);
    const d = JSON.parse(fs.readFileSync(dj, 'utf8'));
    e.referencia = { pasta: `Referencias/${a['de-referencia']}`, paleta: d.paleta || [] };
    Object.assign(e.cores, coresDaPaleta(d.paleta || []));
    e.descricao = e.descricao || `Feito a partir do formato de Referencias/${a['de-referencia']} (só cores e jeito; nenhum personagem, marca ou arte do outro criador).`;
  }
  if (a.cores) for (const par of String(a.cores).split(',')) { const [k, v] = par.split('=').map((x) => x.trim()); if (k && /^#[0-9a-f]{6}$/i.test(v || '')) e.cores[k] = v; }
  if (!Object.keys(e.cores).length) delete e.cores;
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(arq(id), JSON.stringify(e, null, 2) + '\n', 'utf8');
  console.log(`Pronto: ${relKit(arq(id))} (base ${e.base}${preset ? `, preset ${preset}` : ''})`);
  console.log(`Agora: node Sistema/motor-2d/scripts/estilo.mjs look ${id}`);
  process.exit(0);
}

if (cmd === 'look') {
  lerEstilo(id);
  const { serie, personagens } = lerSerie(MINHA_SERIE);
  const ids = Object.keys(personagens).slice(0, 2);
  const cen = a.cenarios ? String(a.cenarios).split(',') : (serie.cenarios || []).slice(0, 2);
  const paineis = [['amostra', ''], ...(ids.length ? ids : ['modelo']).map((p) => ['personagem', p]), ...(cen.length ? cen : ['liso']).map((c) => ['cenario', c])].slice(0, 4);
  const { srv, base } = await servidor();
  const nav = await abrirNavegador();
  const p = await abrirPagina(nav, base, `serie=${encodeURIComponent(relKit(MINHA_SERIE))}&estilo=${encodeURIComponent(id)}`);
  const png = await p.evaluate((ps) => window.folhaDeContato(ps, ps.length), paineis);
  await nav.close(); srv.close();
  const out = path.join(DIR, `${id}-look.png`);
  fs.writeFileSync(out, Buffer.from(png.split(',')[1], 'base64'));
  console.log(`Pronto: ${relKit(out)} (amostra, ${paineis.length - 1} painel(is))`);
  process.exit(0);
}

if (cmd === 'usar') {
  if (!['chapado', 'contorno'].includes(id)) lerEstilo(id);
  const md = path.join(MINHA_SERIE, 'SERIE.md');
  const texto = fs.readFileSync(md, 'utf8');
  const m = /```json\s*([\s\S]*?)```/.exec(texto);
  if (!m) erro('O SERIE.md está sem o bloco ```json.');
  const novo = /"estilo"\s*:\s*"[^"]*"/.test(m[1]) ? m[1].replace(/"estilo"\s*:\s*"[^"]*"/, `"estilo": "${id}"`) : m[1].replace('{', `{\n  "estilo": "${id}",`);
  JSON.parse(novo);
  fs.writeFileSync(md, texto.replace(m[1], novo), 'utf8');
  console.log(`Pronto: a série agora usa o estilo "${id}" (SERIE.md).`);
  process.exit(0);
}

erro('Uso: estilo.mjs lista | novo <id> --preset papel | look <id> | usar <id>');
