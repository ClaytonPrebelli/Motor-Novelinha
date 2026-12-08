// Voz do episódio: uma fala por arquivo, depois junta tudo em audio/voz.mp3 e marca o tempo
// de cada palavra (audio/palavras.json) para a legenda e para a boca dos personagens.
//
// Uso (da pasta do Método):
//   node Sistema/motor-2d/scripts/voz.mjs <episodio>                       voz grátis (Kokoro, no seu PC)
//   node Sistema/motor-2d/scripts/voz.mjs <episodio> --motor elevenlabs    ElevenLabs (chave no arquivo .env)
//   node Sistema/motor-2d/scripts/voz.mjs <episodio> --forcar              refaz todas as falas
//   node Sistema/motor-2d/scripts/voz.mjs <episodio> --refazer l03,l07     refaz só essas falas
//   node Sistema/motor-2d/scripts/voz.mjs <episodio> --so-tempos           você gravou audio/voz.mp3: só marca os tempos
//   node Sistema/motor-2d/scripts/voz.mjs amostras ["frase"]               amostras das vozes grátis em Minha Serie/amostras-de-voz
//
// Quem fala o quê: roteiro.txt ("quem: texto"). A voz de cada um: SERIE.md ("narrador") e personagens/<id>.json ("voz").
//   voz: { "gratis": "pf_dora", "tom": 1.0, "velocidade": 1.1, "elevenlabs": "<id da voz>" }
//   tom muda a altura (1.3 = criança, 0.9 = mais grave); as vozes grátis em português são pm_alex, pm_santa e pf_dora.
// Ajuste por fala no episodio.json: "falas": { "l01": { "velocidade": 1.2 } }, "pausas": { "l07": 0.15 }
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { KIT, MINHA_SERIE, SR, VOZ, VOZ_PY, args, decodificar, erro, ffmpeg, lerJson, lerRoteiro, lerSerie, palavrasDe, pastaEpisodio, pastaSerie, relKit, salvarWav, seg, silabas, tmp } from './comum.mjs';

const a = args();
const VOZES_GRATIS = ['pm_alex', 'pm_santa', 'pf_dora'];
const envPy = { ...process.env, HF_HOME: path.join(VOZ, 'modelos'), HF_HUB_DISABLE_TELEMETRY: '1', HF_HUB_DISABLE_SYMLINKS_WARNING: '1', PYTHONWARNINGS: 'ignore', PYTHONIOENCODING: 'utf-8' };

const vozGratisPronta = () => fs.existsSync(VOZ_PY);
const whisperPronto = () => fs.existsSync(VOZ_PY) && spawnSync(VOZ_PY, ['-I', '-c', 'import faster_whisper'], { env: envPy }).status === 0;

// ---------- voz grátis (Kokoro) ----------
function kokoroLote(itens) {
  if (!vozGratisPronta()) erro('A voz grátis ainda não está instalada. Peça ao Claude: prepare o meu computador.');
  const d = tmp('kokoro-'); const lote = path.join(d, 'lote.json');
  fs.writeFileSync(lote, JSON.stringify(itens), 'utf8');
  console.log(`Gerando ${itens.length} fala(s) com a voz grátis (no processador; a primeira vez demora mais)...`);
  const r = spawnSync(VOZ_PY, ['-I', path.join(VOZ, 'kokoro-desenho.py'), '--lote', lote], { env: envPy, encoding: 'utf8', maxBuffer: 1 << 26 });
  fs.rmSync(d, { recursive: true, force: true });
  if (r.status !== 0) { console.error(String(r.stderr).slice(-1500)); erro('A voz grátis falhou. Peça ao Claude: deu erro na voz.'); }
}

