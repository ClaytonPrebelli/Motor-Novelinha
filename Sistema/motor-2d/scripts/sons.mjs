// Pacote de sons grátis do motor, sintetizado aqui mesmo (sem arquivo de terceiros, sem licença a pagar).
// Gera Sistema/motor-2d/sons/*.wav: pop, whoosh, ding, moedas, caixa, carimbo, flash, queda, brilho,
// vitoria, erro, tampa, sacola, tique, notificacao, impacto, a trilha (loop alegre de ~34 s, 112 batidas
// por minuto, a do "chapado") e a trilha-drama (tensa e emotiva, ~46 s, 84 batidas, a do "contorno").
// Sempre igual (semente fixa). Uso: node Sistema/motor-2d/scripts/sons.mjs [--forcar]
import fs from 'node:fs';
import path from 'node:path';
import { MOTOR, args, salvarWav } from './comum.mjs';

const SR = 48000;
const DIR = path.join(MOTOR, 'sons');
const a = args();

let semente = 12345;
const rnd = () => { semente = (semente * 1664525 + 1013904223) >>> 0; return semente / 4294967296; };
const ruido = () => rnd() * 2 - 1;
const buf = (s) => new Float32Array(Math.ceil(s * SR));
const env = (t, at, dec) => (t < at ? t / at : Math.exp(-(t - at) / dec));
const nota = (n) => 440 * Math.pow(2, (n - 69) / 12);

// filtro biquad simples (RBJ)
const biquad = (tipo, f, q = 0.7) => {
  const w = 2 * Math.PI * f / SR, al = Math.sin(w) / (2 * q), c = Math.cos(w);
  let b0, b1, b2, a0, a1, a2;
  if (tipo === 'pb') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; }
  else if (tipo === 'pa') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; }
  else { b0 = al; b1 = 0; b2 = -al; }
  a0 = 1 + al; a1 = -2 * c; a2 = 1 - al;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  return (x) => { const y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; };
};
const normaliza = (b, pico = 0.85) => { let m = 0; for (const v of b) m = Math.max(m, Math.abs(v)); if (m > 0) for (let i = 0; i < b.length; i++) b[i] *= pico / m; return b; };
const soma = (dst, src, inicio = 0, g = 1) => { const o = Math.round(inicio * SR); for (let i = 0; i < src.length && o + i < dst.length; i++) if (o + i >= 0) dst[o + i] += src[i] * g; return dst; };

// sininho com parciais inarmônicas
const sino = (f, dur, dec, parciais = [[1, 1], [2.76, 0.5], [5.4, 0.25], [8.9, 0.12]]) => {
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) { const t = i / SR; let v = 0; for (const [m, g] of parciais) v += Math.sin(2 * Math.PI * f * m * t) * g * Math.exp(-t / (dec / m ** 0.5)); b[i] = v * Math.min(1, t / 0.002); }
  return b;
};

