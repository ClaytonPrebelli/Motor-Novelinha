// Funções comuns dos scripts do motor: pastas, ffmpeg, navegador, servidor local,
// leitura da série (SERIE.md + personagens) e do episódio (roteiro, voz, tempos).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const MOTOR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SISTEMA = path.resolve(MOTOR, '..');
export const KIT = path.resolve(SISTEMA, '..');
export const EPISODIOS = path.join(KIT, 'Meus Videos');
export const EXEMPLOS = path.join(KIT, 'Exemplos');
export const MINHA_SERIE = path.join(KIT, 'Minha Serie');
export const NAVEGADOR = path.join(SISTEMA, 'navegador');
export const VOZ = path.join(SISTEMA, 'voz');
export const VOZ_PY = path.join(VOZ, '.venv', 'Scripts', 'python.exe');

// Navegador do motor fica dentro do kit (apagar a pasta do Método remove tudo)
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = NAVEGADOR;
const nodeKit = path.join(SISTEMA, 'node');
if (fs.existsSync(path.join(nodeKit, 'node.exe'))) process.env.PATH = `${nodeKit}${path.delimiter}${process.env.PATH}`;

export const erro = (msg) => { console.error(`\nERRO: ${msg}`); process.exit(1); };

export const args = (argv = process.argv.slice(2)) => {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) { const k = a.slice(2); const v = argv[i + 1]; if (v !== undefined && !v.startsWith('--')) { o[k] = v; i++; } else o[k] = true; }
    else o._.push(a);
  }
  return o;
};

