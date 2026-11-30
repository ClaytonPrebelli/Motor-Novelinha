// Motor da Série: personagem paramétrico (serve aos dois estilos).
// Cabeça redonda, olhos grandes, cores chapadas, boca que fala sozinha. O estilo da série (M.ESTILO)
// muda a grossura do contorno, o tamanho do rosto, a sobrancelha, a mão e as bochechas.
// Cada personagem é um JSON (Minha Serie/personagens/<id>.json). Campos em Sistema/motor-2d/MOTOR.md.
//
// Uso numa cena:
//   M.personagem(g, 'je', x, yDoChao, escala, { expressao: 'feliz', boca: 'auto', t })
// expressao: neutro | feliz | triste | bravo | surpreso | preocupado | confiante | esnobe | cansado
// boca: auto (fala quando a voz dele toca) | fala | sorriso | triste | o | neutra | brava | seria
// pose: normal | acenando | comemorando | apontando | celular | pensando
// olhar: -12 a 12 · virado: -1 espelha · andar: fase (anda no lugar)
// rosto: suor, lagrima, olheira (true/false) · variante: 'arrumado' (do JSON) · muda: { ...campos }
(function () {
  const M = window.M;
  const { rr, ell, fs } = M;
  const SOMBRA_CHAO = 'rgba(20,18,40,0.18)';
  const E = () => M.ESTILO;

  // personagem padrão: tudo que o JSON não disser vem daqui
  const PADRAO = {
    nome: 'Personagem', corpo: 'adulto', porte: 1, altura: 1,
    pele: '#8a5a3c', cilios: false, sardas: false, olheira: false,
    cabelo: { estilo: 'curto', cor: '#1d1a24' },
    acessorio: null, oculos: null, brinco: null, barba: null, orelhas: null, relogio: null, costas: null,
    roupa: { tipo: 'camisa', cor: '#4aa3e8', estampa: null, alcas: null, avental: null, emblema: null, colete: null },
    calca: '#2f4f8f', bermuda: false, sapato: { tipo: 'tenis', cor: '#ffffff', solado: '#e8323c' },
  };
  const mistura = (a, b) => {
    const o = { ...a };
    for (const k of Object.keys(b || {})) {
      o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' ? { ...a[k], ...b[k] } : b[k];
    }
    return o;
  };
  M.specPersonagem = (id, o = {}) => {
    const s0 = (M.elenco && M.elenco[id]) || null;
    let s;
    if (!s0 && typeof id === 'object') s = mistura(PADRAO, id);
    else if (!s0) throw new Error(`Personagem "${id}" não existe. Crie Minha Serie/personagens/${id}.json`);
    else s = mistura(PADRAO, s0);
    // variante: outra versão do mesmo personagem (arrumado, de uniforme...), definida no JSON
    if (o.variante) {
      const v = s.variantes && s.variantes[o.variante];
      if (!v) throw new Error(`O personagem "${id}" não tem a variante "${o.variante}" (campo "variantes" do JSON)`);
      s = mistura(s, v);
    }
    if (o.muda) s = mistura(s, o.muda); // troca qualquer campo só nesta cena
    return s;
  };

  // escurece/clareia uma cor hex (para sombras chapadas e brilhos)
  M.tom = (hex, f) => {
    hex = M.cor(hex); if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex;
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
    if (f < 0) { r *= 1 + f; gg *= 1 + f; b *= 1 + f; } else { r += (255 - r) * f; gg += (255 - gg) * f; b += (255 - b) * f; }
    return '#' + [r, gg, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  };

  // ---------- fala: a boca abre no ritmo das sílabas da voz deste personagem ----------
  const silabas = (w) => Math.max(1, (String(w).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[aeiouy]+/g) || []).length);
  M.aberturaBoca = (id, t) => {
    const ps = M.palavras || [];
    for (let i = 0; i < ps.length; i++) {
      const [w, a, b, linha] = ps[i];
      if (t < a - 0.02) break;
      if (t <= b + 0.02) {
        const f = M.falas && M.falas.find((l) => l.id === linha);
        if (!f || f.quem !== id) return 0;
        const n = silabas(w), x = M.clamp((t - a) / Math.max(0.06, b - a));
        return 0.25 + 0.75 * Math.abs(Math.sin(x * n * Math.PI));
      }
    }
    return 0;
  };
  M.estaFalando = (id, t) => (M.falas || []).some((l) => l.quem === id && t >= l.t0 && t <= l.t1);

  // piscar: a cada 2,6 a 4 s, 0,12 s de olho fechado (fixo por personagem)
  const piscando = (id, t) => {
    const r = M.RNG(M.hash(id)); const per = 2.6 + r() * 1.4, fase = r() * per;
    return ((t + fase) % per) < 0.12;
  };

  // gota (suor azul ou lágrima)
  const gota = (g, x, y, h) => {
    g.save(); g.translate(x, y);
    g.beginPath(); g.moveTo(0, -h); g.quadraticCurveTo(h * 0.78, h * 0.33, 0, h); g.quadraticCurveTo(-h * 0.78, h * 0.33, 0, -h);
    fs(g, '#7dd3fc', 4); g.restore();
  };

  // barba grande (cobre o queixo; a boca fica por cima): cheia (desgrenhada) ou rente (feita)
  function barbaGrande(g, s) {
    const cb = M.cor(s.barba.cor || s.cabelo.cor);
    g.beginPath();
    if (s.barba.tipo === 'cheia') {
      g.moveTo(-116, 28); g.quadraticCurveTo(-124, 148, 0, 166); g.quadraticCurveTo(124, 148, 116, 28);
      g.quadraticCurveTo(78, 72, 42, 66); g.quadraticCurveTo(0, 56, -42, 66); g.quadraticCurveTo(-78, 72, -116, 28); g.closePath();
      fs(g, cb, 7);
      g.lineWidth = 5; g.strokeStyle = M.tom(cb, 0.18); g.lineCap = 'round';
      for (let dx = -84; dx <= 84; dx += 28) { g.beginPath(); g.moveTo(dx, 132); g.lineTo(dx + (dx < 0 ? -12 : 12), 156); g.stroke(); }
    } else {
      g.moveTo(-114, 34); g.quadraticCurveTo(-116, 134, 0, 142); g.quadraticCurveTo(116, 134, 114, 34);
      g.quadraticCurveTo(78, 86, 42, 82); g.quadraticCurveTo(0, 74, -42, 82); g.quadraticCurveTo(-78, 86, -114, 34); g.closePath();
      fs(g, cb, 6);
    }
  }

  // ---------- rosto ----------
  function rosto(g, s, o) {
    let ex = o.expressao || s.expressao || 'neutro';
    const cansado = ex === 'cansado'; if (cansado) ex = 'triste';
    const olhar = o.olhar || 0, fecha = o.piscar;
    const olheira = o.olheira !== undefined ? o.olheira : (s.olheira || cansado);
    if (olheira) {
      g.lineWidth = 9; g.strokeStyle = '#6d597a'; g.lineCap = 'round';
      [-44, 44].forEach((x) => { g.beginPath(); g.arc(x, 20, 28, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); });
    }
    const olhoH = ex === 'surpreso' ? 33 : ex === 'confiante' ? 22 : 29;
    [-44, 44].forEach((x) => {
      ell(g, x, 8, 25, fecha ? 3 : olhoH); fs(g, '#fff', 5);
      if (!fecha) {
        ell(g, x + 3 + olhar, 13, 12, ex === 'surpreso' ? 12 : 14); g.fillStyle = M.COR.tinta; g.fill();
        ell(g, x + 7 + olhar, 6, 4, 4); g.fillStyle = '#fff'; g.fill();
        if (ex === 'confiante') { rr(g, x - 27, -24, 54, 18, 4); g.fillStyle = s.pele; g.fill(); g.beginPath(); g.moveTo(x - 25, -6); g.lineTo(x + 25, -6); g.lineWidth = 5; g.strokeStyle = M.COR.tinta; g.stroke(); }
      }
      if (s.cilios && !fecha) { g.beginPath(); g.moveTo(x + (x < 0 ? -22 : 22), -10); g.lineTo(x + (x < 0 ? -34 : 34), -20); g.lineWidth = 5; g.strokeStyle = M.COR.tinta; g.lineCap = 'round'; g.stroke(); }
    });
    // sobrancelhas (mais grossas no estilo contorno)
    g.lineWidth = E().sobrancelha || 9; g.strokeStyle = M.COR.tinta; g.lineCap = 'round';
    [-44, 44].forEach((x) => {
      g.beginPath();
      if (ex === 'triste' || ex === 'preocupado') { g.moveTo(x - 20, x < 0 ? -34 : -50); g.lineTo(x + 20, x < 0 ? -50 : -34); }
      else if (ex === 'bravo') { g.moveTo(x - 22, x < 0 ? -48 : -30); g.lineTo(x + 22, x < 0 ? -30 : -48); }
      else if (ex === 'surpreso') { g.moveTo(x - 22, -52); g.quadraticCurveTo(x, -66, x + 22, -54); }
      else if (ex === 'esnobe') { g.moveTo(x - 22, x < 0 ? -36 : -48); g.quadraticCurveTo(x, -58, x + 22, x < 0 ? -46 : -34); }
      else { g.moveTo(x - 22, -38); g.quadraticCurveTo(x, -50, x + 22, -40); }
      g.stroke();
    });
    // nariz
    g.beginPath(); g.moveTo(-6, 30); g.quadraticCurveTo(-18, 48, 0, 52); g.quadraticCurveTo(12, 52, 10, 44); g.lineWidth = 6; g.strokeStyle = M.COR.tinta; g.stroke();
    if (s.sardas) { g.fillStyle = M.tom(s.pele, -0.3); [[-70, 40], [-56, 50], [-80, 54], [70, 40], [56, 50], [80, 54]].forEach(([x, y]) => { ell(g, x, y, 3.5, 3.5); g.fill(); }); }
    const barbaGrossa = s.barba && (s.barba.tipo === 'cheia' || s.barba.tipo === 'rente');
    if (barbaGrossa) barbaGrande(g, s);
    const linhaBoca = barbaGrossa && s.barba.tipo === 'cheia' ? '#cbd5e1' : M.COR.tinta;
    // boca
    let boca = o.boca;
    if (!boca || boca === 'auto') {
      const ab = o.id ? M.aberturaBoca(o.id, o.t || 0) : 0;
      if (ab > 0) boca = { abre: ab };
      else boca = ex === 'feliz' || ex === 'confiante' ? 'sorriso' : ex === 'triste' || ex === 'preocupado' ? 'triste' : ex === 'surpreso' ? 'o' : ex === 'bravo' ? 'brava' : ex === 'esnobe' ? 'sorriso' : 'neutra';
    }
    if (boca === 'fala') boca = { abre: 0.3 + 0.7 * Math.abs(Math.sin((o.t || 0) * 18)) };
    g.beginPath();
    if (typeof boca === 'object') { ell(g, 0, 76, 18 + 4 * boca.abre, 6 + 16 * boca.abre); fs(g, '#7a2230', 6, linhaBoca); }
    else if (boca === 'sorriso') { g.moveTo(-42, 70); g.quadraticCurveTo(0, 116, 42, 70); g.closePath(); fs(g, '#fff', 6); g.beginPath(); g.moveTo(-22, 96); g.quadraticCurveTo(0, 106, 22, 96); g.strokeStyle = '#e46a6a'; g.lineWidth = 6; g.stroke(); }
    else if (boca === 'triste') { g.arc(0, 100, 24, Math.PI * 1.2, Math.PI * 1.8); g.lineWidth = 7; g.strokeStyle = linhaBoca; g.stroke(); }
    else if (boca === 'o') { ell(g, 0, 80, 14, 18); fs(g, '#7a2230', 6, linhaBoca); }
    else if (boca === 'brava') { g.moveTo(-26, 82); g.quadraticCurveTo(0, 70, 26, 82); g.lineWidth = 7; g.strokeStyle = linhaBoca; g.stroke(); }
    else if (boca === 'seria') { g.moveTo(-28, 84); g.lineTo(28, 80); g.lineWidth = 7.5; g.strokeStyle = linhaBoca; g.lineCap = 'round'; g.stroke(); }
    else { g.arc(0, 66, 24, Math.PI * 0.15, Math.PI * 0.85); g.lineWidth = 7; g.strokeStyle = linhaBoca; g.stroke(); }
    const bochecha = s.bochecha !== undefined ? s.bochecha : E().bochecha;
    if (bochecha) { g.globalAlpha = 0.3; ell(g, -78, 56, 22, 12); g.fillStyle = M.COR.vermelho; g.fill(); ell(g, 78, 56, 22, 12); g.fill(); g.globalAlpha = 1; }
    // barba curta / bigode (por cima da boca)
    if (s.barba && !barbaGrossa) {
      const cb = M.cor(s.barba.cor || s.cabelo.cor);
      if (s.barba.tipo === 'barba') { g.beginPath(); g.moveTo(-118, 30); g.quadraticCurveTo(-110, 150, 0, 150); g.quadraticCurveTo(110, 150, 118, 30); g.quadraticCurveTo(80, 110, 0, 112); g.quadraticCurveTo(-80, 110, -118, 30); fs(g, cb, 6); }
      g.beginPath(); g.moveTo(-50, 62); g.quadraticCurveTo(-26, 40, 0, 54); g.quadraticCurveTo(26, 40, 50, 62); g.quadraticCurveTo(24, 66, 0, 60); g.quadraticCurveTo(-24, 66, -50, 62); fs(g, cb, 5);
    }
    // suor e lágrima (no estilo contorno, "preocupado" já sua sozinho)
    const suor = o.suor !== undefined ? o.suor : (E().suorPreocupado && ex === 'preocupado');
    if (suor) gota(g, 94, -46 + ((o.t || 0) * 30) % 14, 18);
    if (o.lagrima) gota(g, -58, 46, 14);
    // óculos
    if (s.oculos) {
      if (s.oculos.forma === 'escuro') {
        rr(g, -96, -22, 84, 52, 16); fs(g, s.oculos.cor || '#0f172a', 6); rr(g, 12, -22, 84, 52, 16); fs(g, s.oculos.cor || '#0f172a', 6);
        g.beginPath(); g.moveTo(-12, 0); g.lineTo(12, 0); g.lineWidth = 6; g.strokeStyle = M.cor(s.oculos.ponte || M.COR.amarelo); g.stroke();
      } else {
        g.lineWidth = 7; g.strokeStyle = M.cor(s.oculos.cor || M.COR.tinta);
        [-44, 44].forEach((x) => { if (s.oculos.forma === 'redondo') { ell(g, x, 8, 36, 32); } else { rr(g, x - 34, -22, 68, 52, 14); } g.stroke(); });
        g.beginPath(); g.moveTo(-10, 4); g.lineTo(10, 4); g.stroke();
      }
    }
  }

  // ---------- cabelo e chapéu ----------
  function cabeloAtras(g, s, semCostas) {
    const c = M.cor(s.cabelo.cor), e = s.cabelo.estilo;
    if (e === 'coque') { ell(g, 0, -154, 60, 52); fs(g, c); g.beginPath(); g.arc(-10, -160, 30, Math.PI * 1.1, Math.PI * 1.6); g.lineWidth = 5; g.strokeStyle = M.tom(c, 0.25); g.stroke(); }
    if (e === 'coque-lado') { ell(g, 64, -130, 52, 46); fs(g, c); }
    if (e === 'longo') { g.beginPath(); g.moveTo(-132, -20); g.bezierCurveTo(-170, 120, -150, 230, -110, 260); g.lineTo(110, 260); g.bezierCurveTo(150, 230, 170, 120, 132, -20); g.closePath(); fs(g, c); }
    if (e === 'longo-lado' && !semCostas) { rr(g, -134, -90, 268, 344, 92); fs(g, c, 8); }
    if (e === 'rabo') { g.beginPath(); g.moveTo(90, -100); g.bezierCurveTo(230, -120, 230, 60, 180, 150); g.bezierCurveTo(170, 60, 150, 0, 100, -40); g.closePath(); fs(g, c); }
    if (e === 'cacheado') { const r = M.RNG(M.hash(s.nome)); for (let i = 0; i < 16; i++) { const a = Math.PI * (0.95 + i * 0.07); ell(g, Math.cos(a) * 140, -10 + Math.sin(a) * 140, 52 + r() * 12, 52 + r() * 12); fs(g, c, 6); } }
    if (e === 'black') { ell(g, 0, -60, 190, 160); fs(g, c); }
    if (e === 'chiquinhas') { // maria-chiquinhas com laço
      [-1, 1].forEach((d) => { ell(g, d * 134, -18, 52, 86); fs(g, c, 7); });
      [-1, 1].forEach((d) => { ell(g, d * 104, -74, 26, 19); fs(g, s.cabelo.laco || M.COR.rosa, 5); });
    }
  }
  function cabeloFrente(g, s) {
    const c = M.cor(s.cabelo.cor), e = s.cabelo.estilo, brilho = M.tom(c, 0.25);
    if (e === 'coque' || e === 'longo' || e === 'rabo' || e === 'franja') {
      g.beginPath(); g.moveTo(-128, 14); g.bezierCurveTo(-140, -176, 140, -176, 128, 14);
      if (e === 'franja') { g.bezierCurveTo(110, -40, 60, -50, 0, -40); g.bezierCurveTo(-60, -50, -110, -40, -128, 14); }
      else { g.bezierCurveTo(100, -66, 14, -92, -26, -58); g.bezierCurveTo(-58, -36, -100, -28, -128, 14); }
      fs(g, c);
      g.lineWidth = 5; g.strokeStyle = brilho; g.beginPath(); g.moveTo(60, -120); g.quadraticCurveTo(90, -90, 100, -40); g.moveTo(-70, -112); g.quadraticCurveTo(-96, -80, -104, -30); g.stroke();
    } else if (e === 'coque-lado') {
      g.beginPath(); g.moveTo(-128, 10); g.bezierCurveTo(-136, -170, 136, -170, 128, 10); g.bezierCurveTo(96, -70, 0, -100, -128, 10); fs(g, c);
      g.lineWidth = 6; g.strokeStyle = brilho; g.beginPath(); g.moveTo(-80, -106); g.quadraticCurveTo(-20, -126, 40, -106); g.stroke();
    } else if (e === 'longo-lado') {
      g.beginPath(); g.moveTo(-128, 14); g.bezierCurveTo(-142, -172, 142, -172, 128, 14); g.bezierCurveTo(88, -66, 0, -90, -128, 14); fs(g, c, 8);
    } else if (e === 'curto' || e === 'espetado') {
      g.beginPath(); g.moveTo(-126, -6); g.bezierCurveTo(-134, -156, 134, -156, 126, -6); g.bezierCurveTo(96, -60, 40, -84, 0, -60); g.bezierCurveTo(-40, -84, -96, -60, -126, -6); fs(g, c);
      if (e === 'espetado') { [-70, -30, 10, 50].forEach((x) => { g.beginPath(); g.moveTo(x, -118); g.lineTo(x + 14, -170); g.lineTo(x + 34, -124); g.closePath(); fs(g, c, 6); }); }
      else { [-60, -20, 20, 60].forEach((x) => { g.beginPath(); g.moveTo(x, -120); g.lineTo(x + 10, -134); g.lineWidth = 6; g.strokeStyle = c; g.stroke(); }); }
    } else if (e === 'baguncado') { // cabelo largado, com fios arrepiados
      g.beginPath(); g.moveTo(-128, -2); g.bezierCurveTo(-144, -178, 144, -178, 128, -2);
      g.lineTo(94, -56); g.lineTo(54, -36); g.lineTo(12, -74); g.lineTo(-30, -34); g.lineTo(-76, -64); g.lineTo(-128, -2); fs(g, c, 8);
      g.lineWidth = 8; g.strokeStyle = c; g.lineCap = 'round';
      [[-45, -136, -70, -168], [0, -142, 16, -176], [56, -132, 86, -162]].forEach(([x1, y1, x2, y2]) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); });
    } else if (e === 'degrade') { // corte alinhado, com risca
      g.beginPath(); g.moveTo(-124, -12); g.bezierCurveTo(-136, -170, 136, -170, 124, -12);
      g.quadraticCurveTo(70, -78, 0, -68); g.quadraticCurveTo(-70, -78, -124, -12); fs(g, c, 8);
      g.beginPath(); g.moveTo(-64, -110); g.quadraticCurveTo(0, -138, 72, -104); g.lineWidth = 6; g.strokeStyle = M.tom(c, 0.3); g.stroke();
    } else if (e === 'topete') { // penteado de lado (o "rico")
      g.beginPath(); g.moveTo(-122, -16); g.bezierCurveTo(-120, -184, 146, -196, 124, -14); g.quadraticCurveTo(40, -90, -122, -16); fs(g, c, 8);
    } else if (e === 'chiquinhas') {
      g.beginPath(); g.moveTo(-124, 0); g.bezierCurveTo(-132, -162, 132, -162, 124, 0); g.quadraticCurveTo(50, -68, 0, -56); g.quadraticCurveTo(-50, -68, -124, 0); fs(g, c, 8);
    } else if (e === 'cacheado' || e === 'black') {
      g.beginPath(); g.moveTo(-128, 0); g.bezierCurveTo(-136, -160, 136, -160, 128, 0); g.bezierCurveTo(90, -70, -90, -70, -128, 0); fs(g, c, 6);
    } else if (e === 'raspado') {
      g.beginPath(); g.moveTo(-122, -30); g.bezierCurveTo(-124, -140, 124, -140, 122, -30); g.bezierCurveTo(80, -86, -80, -86, -122, -30); g.fillStyle = c; g.globalAlpha = 0.85; g.fill(); g.globalAlpha = 1;
    }
  }
  function acessorio(g, s) {
    const a = s.acessorio; if (!a) return;
    const c = M.cor(a.cor || M.COR.amarelo);
    if (a.tipo === 'faixa') { g.beginPath(); g.moveTo(-114, -70); g.quadraticCurveTo(0, -132, 114, -70); g.lineTo(106, -44); g.quadraticCurveTo(0, -104, -106, -44); g.closePath(); fs(g, c, 6); }
    if (a.tipo === 'bone') { g.beginPath(); g.ellipse(0, -72, 132, 100, 0, Math.PI, 0); g.closePath(); fs(g, c, 7); rr(g, 10, -88, 180, 28, 14); fs(g, M.tom(c, -0.2), 7); ell(g, 0, -168, 14, 10); fs(g, M.tom(c, -0.2), 5); }
    if (a.tipo === 'capacete') { g.beginPath(); g.ellipse(0, -44, 134, 96, 0, Math.PI, 0); g.closePath(); fs(g, c, 8); rr(g, -148, -50, 296, 30, 12); fs(g, M.tom(c, -0.12), 7); }
    if (a.tipo === 'laco') { [-1, 1].forEach((d) => { g.beginPath(); g.moveTo(70, -118); g.lineTo(70 + d * 60, -150); g.lineTo(70 + d * 60, -86); g.closePath(); fs(g, c, 6); }); ell(g, 70, -118, 16, 16); fs(g, M.tom(c, -0.15), 5); }
    if (a.tipo === 'lenco') { g.beginPath(); g.moveTo(-132, -10); g.bezierCurveTo(-140, -170, 140, -170, 132, -10); g.bezierCurveTo(90, -80, -90, -80, -132, -10); fs(g, c, 7); [[-60, -100], [0, -118], [60, -100], [-20, -70], [40, -74]].forEach(([x, y]) => { ell(g, x, y, 9, 9); g.fillStyle = '#fff'; g.fill(); }); }
    if (a.tipo === 'chef') { rr(g, -100, -230, 200, 150, 50); fs(g, '#fff', 7); [-60, 0, 60].forEach((x) => { ell(g, x, -230, 52, 46); fs(g, '#fff', 7); }); rr(g, -112, -110, 224, 50, 14); fs(g, '#fff', 7); }
    if (a.tipo === 'oculos-cabeca') { rr(g, -92, -124, 82, 42, 14); fs(g, a.cor || '#0f172a', 6); rr(g, 10, -124, 82, 42, 14); fs(g, a.cor || '#0f172a', 6); }
  }
  function orelhasBicho(g, s) {
    const tipo = s.orelhas; if (!tipo) return;
    const c = M.cor(s.cabelo.cor || s.pele), dentro = M.tom(s.pele, 0.3);
    [-1, 1].forEach((d) => {
      if (tipo === 'gato') { g.beginPath(); g.moveTo(d * 60, -110); g.lineTo(d * 110, -210); g.lineTo(d * 128, -60); g.closePath(); fs(g, c); g.beginPath(); g.moveTo(d * 80, -110); g.lineTo(d * 108, -175); g.lineTo(d * 116, -90); g.closePath(); g.fillStyle = dentro; g.fill(); }
      if (tipo === 'urso') { ell(g, d * 104, -112, 46, 46); fs(g, c); ell(g, d * 104, -112, 22, 22); g.fillStyle = dentro; g.fill(); }
      if (tipo === 'cachorro') { g.beginPath(); g.ellipse(d * 128, -10, 40, 100, d * 0.25, 0, Math.PI * 2); fs(g, c); }
      if (tipo === 'coelho') { g.beginPath(); g.ellipse(d * 50, -220, 30, 110, d * 0.12, 0, Math.PI * 2); fs(g, c); g.beginPath(); g.ellipse(d * 50, -214, 14, 80, d * 0.12, 0, Math.PI * 2); g.fillStyle = dentro; g.fill(); }
    });
  }

  function cabeca(g, s, o) {
    const pele = M.cor(s.pele), [rx, ry] = E().rosto || [124, 134];
    cabeloAtras(g, s, o.semCostas);
    if (s.orelhas === 'cachorro') orelhasBicho(g, s);
    if (!s.orelhas) {
      ell(g, -122, 10, 26, 34); fs(g, pele); ell(g, 122, 10, 26, 34); fs(g, pele);
      g.beginPath(); g.arc(-122, 12, 12, Math.PI * 0.6, Math.PI * 1.4); g.lineWidth = 5; g.strokeStyle = M.COR.tinta; g.stroke();
      g.beginPath(); g.arc(122, 12, 12, -Math.PI * 0.4, Math.PI * 0.4); g.stroke();
    } else if (s.orelhas !== 'cachorro') orelhasBicho(g, s);
    const face = () => { g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); };
    face(); fs(g, pele); M.sombreia(g, face, 'rgba(60,20,10,0.16)', 34); face(); g.lineWidth = 7 * (E().traco || 1); g.strokeStyle = M.COR.tinta; g.stroke();
    cabeloFrente(g, s);
    acessorio(g, s);
    if (s.brinco) { ell(g, -124, 46, 10, 10); fs(g, s.brinco, 4); ell(g, 124, 46, 10, 10); fs(g, s.brinco, 4); }
    rosto(g, s, o);
  }

  function mao(g, x, y, r, pele) {
    ell(g, x, y, r, r * 0.9); fs(g, pele, 6);
    if (E().polegar) { ell(g, x - r * 0.55, y - r * 0.15, r * 0.38, r * 0.32); fs(g, pele, 5); }
    else { g.beginPath(); g.moveTo(x - r * 0.4, y - r * 0.2); g.lineTo(x - r * 0.4, y + r * 0.4); g.lineWidth = 4; g.strokeStyle = M.COR.tinta; g.stroke(); }
  }
  function celularNaMao(g, pele) {
    rr(g, -30, 145, 60, 108, 12); fs(g, '#1c1b2b', 6); rr(g, -21, 156, 42, 84, 6); fs(g, '#8fd3ff', 3); mao(g, 0, 185, 30, pele);
  }
  // ângulos dos braços (radianos, 0 = para baixo) para cada pose
  function angulosBracos(o, t) {
    const b = o.bracos || 0;
    switch (o.pose) {
      case 'acenando': return [b, -2.7 + 0.25 * Math.sin(t * 10)];
      case 'comemorando': return [2.5 + 0.15 * Math.sin(t * 9), -2.5 - 0.15 * Math.sin(t * 9)];
      case 'apontando': return [b, -1.45];
      case 'celular': return [0.15, -2.35];
      case 'pensando': return [b, -2.6];
      default: return [b, -b];
    }
  }

  function roupaTronco(g, s, larg, topo, base) {
    const r = s.roupa, c = M.cor(r.cor);
    const L = larg, h0 = topo, h1 = base;
    let camisa;
    if (r.tipo === 'vestido') camisa = () => { g.beginPath(); g.moveTo(-L * 0.68, h0); g.quadraticCurveTo(0, h0 - 38, L * 0.68, h0); g.lineTo(L, h0 + 107); g.lineTo(L * 0.66, h0 + 134); g.lineTo(L * 0.9, h1 + 90); g.quadraticCurveTo(0, h1 + 110, -L * 0.9, h1 + 90); g.lineTo(-L * 0.66, h0 + 134); g.lineTo(-L, h0 + 107); g.closePath(); };
    else if (r.tipo === 'vestido-alca') camisa = () => { g.beginPath(); g.moveTo(-L * 0.6, h0 + 7); g.quadraticCurveTo(0, h0 - 28, L * 0.6, h0 + 7); g.lineTo(L * 0.8, h1 + 40); g.quadraticCurveTo(0, h1 + 56, -L * 0.8, h1 + 40); g.closePath(); };
    else if (r.tipo === 'regata') camisa = () => { g.beginPath(); g.moveTo(-L * 0.5, h0); g.quadraticCurveTo(0, h0 + 30, L * 0.5, h0); g.lineTo(L * 0.62, h0 + 130); g.lineTo(L * 0.6, h1); g.quadraticCurveTo(0, h1 + 14, -L * 0.6, h1); g.lineTo(-L * 0.62, h0 + 130); g.closePath(); };
    else camisa = () => { g.beginPath(); g.moveTo(-L * 0.68, h0); g.quadraticCurveTo(0, h0 - 38, L * 0.68, h0); g.lineTo(L, h0 + 107); g.lineTo(L * 0.66, h0 + 134); g.lineTo(L * 0.61, h1); g.quadraticCurveTo(0, h1 + 14, -L * 0.61, h1); g.lineTo(-L * 0.66, h0 + 134); g.lineTo(-L, h0 + 107); g.closePath(); };
    camisa(); fs(g, c);
    if (r.estampa) {
      g.save(); camisa(); g.clip(); g.fillStyle = M.cor(r.estampa.cor || '#fff');
      if (r.estampa.tipo === 'bolinhas') { const rn = M.RNG(M.hash(s.nome + 'e')); for (let i = 0; i < 9; i++) { ell(g, -L + rn() * 2 * L, h0 + 40 + rn() * (h1 - h0), 15, 15); g.fill(); } }
      if (r.estampa.tipo === 'listras') { for (let y = h0 + 30; y < h1 + 100; y += 56) g.fillRect(-L, y, 2 * L, 24); }
      if (r.estampa.tipo === 'xadrez') { g.globalAlpha = 0.45; for (let x = -L; x < L; x += 60) g.fillRect(x, h0 - 40, 26, h1 - h0 + 160); for (let y = h0; y < h1 + 120; y += 60) g.fillRect(-L, y, 2 * L, 26); g.globalAlpha = 1; }
      g.restore();
    }
    M.sombreia(g, camisa, 'rgba(40,10,0,0.18)', 46); camisa(); g.lineWidth = 7 * (E().traco || 1); g.strokeStyle = M.COR.tinta; g.stroke();
    if (r.manchas) { // camiseta velha: manchas e gola esgarçada
      ell(g, -34, h0 + 192, 28, 20); g.fillStyle = 'rgba(180,83,9,0.55)'; g.fill();
      ell(g, 42, h0 + 112, 14, 18); g.fillStyle = 'rgba(180,83,9,0.45)'; g.fill();
      g.beginPath(); g.moveTo(-44, h0 - 10); g.quadraticCurveTo(0, h0 + 34, 44, h0 - 10); g.lineWidth = 7; g.strokeStyle = M.tom(c, -0.35); g.stroke();
    }
    if (r.numero) M.txt(g, String(r.numero), 18, h0 + 167, M.F(400, 96, 'legenda'), 'rgba(255,255,255,0.45)');
    if (r.tipo === 'polo') { g.beginPath(); g.moveTo(-48, h0 - 8); g.lineTo(0, h0 + 47); g.lineTo(48, h0 - 8); g.closePath(); fs(g, r.gola || M.tom(c, 0.25), 6); }
    if (r.tipo === 'blazer') { // paletó com camisa branca e gravata
      g.beginPath(); g.moveTo(-48, h0 - 10); g.lineTo(0, h0 + 182); g.lineTo(48, h0 - 10); g.closePath(); fs(g, '#fff', 6);
      g.beginPath(); g.moveTo(-14, h0); g.lineTo(14, h0); g.lineTo(10, h0 + 142); g.lineTo(0, h0 + 167); g.lineTo(-10, h0 + 142); g.closePath(); fs(g, r.gravata || M.COR.amarelo, 5);
    }
    if (r.colete) { // colete refletivo (obra)
      g.save(); camisa(); g.clip(); g.fillStyle = M.cor(r.colete); g.fillRect(-L, h0 + 110, 2 * L, 26); g.fillRect(-L, h0 + 180, 2 * L, 26); g.restore();
    }
    if (r.alcas) { g.lineWidth = 10; g.strokeStyle = M.cor(r.alcas); g.beginPath(); g.moveTo(-60, h0 + 52); g.lineTo(-40, h0 - 18); g.moveTo(60, h0 + 52); g.lineTo(40, h0 - 18); g.stroke(); }
    if (r.avental) {
      const av = () => { g.beginPath(); g.moveTo(-84, h1 + 6); g.lineTo(-74, h0 + 50); g.quadraticCurveTo(0, h0 + 66, 74, h0 + 50); g.lineTo(84, h1 + 6); g.quadraticCurveTo(0, h1 + 26, -84, h1 + 6); g.closePath(); };
      av(); fs(g, r.avental); M.sombreia(g, av, 'rgba(0,40,30,0.18)', 36); av(); g.lineWidth = 7 * (E().traco || 1); g.strokeStyle = M.COR.tinta; g.stroke();
      rr(g, -46, h0 + 192, 92, 66, 10); fs(g, M.tom(r.avental, -0.12), 5);
    }
    if (r.emblema) { ell(g, 0, h0 + 122, 28, 28); fs(g, M.COR.amarelo, 5); M.txt(g, r.emblema, 0, h0 + 133, M.F(700, 32), M.COR.tinta); }
  }

  // sapato no chão: tenis (padrão) | chinelo | salto | social
  function sapato(g, s, x, lev, larg = 58) {
    const sp = s.sapato || {}, tipo = sp.tipo || 'tenis';
    if (tipo === 'chinelo') {
      rr(g, x - 54, -74 - lev, 108, 28, 12); fs(g, sp.cor || M.COR.azulEscuro, 6);
      g.beginPath(); g.moveTo(x - 24, -64 - lev); g.lineTo(x, -82 - lev); g.lineTo(x + 24, -64 - lev); g.lineWidth = 6; g.strokeStyle = sp.tira || '#fff'; g.stroke();
    } else if (tipo === 'salto') {
      g.beginPath(); g.moveTo(x - 30, -78 - lev); g.lineTo(x + 36, -78 - lev); g.lineTo(x + 30, -52 - lev); g.lineTo(x - 36, -52 - lev); g.closePath(); fs(g, sp.cor || M.COR.vermelho, 6);
    } else if (tipo === 'social') {
      rr(g, x - 52, -74 - lev, 104, 28, 12); fs(g, sp.cor || '#1e293b', 6);
    } else {
      g.beginPath(); g.ellipse(x, -72 - lev, larg, 28, 0, Math.PI, 0); g.lineTo(x + larg, -58 - lev); g.lineTo(x - larg, -58 - lev); g.closePath(); fs(g, sp.cor);
      if (sp.solado) { rr(g, x - larg, -66 - lev, 2 * larg, 14, 6); fs(g, sp.solado, 5); }
    }
  }

  // ---------- corpo adulto ----------
  function adulto(g, s, o, t) {
    const pele = M.cor(s.pele), P = s.porte || 1;
    const bob = o.andar !== undefined ? Math.abs(Math.sin(o.andar * Math.PI)) * -10 : M.onda(t, 0.5, 3, M.hash(s.nome) % 7 / 7);
    ell(g, 0, -62, 190 * P, 30); g.fillStyle = SOMBRA_CHAO; g.fill();
    const passo = o.andar !== undefined ? Math.sin(o.andar * Math.PI) : 0;
    const vestido = s.roupa.tipo === 'vestido' || s.roupa.tipo === 'vestido-alca';
    const pernaW = P < 1 ? 56 * P : 56;
    [[-62, -1], [8, 1]].forEach(([x, d]) => {
      const dx = d * passo * 26 * P, lev = Math.max(0, d * passo) * 14, px = x * P + dx;
      if (s.bermuda && !vestido) {
        rr(g, px, -340 - lev, pernaW, 175, 18); fs(g, s.calca);
        rr(g, px + 6, -172 - lev, pernaW - 12, 110, 14); fs(g, pele);
      } else {
        rr(g, px, -340 - lev, pernaW, 262, 18); fs(g, vestido ? pele : s.calca);
        if (!vestido) { g.beginPath(); g.moveTo(px + pernaW / 2, -320 - lev); g.lineTo(px + pernaW / 2, -100 - lev); g.lineWidth = 3; g.strokeStyle = M.tom(s.calca, 0.2); g.stroke(); }
      }
    });
    [[-42, -1], [42, 1]].forEach(([x, d]) => {
      const dx = d * passo * 26 * P, lev = Math.max(0, d * passo) * 14;
      sapato(g, s, x * P + dx, lev, P < 1 ? 58 * P : 58);
    });
    g.translate(0, bob);
    // cabelo comprido liso cai atrás das costas (desenhado antes do corpo)
    if (s.cabelo.estilo === 'longo-lado') { g.save(); g.translate(0, -800); rr(g, -134, -90, 268, 344, 92); fs(g, s.cabelo.cor, 8); g.restore(); }
    // mochila nas costas (atrás dos braços)
    if (s.costas && s.costas.tipo === 'mochila') {
      rr(g, -170 * P, -605, 140, 230, 24); fs(g, s.costas.cor || M.COR.vermelho, 8);
      rr(g, -150 * P, -560, 100, 60, 12); fs(g, M.COR.amarelo, 5);
      if (s.costas.texto) M.textoAjustado(g, s.costas.texto, -150 * P + 50, -520, 92, 18, M.COR.tinta);
    }
    const [aE, aD] = angulosBracos(o, t);
    const mangaLonga = s.roupa.manga === 'longa' || s.roupa.tipo === 'blazer';
    const braco = (sg, x, ang, celular) => {
      g.save(); g.translate(x * P, -575); g.rotate(ang); rr(g, -27, 0, 54, 225, 27); fs(g, mangaLonga ? s.roupa.cor : pele);
      // manga curta só aparece com o braço levantado
      if (!mangaLonga && s.roupa.tipo !== 'regata' && s.roupa.tipo !== 'vestido-alca' && s.roupa.manga !== false && Math.abs(ang) > 0.6) { rr(g, -30, -6, 60, 60, 26); fs(g, s.roupa.cor); }
      if (celular) celularNaMao(g, pele); else mao(g, 0, 232, 34, pele);
      if (s.relogio && sg > 0 && !celular) { rr(g, -24, 182, 48, 22, 6); fs(g, s.relogio, 5); }
      if (o.segura && sg > 0 && !celular) M.objetoNaMao(g, o.segura, 0, 250);
      g.restore();
    };
    braco(-1, -128, aE, false);
    if (o.pose !== 'celular') braco(1, 128, aD, false);
    roupaTronco(g, s, 165 * P, -612, -320);
    rr(g, -28, -720, 56, 120, 12); fs(g, pele);
    g.beginPath(); g.moveTo(-34, -626); g.quadraticCurveTo(0, -596, 34, -626); g.lineWidth = 7; g.strokeStyle = M.COR.tinta; g.stroke();
    if (o.pose === 'celular') { g.save(); g.translate(132 * P, -555); g.rotate(aD); rr(g, -25, 0, 50, 175, 25); fs(g, pele); celularNaMao(g, pele); g.restore(); }
    g.save(); g.translate(0, -800); g.rotate(o.inclina || 0); const k = E().cabeca || 1; g.scale(k, k); cabeca(g, s, { ...o, semCostas: true }); g.restore();
  }

  // ---------- corpo de criança ----------
  function crianca(g, s, o, t) {
    const pele = M.cor(s.pele), P = s.porte || 1;
    const vestido = s.roupa.tipo === 'vestido' || s.roupa.tipo === 'vestido-alca';
    const bob = o.andar !== undefined ? Math.abs(Math.sin(o.andar * Math.PI)) * -8 : M.onda(t, 0.6, 2.5, M.hash(s.nome) % 5 / 5);
    ell(g, 0, -40, 130 * P, 22); g.fillStyle = SOMBRA_CHAO; g.fill();
    const passo = o.andar !== undefined ? Math.sin(o.andar * Math.PI) : 0;
    [[-46, -1], [6, 1]].forEach(([x, d]) => { rr(g, x * P + d * passo * 18 + (vestido ? 4 : 0), -210 - Math.max(0, d * passo) * 10, vestido ? 34 : 40, 160, 14); fs(g, vestido ? pele : s.calca); });
    [[-28, -1], [28, 1]].forEach(([x, d]) => {
      x = x * P + d * passo * 18; const lev = Math.max(0, d * passo) * 10;
      g.beginPath(); g.ellipse(x, -50 - lev, 38, 22, 0, Math.PI, 0); g.lineTo(x + 38, -38 - lev); g.lineTo(x - 38, -38 - lev); g.closePath(); fs(g, s.sapato.solado || s.sapato.cor);
    });
    g.translate(0, bob);
    const [aE, aD] = angulosBracos(o, t);
    [[-96, aE], [96, aD]].forEach(([x, ang], i) => {
      g.save(); g.translate(x * P, -365); g.rotate(ang); rr(g, -20, 0, 40, 140, 20); fs(g, pele); mao(g, 0, 146, 24, pele);
      if (o.segura && i === 1) M.objetoNaMao(g, o.segura, 0, 160, 0.7);
      g.restore();
    });
    const camisa = vestido
      ? () => { g.beginPath(); g.moveTo(-78 * P, -400); g.quadraticCurveTo(0, -425, 78 * P, -400); g.lineTo(108 * P, -180); g.quadraticCurveTo(0, -166, -108 * P, -180); g.closePath(); }
      : () => { g.beginPath(); g.roundRect(-84 * P, -392, 168 * P, 200, 40); };
    camisa(); fs(g, s.roupa.cor);
    if (s.roupa.estampa && s.roupa.estampa.tipo === 'listras') { g.save(); camisa(); g.clip(); g.fillStyle = M.cor(s.roupa.estampa.cor || '#fff'); for (let y = -360; y < -190; y += 46) g.fillRect(-90 * P, y, 180 * P, 18); g.restore(); }
    M.sombreia(g, camisa, 'rgba(0,30,90,0.18)', 34); camisa(); g.lineWidth = 7 * (E().traco || 1); g.strokeStyle = M.COR.tinta; g.stroke();
    if (s.roupa.emblema) { ell(g, 0, -300, 26, 26); fs(g, M.COR.amarelo, 4); M.txt(g, s.roupa.emblema, 0, -290, M.F(700, 28), M.COR.tinta); }
    rr(g, -22, -450, 44, 80, 10); fs(g, pele);
    g.save(); g.translate(0, -510); g.scale(0.85, 0.85); g.rotate(o.inclina || 0); cabeca(g, s, o); g.restore();
  }

  // ---------- função principal ----------
  M.personagem = (g, id, cx, chao, escala = 1, o = {}) => {
    const s = M.specPersonagem(id, o);
    const t = o.t !== undefined ? o.t : (M.tempo || 0);
    const op = { ...o, t, id: typeof id === 'string' ? id : s.id };
    if (op.piscar === undefined) op.piscar = piscando(op.id || s.nome, t);
    g.save(); g.translate(cx, chao); g.scale(escala * (o.virado === -1 ? -1 : 1) * (s.altura || 1), escala * (s.altura || 1));
    if (o.virado === -1) op.olhar = -(op.olhar || 0);
    if (s.corpo === 'crianca') crianca(g, s, op, t); else adulto(g, s, op, t);
    g.restore();
  };
  // só o rosto (para avatar em cartão de comentário, celular, retrato, capa)
  M.rostoPersonagem = (g, id, cx, cy, escala = 1, o = {}) => {
    const s = M.specPersonagem(id, o);
    const t = o.t !== undefined ? o.t : (M.tempo || 0);
    g.save(); g.translate(cx, cy); g.scale(escala, escala);
    cabeca(g, s, { ...o, t, id, piscar: o.piscar !== undefined ? o.piscar : piscando(id, t) });
    g.restore();
  };
})();