// ---------- ElevenLabs (opcional, pago, chave do aluno no .env) ----------
const lerEnv = () => {
  const arq = path.join(KIT, '.env'); const o = {};
  if (fs.existsSync(arq)) for (const l of fs.readFileSync(arq, 'utf8').split(/\r?\n/)) { const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(l); if (m) o[m[1]] = m[2].replace(/^["']|["']$/g, ''); }
  return { ...o, ...process.env };
};
async function elevenlabs(fala, cfg, destino, serie) {
  const env = lerEnv();
  const chave = env.ELEVENLABS_API_KEY;
  if (!chave) erro('Falta a chave da ElevenLabs. Crie o arquivo .env na pasta do Método com a linha ELEVENLABS_API_KEY=sua_chave (o Claude te ajuda).');
  if (!cfg.elevenlabs) erro(`A voz de "${fala.quem}" não tem o id da ElevenLabs (campo voz.elevenlabs).`);
  const el = serie.elevenlabs || {};
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${cfg.elevenlabs}/with-timestamps`, {
    method: 'POST', headers: { 'xi-api-key': chave, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: fala.texto, model_id: el.modelo || 'eleven_multilingual_v2', output_format: 'mp3_44100_128',
      voice_settings: { stability: cfg.estabilidade ?? 0.4, similarity_boost: 0.85, style: cfg.estilo ?? 0.5, use_speaker_boost: true } }),
  });
  if (!res.ok) erro(`ElevenLabs respondeu ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const j = await res.json();
  fs.writeFileSync(destino, Buffer.from(j.audio_base64, 'base64'));
  return j.alignment;
}

// ---------- análise do áudio ----------
const DB = (x) => 20 * Math.log10(x + 1e-9);
// trechos com voz (janelas de 10 ms acima de -40 dB), separados por silêncios >= minSil
function trechosDeVoz(x, minSil = 0.12, limiar = -40) {
  const hop = SR / 100, n = Math.floor(x.length / hop), on = [];
  for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < hop; j++) { const v = x[i * hop + j]; s += v * v; } on.push(DB(Math.sqrt(s / hop)) > limiar); }
  const tr = []; let ini = -1, sil = 0;
  for (let i = 0; i < n; i++) {
    if (on[i]) { if (ini < 0) ini = i; else if (sil >= minSil * 100) { tr.push([ini / 100, (i - sil) / 100]); ini = i; } sil = 0; }
    else if (ini >= 0) sil++;
  }
  if (ini >= 0) tr.push([ini / 100, (n - sil) / 100]);
  return tr;
}
// distribui palavras num intervalo pelo número de sílabas (pontuação ganha um respiro)
function distribuir(palavras, ini, fim) {
  const pesos = palavras.map((w) => silabas(w) + 0.35 + (/[,.;:!?]$/.test(w) ? 0.6 : 0));
  const tot = pesos.reduce((s, p) => s + p, 0); let t = ini; const out = [];
  palavras.forEach((w, i) => { const d = (fim - ini) * pesos[i] / tot; const pausa = /[,.;:!?]$/.test(w) ? d * 0.35 : 0; out.push([w, t, t + d - pausa]); t += d; });
  return out;
}
// estimativa dentro de uma fala: se o número de pedaços de voz bate com as vírgulas/pontos, casa um com o outro
function estimarFala(texto, x) {
  const ws = palavrasDe(texto), tr = trechosDeVoz(x);
  if (!tr.length) return distribuir(ws, 0, x.length / SR);
  const grupos = []; let atual = [];
  ws.forEach((w, i) => { atual.push(w); if (/[,.;:!?]$/.test(w) && i < ws.length - 1) { grupos.push(atual); atual = []; } });
  if (atual.length) grupos.push(atual);
  if (grupos.length === tr.length) return grupos.flatMap((g, k) => distribuir(g, tr[k][0], tr[k][1]));
  return distribuir(ws, tr[0][0], tr[tr.length - 1][1]);
}
const normal = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
// pareia roteiro e o que o Whisper ouviu pela maior sequência em comum
function alinhar(roteiro, ouvidas) {
  const A = roteiro.map(normal), B = ouvidas.map((p) => normal(p[0]));
  const n = A.length, m = B.length, dp = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const pares = new Array(n).fill(null); let i = 0, j = 0;
  while (i < n && j < m) { if (A[i] === B[j]) { pares[i] = j; i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++; }
  return pares;
}
function whisper(wav, dica) {
  const d = tmp('whisper-'); const out = path.join(d, 'ouvidas.json');
  console.log('Marcando o tempo de cada palavra com o Whisper (1 a 3 minutos)...');
  // sem "dica" de texto: com o roteiro como dica o Whisper às vezes repete trechos (testado no EP03)
  void dica;
  const r = spawnSync(VOZ_PY, ['-I', path.join(VOZ, 'tempos.py'), '--audio', wav, '--saida', out], { env: envPy, encoding: 'utf8', maxBuffer: 1 << 26 });
  if (r.status !== 0) { console.log('Aviso: o Whisper falhou; usando tempos estimados.\n' + String(r.stderr).slice(-400)); return null; }
  const j = JSON.parse(fs.readFileSync(out, 'utf8')); fs.rmSync(d, { recursive: true, force: true });
  return j.palavras;
}
// troca os tempos estimados pelos do Whisper onde a palavra bateu (e ficou dentro da fala certa)
function refinarComWhisper(palavras, falas, ouvidas) {
  const pares = alinhar(palavras.map((p) => p[0]), ouvidas);
  let ok = 0;
  palavras.forEach((p, i) => {
    const j = pares[i]; if (j === null) return;
    const f = falas.find((l) => l.id === p[3]); const [, ini, fim] = ouvidas[j];
    if (f && ini >= f.t0 - 0.15 && fim <= f.t1 + 0.15) { p[1] = +ini.toFixed(2); p[2] = +fim.toFixed(2); ok++; }
  });
  for (let i = 1; i < palavras.length; i++) if (palavras[i][1] < palavras[i - 1][1]) palavras[i][1] = palavras[i - 1][1];
  return ok;
}

// ---------- amostras das vozes grátis ----------
if (a._[0] === 'amostras') {
  const frase = a._[1] || 'Oi! Esse é o primeiro dia da minha série. Comenta A ou B!';
  const dir = path.join(MINHA_SERIE, 'amostras-de-voz'); fs.mkdirSync(dir, { recursive: true });
  const itens = []; const d = tmp('amostra-');
  for (const v of VOZES_GRATIS) itens.push({ texto: frase, voz: v, velocidade: 1.1, saida: path.join(d, `${v}.wav`) });
  kokoroLote(itens);
  for (const it of itens) for (const [nome, tom] of [['', 1], ['-grave', 0.88], ['-aguda', 1.25]]) {
    const dest = path.join(dir, `${path.basename(it.saida, '.wav')}${nome}.mp3`);
    ffmpeg(['-v', 'error', '-i', it.saida, '-af', `aresample=48000,asetrate=${Math.round(48000 * tom)},aresample=48000,atempo=${(1 / tom).toFixed(4)},loudnorm=I=-16:TP=-1.5`, '-ar', '48000', '-ac', '1', '-b:a', '128k', dest]);
  }
  fs.rmSync(d, { recursive: true, force: true });
  console.log(`Amostras em ${relKit(dir)}: ${fs.readdirSync(dir).join(', ')}`);
  process.exit(0);
}

// ---------- episódio ----------
const pasta = pastaEpisodio(a._[0]);
const { serie, personagens } = lerSerie(pastaSerie(pasta));
const ep = lerJson(path.join(pasta, 'episodio.json'), {});
const roteiro = lerRoteiro(pasta);
const dirA = path.join(pasta, 'audio'), dirF = path.join(dirA, 'falas');
fs.mkdirSync(dirF, { recursive: true });
const motor = a.motor || ep.vozMotor || serie.vozMotor || 'gratis';
if (!['gratis', 'elevenlabs'].includes(motor)) erro('Motor de voz deve ser "gratis" ou "elevenlabs".');

const cfgDe = (f) => {
  const base = f.quem === 'narrador' ? serie.narrador : personagens[f.quem] && personagens[f.quem].voz;
  if (!base) erro(`A fala ${f.id} é de "${f.quem}", mas esse personagem não existe ou não tem voz. Personagens: narrador, ${Object.keys(personagens).join(', ')}`);
  // tom e velocidade do personagem são da voz grátis; na ElevenLabs a voz sai natural
  // (ajuste opcional: voz.elevenlabsTom e voz.elevenlabsVelocidade, ou por fala no episodio.json)
  const propria = motor === 'gratis' ? {} : { tom: base.elevenlabsTom ?? 1, velocidade: base.elevenlabsVelocidade ?? 1 };
  const c = { gratis: 'pm_alex', tom: 1, velocidade: motor === 'gratis' ? 1.1 : 1.0, ...base, ...propria, ...((ep.falas || {})[f.id] || {}) };
  if (motor === 'gratis' && !VOZES_GRATIS.includes(c.gratis)) erro(`Voz grátis "${c.gratis}" não existe. Use: ${VOZES_GRATIS.join(', ')}`);
  return c;
};

const LEAD = 0.04, TAIL = 0.35;
let palavras = [], falas = [], metodoTempos = motor === 'elevenlabs' ? 'ElevenLabs (alinhamento exato)' : 'estimativa';

if (a['so-tempos']) {
  // o aluno trouxe a própria gravação (audio/voz.mp3 ou .wav): só marca os tempos
  const arq = ['voz.mp3', 'voz.wav', 'voz.m4a'].map((n) => path.join(dirA, n)).find((p) => fs.existsSync(p));
  if (!arq) erro(`Coloque a sua gravação em ${relKit(dirA)} com o nome voz.mp3`);
  const x = decodificar(arq); const dur = x.length / SR;
  const tr = trechosDeVoz(x, 0.25);
  const todas = roteiro.flatMap((f) => palavrasDe(f.texto).map((w) => [w, f.id]));
  const est = distribuir(todas.map((p) => p[0]), tr.length ? tr[0][0] : 0, tr.length ? tr[tr.length - 1][1] : dur);
  palavras = est.map((p, i) => [p[0], +p[1].toFixed(2), +p[2].toFixed(2), todas[i][1]]);
  const fazFalas = () => roteiro.map((f) => { const ws = palavras.filter((p) => p[3] === f.id); return { ...f, t0: ws[0][1], t1: ws[ws.length - 1][2] }; });
  falas = fazFalas();
  if (whisperPronto()) {
    const d = tmp('w-'); const wav = path.join(d, 'v.wav'); salvarWav(wav, x);
    const ouv = whisper(wav, roteiro.map((f) => f.texto).join(' ')); fs.rmSync(d, { recursive: true, force: true });
    if (ouv) {
      const pares = alinhar(palavras.map((p) => p[0]), ouv); let ok = 0;
      palavras.forEach((p, i) => { const j = pares[i]; if (j !== null) { p[1] = ouv[j][1]; p[2] = ouv[j][2]; ok++; } });
      // palavras que o Whisper escreveu diferente (números, gírias): tempo entre as vizinhas que bateram
      for (let i = 0; i < palavras.length; i++) {
        if (pares[i] !== null) continue;
        let k = i; while (k < palavras.length && pares[k] === null) k++;
        const ini = i > 0 ? palavras[i - 1][2] : (tr.length ? tr[0][0] : 0), fim = k < palavras.length ? palavras[k][1] : (tr.length ? tr[tr.length - 1][1] : dur);
        distribuir(palavras.slice(i, k).map((p) => p[0]), ini, Math.max(ini + 0.1 * (k - i), fim)).forEach(([, s0, e0], x) => { palavras[i + x][1] = +s0.toFixed(2); palavras[i + x][2] = +e0.toFixed(2); });
        i = k;
      }
      falas = fazFalas(); metodoTempos = `Whisper (${ok} de ${palavras.length} palavras ouvidas; o resto entre as vizinhas)`;
    }
  } else metodoTempos = 'estimativa (sem Whisper; confira a legenda na prévia)';
  fs.writeFileSync(path.join(dirA, 'falas.json'), JSON.stringify({ duracao: +(dur + 0.1).toFixed(2), origem: `gravação do aluno; tempos: ${metodoTempos}`, falas }, null, 1));
  fs.writeFileSync(path.join(dirA, 'palavras.json'), JSON.stringify(palavras));
  console.log(`Pronto. ${roteiro.length} falas, ${palavras.length} palavras, ${seg(dur)}. Tempos: ${metodoTempos}.`);
  process.exit(0);
}

// 1. gera o que falta (cada fala vira um arquivo; muda o texto ou a voz, refaz só aquela)
const refazer = new Set(String(a.refazer || '').split(',').filter(Boolean));
const pendentes = [];
for (const f of roteiro) {
  const c = cfgDe(f);
  const ext = motor === 'gratis' ? 'wav' : 'mp3';
  const arq = path.join(dirF, `${f.id}.${ext}`), meta = path.join(dirF, `${f.id}.json`);
  const assinatura = { texto: f.texto, motor, voz: motor === 'gratis' ? c.gratis : c.elevenlabs, velocidade: motor === 'gratis' ? c.velocidade : undefined };
  const velho = lerJson(meta, null);
  const igual = velho && fs.existsSync(arq) && JSON.stringify(velho.assinatura) === JSON.stringify(assinatura);
  if (!igual || a.forcar || refazer.has(f.id)) pendentes.push({ f, c, arq, meta, assinatura });
}
if (motor === 'gratis' && pendentes.length) {
  kokoroLote(pendentes.map((p) => ({ texto: p.f.texto, voz: p.c.gratis, velocidade: p.c.velocidade, saida: p.arq })));
  for (const p of pendentes) fs.writeFileSync(p.meta, JSON.stringify({ assinatura: p.assinatura }));
}
if (motor === 'elevenlabs') {
  let chars = 0;
  for (const p of pendentes) {
    const al = await elevenlabs(p.f, p.c, p.arq, serie);
    fs.writeFileSync(p.meta, JSON.stringify({ assinatura: p.assinatura, alinhamento: al }));
    chars += p.f.texto.length; console.log(`  ${p.f.id} (${p.f.quem}) ok`);
  }
  if (pendentes.length) console.log(`Caracteres enviados à ElevenLabs: ${chars}`);
}
if (!pendentes.length) console.log('Todas as falas já existiam (use --forcar para refazer).');

// 2. junta as falas: corta silêncio das pontas, ajusta tom e velocidade, põe uma pausa curta entre elas
const partes = [new Float32Array(Math.round(LEAD * SR))];
let t = LEAD;
roteiro.forEach((f, idx) => {
  const c = cfgDe(f), ext = motor === 'gratis' ? 'wav' : 'mp3';
  const arq = path.join(dirF, `${f.id}.${ext}`), meta = lerJson(path.join(dirF, `${f.id}.json`), {});
  if (!fs.existsSync(arq)) erro(`Falta a fala ${f.id}. Rode a voz de novo.`);
  let ini, fim, al = meta.alinhamento;
  if (al) { ini = Math.max(0, al.character_start_times_seconds[0] - 0.015); fim = al.character_end_times_seconds.at(-1) + 0.03; }
  else { const bruto = decodificar(arq); const tr = trechosDeVoz(bruto); ini = tr.length ? Math.max(0, tr[0][0] - 0.015) : 0; fim = tr.length ? tr[tr.length - 1][1] + 0.03 : bruto.length / SR; }
  const tom = c.tom || 1, k = motor === 'gratis' ? 1 : (c.velocidade || 1);
  let filtro = `atrim=${ini.toFixed(3)}:${fim.toFixed(3)},asetpts=PTS-STARTPTS,aresample=${SR}`;
  if (tom !== 1) filtro += `,asetrate=${Math.round(SR * tom)},aresample=${SR}`;
  if (Math.abs(k / tom - 1) > 0.001) filtro += `,atempo=${(k / tom).toFixed(4)}`;
  const x = decodificar(arq, filtro);
  if (idx > 0) { const g = (ep.pausas || {})[f.id] ?? serie.pausaEntreFalas ?? 0.08; partes.push(new Float32Array(Math.round(g * SR))); t += g; }
  let ws;
  if (al) { // palavras pelo alinhamento de caracteres da ElevenLabs
    ws = []; let w = '', ws0 = 0;
    al.characters.forEach((ch, i) => {
      if (/\s/.test(ch)) { if (w) ws.push([w, (ws0 - ini) / k, (al.character_end_times_seconds[i - 1] - ini) / k]); w = ''; }
      else { if (!w) ws0 = al.character_start_times_seconds[i]; w += ch; }
    });
    if (w) ws.push([w, (ws0 - ini) / k, (al.character_end_times_seconds.at(-1) - ini) / k]);
    ws = ws.filter((p) => /[\p{L}\p{N}]/u.test(p[0]));
  } else ws = estimarFala(f.texto, x);
  for (const [w, s, e] of ws) palavras.push([w, +(t + s).toFixed(2), +(t + e).toFixed(2), f.id]);
  const dur = x.length / SR;
  falas.push({ ...f, t0: +t.toFixed(2), t1: +(t + dur).toFixed(2) });
  partes.push(x); t += dur;
});
partes.push(new Float32Array(Math.round(TAIL * SR))); t += TAIL;
const total = partes.reduce((s, p) => s + p.length, 0), audio = new Float32Array(total);
let o = 0, pico = 0; for (const p of partes) { audio.set(p, o); o += p.length; }
for (const v of audio) pico = Math.max(pico, Math.abs(v));
if (pico > 0) for (let i = 0; i < audio.length; i++) audio[i] *= 0.89 / pico;
const d = tmp('voz-'); const wav = path.join(d, 'voz.wav');
salvarWav(wav, audio);

// 3. tempos pelo Whisper (voz grátis), quando estiver instalado
if (motor === 'gratis' && !a['sem-whisper']) {
  if (whisperPronto()) {
    const ouv = whisper(wav, roteiro.map((f) => f.texto).join(' '));
    if (ouv) metodoTempos = `Whisper (${refinarComWhisper(palavras, falas, ouv)} de ${palavras.length} palavras ouvidas; o resto estimado)`;
  } else metodoTempos = 'estimativa pelo ritmo da fala (sem Whisper)';
}
ffmpeg(['-v', 'error', '-i', wav, '-ar', String(SR), '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '160k', path.join(dirA, 'voz.mp3')]);
fs.rmSync(d, { recursive: true, force: true });
fs.writeFileSync(path.join(dirA, 'falas.json'), JSON.stringify({ duracao: +t.toFixed(2), origem: `voz ${motor}; tempos: ${metodoTempos}`, falas }, null, 1));
fs.writeFileSync(path.join(dirA, 'palavras.json'), JSON.stringify(palavras));

const nPal = palavras.length;
console.log(`\nPronto: ${relKit(path.join(dirA, 'voz.mp3'))}`);
console.log(`${roteiro.length} falas · ${nPal} palavras · ${seg(t)} · ${Math.round(nPal / t * 60)} palavras por minuto`);
console.log(`Tempos das palavras: ${metodoTempos}`);
if (t > 60) console.log('ATENÇÃO: passou de 60 s. Episódio de série segura melhor entre 35 e 55 s.');