// ---------- ffmpeg ----------
let _ffmpeg;
export const ffmpegPath = () => {
  if (_ffmpeg) return _ffmpeg;
  const cands = [process.env.FFMPEG_PATH];
  try { const st = path.join(MOTOR, 'node_modules', 'ffmpeg-static', process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg'); cands.push(st); } catch { /* */ }
  for (const c of cands) if (c && fs.existsSync(c)) return (_ffmpeg = c);
  const r = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' });
  if (r.status === 0) return (_ffmpeg = 'ffmpeg');
  erro('Não achei o ffmpeg. Peça ao Claude: prepare o meu computador.');
};
export const ffmpeg = (argsF, opts = {}) => {
  const r = spawnSync(ffmpegPath(), ['-hide_banner', '-y', ...argsF], { encoding: opts.binario ? 'buffer' : 'utf8', maxBuffer: 1 << 30, ...opts });
  if (r.status !== 0 && !opts.tolerante) {
    const err = Buffer.isBuffer(r.stderr) ? r.stderr.toString() : r.stderr;
    erro(`ffmpeg falhou:\n${String(err).slice(-1500)}`);
  }
  return r;
};
// duração de um arquivo de áudio/vídeo em segundos
export const duracao = (arquivo) => {
  const r = spawnSync(ffmpegPath(), ['-hide_banner', '-i', arquivo], { encoding: 'utf8' });
  const m = /Duration: (\d+):(\d+):([\d.]+)/.exec(r.stderr || '');
  return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : 0;
};
// volume integrado (LUFS) e pico real (dBTP), medidos com o filtro ebur128
export const medirVolume = (arquivo) => {
  const r = spawnSync(ffmpegPath(), ['-hide_banner', '-nostats', '-i', arquivo, '-map', '0:a:0', '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 28 });
  const s = r.stderr || '';
  const resumo = s.slice(s.lastIndexOf('Summary:'));
  const I = /I:\s+(-?[\d.]+) LUFS/.exec(resumo), P = /Peak:\s+(-?[\d.]+|-inf) dBFS/.exec(resumo), L = /LRA:\s+(-?[\d.]+) LU/.exec(resumo);
  return { lufs: I ? +I[1] : null, picoReal: P ? (P[1] === '-inf' ? -Infinity : +P[1]) : null, lra: L ? +L[1] : null };
};
// áudio decodificado em Float32 mono 48 kHz (com filtro opcional)
export const SR = 48000;
export const decodificar = (arquivo, filtro = 'anull') => {
  const r = ffmpeg(['-v', 'error', '-i', arquivo, '-af', filtro, '-ar', String(SR), '-ac', '1', '-f', 'f32le', '-'], { binario: true });
  const b = r.stdout; return new Float32Array(b.buffer, b.byteOffset, b.length / 4).slice();
};
export const salvarWav = (arquivo, amostras, sr = SR, canais = 1) => {
  const n = amostras.length, dados = Buffer.alloc(44 + n * 2);
  dados.write('RIFF', 0); dados.writeUInt32LE(36 + n * 2, 4); dados.write('WAVE', 8); dados.write('fmt ', 12);
  dados.writeUInt32LE(16, 16); dados.writeUInt16LE(1, 20); dados.writeUInt16LE(canais, 22); dados.writeUInt32LE(sr, 24);
  dados.writeUInt32LE(sr * canais * 2, 28); dados.writeUInt16LE(canais * 2, 32); dados.writeUInt16LE(16, 34); dados.write('data', 36); dados.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) dados.writeInt16LE(Math.round(Math.max(-1, Math.min(1, amostras[i])) * 32767), 44 + i * 2);
  fs.mkdirSync(path.dirname(arquivo), { recursive: true }); fs.writeFileSync(arquivo, dados);
};

// ---------- episódio e série ----------
// "ep01-x" → Meus Videos/ep01-x ; "exemplos/ep03..." → Exemplos/ep03... ; caminho completo também vale
export const pastaEpisodio = (nome) => {
  if (!nome) erro('Diga o nome do episódio. Exemplo: node Sistema/motor-2d/scripts/render.mjs ep01-dia1');
  const cands = [];
  const ex = /^exemplos?[/\\](.+)$/i.exec(nome), epi = /^episodios?[/\\](.+)$/i.exec(nome);
  if (ex) cands.push(path.join(EXEMPLOS, ex[1]));
  else if (epi) cands.push(path.join(EPISODIOS, epi[1]));
  else cands.push(path.join(EPISODIOS, nome), path.join(EXEMPLOS, nome), path.resolve(nome));
  for (const c of cands) if (fs.existsSync(path.join(c, 'roteiro.txt')) || fs.existsSync(path.join(c, 'cenas.js'))) return c;
  const lista = (d) => (fs.existsSync(d) ? fs.readdirSync(d).filter((n) => fs.existsSync(path.join(d, n, 'roteiro.txt'))) : []);
  erro(`Não achei o episódio "${nome}". Seus episódios: ${lista(EPISODIOS).join(', ') || '(nenhum)'}. Exemplos: ${lista(EXEMPLOS).map((n) => 'exemplos/' + n).join(', ')}`);
};
export const relKit = (p) => path.relative(KIT, p).split(path.sep).join('/');

// A série do episódio: <episodio>/serie/ (exemplos trazem a própria) ou "Minha Serie/"
export const pastaSerie = (pastaEp) => {
  const local = pastaEp && path.join(pastaEp, 'serie');
  return local && fs.existsSync(path.join(local, 'SERIE.md')) ? local : MINHA_SERIE;
};
// lê o bloco ```json da seção "Configuração do motor" do SERIE.md
export const lerSerie = (pasta) => {
  const md = path.join(pasta, 'SERIE.md');
  if (!fs.existsSync(md)) erro(`Falta ${relKit(md)}. Peça ao Claude: quero criar minha série.`);
  const texto = fs.readFileSync(md, 'utf8');
  const m = /```json\s*([\s\S]*?)```/.exec(texto);
  if (!m) erro(`${relKit(md)} está sem o bloco de configuração (\`\`\`json). Peça ao Claude: conserta minha série.`);
  let serie; try { serie = JSON.parse(m[1]); } catch (e) { erro(`O bloco de configuração de ${relKit(md)} tem um erro: ${e.message}`); }
  const personagens = {};
  const dir = path.join(pasta, 'personagens');
  if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.json'))) {
    try { const p = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); personagens[p.id || f.replace(/\.json$/, '')] = { id: f.replace(/\.json$/, ''), ...p }; }
    catch (e) { erro(`O personagem ${f} tem um erro: ${e.message}`); }
  }
  return { serie, personagens, pasta, estilos: lerEstilos(pasta) };
};

// estilos novos: <serie>/estilos/<id>.json (e os de "Minha Serie", que valem para todo vídeo)
export const lerEstilos = (pastaSerie) => {
  const out = {};
  for (const dir of [...new Set([path.join(MINHA_SERIE, 'estilos'), path.join(pastaSerie, 'estilos')])]) {
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.json'))) {
      let e; try { e = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (err) { erro(`O estilo ${f} tem um erro: ${err.message}`); }
      e.fontesArquivos = (e.fontesArquivos || []).map((x) => ({ ...x, url: '/' + relKit(path.join(dir, x.arquivo)).split('/').map(encodeURIComponent).join('/') }));
      out[e.id || f.replace(/\.json$/, '')] = e;
    }
  }
  return out;
};
// base de um estilo (chapado ou contorno): decide trilha padrão e molde de cenas
const BASE_PRESET = { papel: 'chapado', massinha: 'chapado', anime: 'contorno', marca: 'chapado' };
export const baseDoEstilo = (nome, estilos = {}) => {
  const n = String(nome || 'chapado').toLowerCase();
  if (/^contorno/.test(n)) return 'contorno';
  const e = estilos[n];
  if (!e) return 'chapado';
  return e.base || BASE_PRESET[e.preset] || 'chapado';
};

// roteiro.txt: uma fala por linha, "quem: texto". Linhas com # são comentário.
export const lerRoteiro = (pastaEp) => {
  const arq = path.join(pastaEp, 'roteiro.txt');
  if (!fs.existsSync(arq)) erro(`Falta o roteiro.txt em ${relKit(pastaEp)}`);
  const falas = [];
  for (const bruta of fs.readFileSync(arq, 'utf8').split(/\r?\n/)) {
    const l = bruta.trim(); if (!l || l.startsWith('#')) continue;
    const m = /^([\p{L}\p{N}_-]+)\s*:\s*(.+)$/u.exec(l);
    const quem = m ? m[1].toLowerCase() : 'narrador', texto = (m ? m[2] : l).trim();
    falas.push({ id: `l${String(falas.length + 1).padStart(2, '0')}`, quem, texto });
  }
  if (!falas.length) erro('O roteiro.txt está vazio.');
  return falas;
};
export const lerJson = (arq, padrao) => (fs.existsSync(arq) ? JSON.parse(fs.readFileSync(arq, 'utf8')) : padrao);

// palavras de um texto, sem pontuação solta
export const palavrasDe = (texto) => texto.split(/\s+/).filter((p) => /[\p{L}\p{N}]/u.test(p));
export const silabas = (w) => Math.max(1, (w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[aeiouy]+/g) || []).length);