const SONS = {
  pop: () => { const b = buf(0.18); let fase = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; const f = 380 + 900 * Math.min(1, t / 0.05); fase += 2 * Math.PI * f / SR; b[i] = Math.sin(fase) * env(t, 0.003, 0.035); } return b; },
  whoosh: () => { const b = buf(0.6); let lo = 0, bd = 0; for (let i = 0; i < b.length; i++) { const t = i / SR, x = Math.sin(Math.PI * Math.min(1, t / 0.6)); const F = 2 * Math.sin(Math.PI * (250 + 2600 * x) / SR); const hi = ruido() - lo - 0.6 * bd; bd += F * hi; lo += F * bd; b[i] = bd * x ** 1.5; } return b; },
  ding: () => sino(1320, 1.4, 0.5),
  moedas: () => { const b = buf(1.0); for (let k = 0; k < 7; k++) soma(b, sino(2400 + rnd() * 1800, 0.35, 0.08, [[1, 1], [2.3, 0.6], [3.9, 0.3]]), k * 0.11 + rnd() * 0.04, 0.6 + rnd() * 0.4); return b; },
  caixa: () => { const b = buf(1.2); soma(b, SONS.moedas(), 0.12, 0.7); soma(b, sino(1568, 1.1, 0.4), 0, 1); soma(b, sino(2093, 1.0, 0.35), 0.1, 0.8); return b; },
  carimbo: () => { const b = buf(0.4); const pb = biquad('pb', 900); let fase = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; fase += 2 * Math.PI * (110 - 60 * Math.min(1, t / 0.12)) / SR; b[i] = Math.sin(fase) * env(t, 0.002, 0.07) + pb(ruido()) * env(t, 0.001, 0.025) * 0.8; } return b; },
  flash: () => { const b = buf(0.35); const pa = biquad('pa', 1800); for (let i = 0; i < b.length; i++) { const t = i / SR; const c1 = t < 0.012 ? 1 : 0, c2 = t > 0.07 && t < 0.085 ? 0.8 : 0; b[i] = pa(ruido()) * (c1 + c2) + Math.sin(2 * Math.PI * (3000 + 4000 * t) * t) * env(t - 0.09, 0.01, 0.06) * (t > 0.09 ? 0.25 : 0); } return b; },
  queda: () => { const b = buf(1.0); let fase = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; const f = 1300 * Math.pow(0.22, t / 0.9) * (1 + 0.02 * Math.sin(2 * Math.PI * 7 * t)); fase += 2 * Math.PI * f / SR; b[i] = (Math.sin(fase) + 0.2 * Math.sin(2 * fase)) * Math.min(1, t / 0.03) * Math.min(1, (1 - t) / 0.12); } return b; },
  brilho: () => { const b = buf(1.0); [84, 88, 91, 96, 100].forEach((n, k) => soma(b, sino(nota(n), 0.6, 0.18, [[1, 1], [3, 0.2]]), k * 0.06, 0.7)); return b; },
  vitoria: () => { const b = buf(1.4); [72, 76, 79, 84].forEach((n, k) => { const d = k === 3 ? 0.9 : 0.14; const s = buf(d + 0.3); for (let i = 0; i < s.length; i++) { const t = i / SR; const f = nota(n); s[i] = (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(6 * Math.PI * f * t) + 0.15 * Math.sin(10 * Math.PI * f * t)) * Math.min(1, t / 0.01) * (t < d ? 1 : Math.exp(-(t - d) / 0.08)); } soma(b, s, k * 0.13, 0.6); }); return b; },
  erro: () => { const b = buf(0.6); for (let i = 0; i < b.length; i++) { const t = i / SR; const on = (t < 0.22) || (t > 0.3 && t < 0.55); b[i] = on ? Math.sign(Math.sin(2 * Math.PI * 150 * t)) * 0.5 + Math.sin(2 * Math.PI * 150 * t) * 0.5 : 0; } const pb = biquad('pb', 1800); for (let i = 0; i < b.length; i++) b[i] = pb(b[i]); return b; },
  tampa: () => { const b = buf(0.2); const bp = biquad('pf', 2200, 2); let fase = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; fase += 2 * Math.PI * (600 + 500 * Math.min(1, t / 0.03)) / SR; b[i] = bp(ruido()) * env(t, 0.001, 0.02) + Math.sin(fase) * env(t, 0.002, 0.03) * 0.6; } return b; },
  sacola: () => { const b = buf(0.7); const pa = biquad('pa', 2500); for (let i = 0; i < b.length; i++) { const t = i / SR; const rajada = rnd() < 0.02 ? 1 : 0; b[i] = pa(ruido()) * (0.25 + rajada) * Math.sin(Math.PI * t / 0.7); } return b; },
  tique: () => { const b = buf(0.08); const bp = biquad('pf', 3500, 3); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] = bp(ruido()) * env(t, 0.0005, 0.008) * 3; } return b; },
  // celular vibrando duas vezes + toque de mensagem
  notificacao: () => {
    const b = buf(1.1); const pb = biquad('pb', 400);
    for (let i = 0; i < b.length; i++) { const t = i / SR; const on = (t < 0.13) || (t > 0.2 && t < 0.33); b[i] = on ? pb(Math.sign(Math.sin(2 * Math.PI * 170 * t))) * 0.9 * Math.min(1, (t % 0.2) / 0.01) : pb(0); }
    soma(b, sino(nota(88), 0.6, 0.18, [[1, 1], [2, 0.3]]), 0.42, 0.55); soma(b, sino(nota(93), 0.6, 0.22, [[1, 1], [2, 0.3]]), 0.52, 0.55);
    return b;
  },
  // pancada grave de cinema (virada, susto, decisão)
  impacto: () => {
    const b = buf(1.6); const pb = biquad('pb', 300); let fase = 0;
    for (let i = 0; i < b.length; i++) { const t = i / SR; fase += 2 * Math.PI * (40 + 70 * Math.exp(-t / 0.08)) / SR; b[i] = Math.sin(fase) * env(t, 0.004, 0.55) + pb(ruido()) * env(t, 0.002, 0.12) * 0.9 + Math.sin(2 * Math.PI * 55 * t) * env(t, 0.05, 0.7) * 0.35; }
    return b;
  },
};