// tempos estimados quando ainda não há voz (2,6 palavras por segundo)
export const estimarSemVoz = (falas) => {
  let t = 0.1; const palavras = [];
  const out = falas.map((f) => {
    const ws = palavrasDe(f.texto); const t0 = t;
    for (const w of ws) { const d = 0.12 + silabas(w) * 0.11; palavras.push([w, +t.toFixed(2), +(t + d).toFixed(2), f.id]); t += d + 0.04; }
    const r = { ...f, t0: +t0.toFixed(2), t1: +t.toFixed(2) }; t += 0.25; return r;
  });
  return { falas: out, palavras, duracao: +(t + 0.3).toFixed(2) };
};

// tudo que a animação precisa, num objeto só
export const dadosEpisodio = (pastaEp) => {
  const { serie, personagens, pasta: dirSerie, estilos } = lerSerie(pastaSerie(pastaEp));
  const roteiro = lerRoteiro(pastaEp);
  const episodio = lerJson(path.join(pastaEp, 'episodio.json'), {});
  const fj = lerJson(path.join(pastaEp, 'audio', 'falas.json'), null);
  const pj = lerJson(path.join(pastaEp, 'audio', 'palavras.json'), null);
  let falas, palavras, duracao, estimado = false;
  if (fj && pj) { falas = fj.falas; palavras = pj; duracao = fj.duracao; }
  else { ({ falas, palavras, duracao } = estimarSemVoz(roteiro)); estimado = true; }
  if (episodio.duracao) duracao = episodio.duracao;
  return { serie, personagens, estilos, episodio, falas, palavras, duracao, estimado, roteiro, pastaSerie: relKit(dirSerie), pasta: relKit(pastaEp) };
};

// ---------- servidor local (só nesta máquina) ----------
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css' };
export const servidor = () => new Promise((resolve) => {
  const srv = http.createServer((req, res) => {
    try {
      const u = new URL(req.url, 'http://x');
      if (u.pathname === '/api/episodio') {
        const ep = path.join(KIT, u.searchParams.get('ep') || '');
        res.writeHead(200, { 'content-type': TIPOS['.json'] }); res.end(JSON.stringify(dadosEpisodio(ep))); return;
      }
      if (u.pathname === '/api/serie') {
        const s = lerSerie(path.join(KIT, u.searchParams.get('serie') || 'Minha Serie'));
        res.writeHead(200, { 'content-type': TIPOS['.json'] }); res.end(JSON.stringify({ serie: s.serie, personagens: s.personagens, estilos: s.estilos })); return;
      }
      const arq = path.resolve(KIT, '.' + decodeURIComponent(u.pathname));
      if (!arq.startsWith(KIT) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); res.end('não achei'); return; }
      res.writeHead(200, { 'content-type': TIPOS[path.extname(arq).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
      fs.createReadStream(arq).pipe(res);
    } catch (e) { res.writeHead(500); res.end(String(e.message)); }
  });
  srv.listen(0, '127.0.0.1', () => resolve({ srv, base: `http://127.0.0.1:${srv.address().port}` }));
});

// ---------- navegador (Chromium do Playwright) ----------
export const abrirNavegador = async () => {
  let pw;
  try { pw = await import('playwright'); } catch { erro('O motor ainda não foi instalado. Peça ao Claude: prepare o meu computador.'); }
  try { return await pw.chromium.launch({ args: ['--disable-gpu', '--font-render-hinting=none'] }); }
  catch (e) { erro(`O navegador do motor não abriu (${e.message.split('\n')[0]}). Peça ao Claude: prepare o meu computador.`); }
};
// abre a animação de um episódio e espera ficar pronta
export const abrirPagina = async (nav, base, query) => {
  const p = await nav.newPage({ viewport: { width: 540, height: 960 } });
  const erros = [];
  p.on('pageerror', (e) => erros.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
  await p.goto(`${base}/Sistema/motor-2d/player.html?${query}`);
  try { await p.waitForFunction(() => window.PRONTO || window.ERRO, null, { timeout: 60000 }); }
  catch { erro(`A animação não carregou. ${erros.join(' | ')}`); }
  const e = await p.evaluate(() => window.ERRO);
  if (e) erro(`A animação tem um erro: ${e}${erros.length ? '\n' + erros.join('\n') : ''}`);
  p._erros = erros;
  return p;
};
export const tmp = (prefixo = 'serie-') => fs.mkdtempSync(path.join(os.tmpdir(), prefixo));
export const seg = (s) => `${s.toFixed(1).replace('.', ',')} s`;