// ---------- trilha: violão/cavaquinho de mentira (Karplus-Strong), baixo, chocalho e bumbo ----------
function corda(f, dur, brilho = 0.5, dec = 0.996) {
  const b = buf(dur), N = Math.max(2, Math.round(SR / f)), linha = new Float32Array(N);
  for (let i = 0; i < N; i++) linha[i] = ruido() * (1 - brilho) + (rnd() < 0.5 ? -1 : 1) * brilho;
  let p = 0;
  for (let i = 0; i < b.length; i++) { const prox = (p + 1) % N; const v = linha[p]; linha[p] = dec * 0.5 * (linha[p] + linha[prox]); b[i] = v; p = prox; }
  for (let i = 0; i < b.length; i++) b[i] *= Math.min(1, (b.length - i) / (SR * 0.02));
  return b;
}
function trilha() {
  const bpm = 112, bat = 60 / bpm, compassos = 16, dur = compassos * 4 * bat;
  const L = buf(dur), R = buf(dur);
  // C  Am  F  G (graus em MIDI)
  const acordes = [[60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]];
  const baixos = [36, 33, 29, 31];
  const pb = biquad('pb', 2600);
  for (let c = 0; c < compassos; c++) {
    const k = c % 4, ini = c * 4 * bat;
    // baixo: tempo 1 e 3, e uma "subidinha" no 4 e meio
    [[0, baixos[k]], [2, baixos[k] + 7], [3.5, baixos[k] + 12]].forEach(([b, n]) => {
      const s = buf(bat * 1.2), f = nota(n);
      for (let i = 0; i < s.length; i++) { const t = i / SR; s[i] = (Math.sin(2 * Math.PI * f * t) + 0.25 * Math.sin(4 * Math.PI * f * t)) * env(t, 0.005, 0.35); }
      soma(L, s, ini + b * bat, 0.42); soma(R, s, ini + b * bat, 0.42);
    });
    // cavaquinho: batida "chic-chic" nos contratempos (oitava acima)
    [0.5, 1.5, 2, 2.5, 3.5].forEach((b, j) => {
      acordes[k].forEach((n, v) => {
        const s = corda(nota(n + 12), 0.5, 0.35, 0.993);
        soma(L, s, ini + b * bat + v * 0.009, (j === 2 ? 0.1 : 0.13)); soma(R, s, ini + b * bat + v * 0.011, 0.11);
      });
    });
    // violão: arpejo no tempo 1
    acordes[k].forEach((n, v) => { const s = corda(nota(n), 1.6, 0.6, 0.997); soma(L, s, ini + v * 0.05, 0.12); soma(R, s, ini + v * 0.05, 0.16); });
    // melodia de pizzicato a cada 2 compassos (pentatônica)
    if (c % 2 === 1) { const mel = [[0, 76], [0.5, 79], [1, 81], [2, 79], [2.5, 76], [3, 74]]; mel.forEach(([b, n]) => { const s = corda(nota(n), 0.4, 0.8, 0.99); soma(L, s, ini + b * bat, 0.16); soma(R, s, ini + b * bat, 0.12); }); }
    // bumbo no 1 e 3, palminha leve no 2 e 4, chocalho em semicolcheias
    for (let b = 0; b < 4; b++) {
      if (b % 2 === 0) { const s = buf(0.25); let fase = 0; for (let i = 0; i < s.length; i++) { const t = i / SR; fase += 2 * Math.PI * (55 + 70 * Math.exp(-t / 0.03)) / SR; s[i] = Math.sin(fase) * env(t, 0.002, 0.09); } soma(L, s, ini + b * bat, 0.5); soma(R, s, ini + b * bat, 0.5); }
      else { const s = buf(0.15); const bp = biquad('pf', 1500, 0.8); for (let i = 0; i < s.length; i++) { const t = i / SR; s[i] = bp(ruido()) * env(t, 0.001, 0.03); } soma(L, s, ini + b * bat, 0.35); soma(R, s, ini + b * bat, 0.35); }
      for (let q = 0; q < 4; q++) { const s = buf(0.06); const pa = biquad('pa', 6000); for (let i = 0; i < s.length; i++) { const t = i / SR; s[i] = pa(ruido()) * env(t, 0.004, 0.018); } const g = q === 2 ? 0.16 : 0.09; soma(L, s, ini + (b + q / 4) * bat, g); soma(R, s, ini + (b + q / 4) * bat + 0.004, g * 0.8); }
    }
  }
  // cauda do fim volta para o começo (loop sem emenda)
  for (const ch of [L, R]) { for (let i = 0; i < ch.length; i++) ch[i] = Math.tanh(pb(ch[i]) * 1.2); }
  const inter = new Float32Array(L.length * 2);
  normaliza(L, 0.7); normaliza(R, 0.7);
  for (let i = 0; i < L.length; i++) { inter[2 * i] = L[i]; inter[2 * i + 1] = R[i]; }
  return inter;
}

// ---------- trilha-drama: tensa e emotiva (estilo "contorno"): piano, pad, pulso grave e chimbal ----------
function trilhaDrama() {
  const bpm = 84, bat = 60 / bpm, compassos = 16, dur = compassos * 4 * bat;
  const L = buf(dur), R = buf(dur);
  // Am  F  C  E (graus em MIDI)
  const acordes = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [52, 56, 59]];
  const baixos = [33, 29, 36, 28];
  const piano = (f, d) => { const s = buf(d); for (let i = 0; i < s.length; i++) { const t = i / SR; s[i] = (Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(4 * Math.PI * f * t) + 0.12 * Math.sin(6 * Math.PI * f * t)) * env(t, 0.004, 0.55) * Math.min(1, (s.length - i) / (SR * 0.05)); } return s; };
  for (let c = 0; c < compassos; c++) {
    const k = c % 4, ini = c * 4 * bat;
    // pad: acorde longo com entrada lenta e leve desafinação
    acordes[k].forEach((n) => {
      const s = buf(4 * bat + 0.4), f = nota(n);
      for (let i = 0; i < s.length; i++) { const t = i / SR; const a = Math.min(1, t / 0.6) * Math.min(1, (s.length - i) / (SR * 0.4)); s[i] = (Math.sin(2 * Math.PI * f * t) + Math.sin(2 * Math.PI * f * 1.004 * t) + 0.3 * Math.sin(4 * Math.PI * f * t)) * a; }
      soma(L, s, ini, 0.05); soma(R, s, ini + 0.01, 0.05);
    });
    // piano: arpejo em colcheias, uma oitava acima
    for (let q = 0; q < 8; q++) { const n = acordes[k][[0, 1, 2, 1, 2, 0, 1, 2][q]] + 12; const s = piano(nota(n), 0.9); soma(L, s, ini + q * bat / 2, q % 2 ? 0.1 : 0.13); soma(R, s, ini + q * bat / 2 + 0.006, q % 2 ? 0.12 : 0.1); }
    // baixo e pulso grave nos tempos 1 e 3
    [0, 2].forEach((b) => {
      const s = buf(bat * 1.8), f = nota(baixos[k]);
      for (let i = 0; i < s.length; i++) { const t = i / SR; s[i] = Math.sin(2 * Math.PI * f * t) * env(t, 0.01, 0.5); }
      soma(L, s, ini + b * bat, 0.45); soma(R, s, ini + b * bat, 0.45);
      const kk = buf(0.3); let fase = 0; for (let i = 0; i < kk.length; i++) { const t = i / SR; fase += 2 * Math.PI * (48 + 60 * Math.exp(-t / 0.04)) / SR; kk[i] = Math.sin(fase) * env(t, 0.002, 0.12); }
      soma(L, kk, ini + b * bat, 0.55); soma(R, kk, ini + b * bat, 0.55);
    });
    // chimbal suave em colcheias (a partir do 5º compasso, para crescer)
    if (c >= 4) for (let q = 0; q < 8; q++) { const s = buf(0.05); const pa = biquad('pa', 7000); for (let i = 0; i < s.length; i++) { const t = i / SR; s[i] = pa(ruido()) * env(t, 0.002, 0.014); } soma(L, s, ini + q * bat / 2, q % 2 ? 0.07 : 0.1); soma(R, s, ini + q * bat / 2 + 0.003, q % 2 ? 0.08 : 0.07); }
  }
  const pb = biquad('pb', 5000);
  for (const ch of [L, R]) { for (let i = 0; i < ch.length; i++) ch[i] = Math.tanh(pb(ch[i]) * 1.1); }
  normaliza(L, 0.7); normaliza(R, 0.7);
  const inter = new Float32Array(L.length * 2);
  for (let i = 0; i < L.length; i++) { inter[2 * i] = L[i]; inter[2 * i + 1] = R[i]; }
  return inter;
}

fs.mkdirSync(DIR, { recursive: true });
let n = 0;
for (const [nome, f] of Object.entries(SONS)) {
  const arq = path.join(DIR, `${nome}.wav`);
  if (fs.existsSync(arq) && !a.forcar) continue;
  semente = 12345 + nome.length * 97; salvarWav(arq, normaliza(f(), 0.8)); n++;
}
const arqT = path.join(DIR, 'trilha.wav');
if (!fs.existsSync(arqT) || a.forcar) { semente = 777; salvarWav(arqT, trilha(), SR, 2); n++; }
const arqD = path.join(DIR, 'trilha-drama.wav');
if (!fs.existsSync(arqD) || a.forcar) { semente = 999; salvarWav(arqD, trilhaDrama(), SR, 2); n++; }
console.log(`Sons prontos em Sistema/motor-2d/sons (${n} gerados agora, ${Object.keys(SONS).length + 2} no total).`);
