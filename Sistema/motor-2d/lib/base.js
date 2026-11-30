// Motor da Série: base de desenho.
// O traço (contorno fino ou grosso, sombra dura ou não, fontes) vem do estilo da série: lib/estilos.js.
// Tudo aqui é função pura do tempo: o mesmo t desenha sempre o mesmo quadro.
(function () {
  const M = (window.M = window.M || {});
  M.W = 1080;
  M.H = 1920;

  // Paleta da série (pode ser trocada em SERIE.md, campo "cores")
  M.COR = {
    tinta: '#24233a', creme: '#fff6e8', cremeSuave: '#ffedd2', amarelo: '#ffd23a',
    verde: '#22b04b', verdeEscuro: '#198d3a', vermelho: '#e8323c', laranja: '#f39a3d',
    azul: '#4aa3e8', azulEscuro: '#2563eb', roxo: '#6c38cc', rosa: '#ef6fa0',
    noite: '#1c1b2b', branco: '#ffffff', cinza: '#9ca3af', moeda: '#f7c531', ciano: '#38bdf8', painel: '#24233a',
  };
  M.cor = (c) => (c && M.COR[c]) || c;

  // Estilo visual da série (ver lib/estilos.js). Até a série carregar, vale o "chapado".
  M.ESTILO = M.ESTILO || { nome: 'chapado', traco: 1, sombra: 1, fontes: { titulo: '"Fredoka"', texto: '"Nunito"', legenda: '"Fredoka"' } };

  // Fontes do estilo: fam = 'titulo' (padrão), 'texto' (corrido) ou 'legenda' (legenda grande)
  // chapado: Fredoka + Nunito · contorno: Archivo Black + Anton (condensada)
  M.F = (peso, tam, fam = 'titulo') => {
    const f = (M.ESTILO.fontes && M.ESTILO.fontes[fam]) || '"Fredoka"';
    const p = f.includes('Nunito') ? Math.max(peso, 800) : f.includes('Fredoka') ? Math.min(peso, 700) : peso;
    return `${p} ${Math.round(tam)}px ${f}, "Arial Black", Arial, sans-serif`;
  };

  // ---------- formas ----------
  M.rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  M.ell = (g, x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, Math.PI * 2); };
  // pinta e contorna o caminho atual
  // (a grossura do contorno muda com o estilo: M.ESTILO.traco)
  // (estilos com "recorte", como papel e massinha: cada peça ganha uma sombra macia embaixo)
  M.fs = (g, fill, lw = 7, corContorno) => {
    const rc = M.ESTILO.recorte;
    if (rc && !M._semRecorte) {
      g.save(); g.shadowColor = rc.cor || 'rgba(0,0,0,0.3)'; g.shadowBlur = rc.blur || 0; g.shadowOffsetX = rc.x || 0; g.shadowOffsetY = rc.y || 0;
      g.fillStyle = M.cor(fill); g.fill(); g.restore();
    } else { g.fillStyle = M.cor(fill); g.fill(); }
    if (lw > 0) { g.lineWidth = lw * (M.ESTILO.traco || 1); g.strokeStyle = M.cor(corContorno) || M.COR.tinta; g.lineJoin = 'round'; g.stroke(); }
  };
  M.linha = (g, pts, lw = 6, cor = M.COR.tinta) => {
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.lineWidth = lw; g.strokeStyle = M.cor(cor); g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke();
  };
  // sombra chapada dentro de uma forma (lado direito), como no kit de perfil
  M.sombreia = (g, caminho, cor, dx) => {
    g.save(); caminho(); g.clip(); g.translate(dx, 0); caminho(); g.fillStyle = cor; g.fill(); g.restore();
  };
  // cartão com borda e sombra dura (o "jeito" dos botões da página de links)
  // (no estilo "contorno" a sombra dura some: M.ESTILO.sombra = 0)
  M.cartao = (g, x, y, w, h, r, fill, sombra = 8, lw = 7) => {
    sombra *= M.ESTILO.sombra === undefined ? 1 : M.ESTILO.sombra;
    if (sombra) { M.rr(g, x, y + sombra, w, h, r); g.fillStyle = M.COR.tinta; g.fill(); }
    M.rr(g, x, y, w, h, r); M.fs(g, fill, lw);
  };

  // ---------- texto ----------
  M.txt = (g, t, x, y, font, fill, align = 'center', stroke = 0, corStroke = M.COR.tinta) => {
    g.font = font; g.textAlign = align; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    if (stroke) { g.lineWidth = stroke; g.strokeStyle = M.cor(corStroke); g.strokeText(t, x, y); }
    g.fillStyle = M.cor(fill); g.fillText(t, x, y);
  };
  M.larguraTexto = (g, t, font) => { g.font = font; return g.measureText(t).width; };
  // texto que diminui até caber na largura
  M.textoAjustado = (g, t, x, y, max, tam, cor, opts = {}) => {
    const peso = opts.peso || 700, fam = opts.fam || 'titulo', min = opts.min || 26;
    while (M.larguraTexto(g, t, M.F(peso, tam, fam)) > max && tam > min) tam -= 2;
    M.txt(g, t, x, y, M.F(peso, tam, fam), cor, opts.align || 'center', opts.stroke === undefined ? 0 : opts.stroke * tam, opts.corStroke);
    return tam;
  };
  // quebra em linhas que cabem em "max"
  M.quebrar = (g, t, max, font) => {
    g.font = font; const out = []; let atual = '';
    for (const p of String(t).split(/\s+/)) {
      const tenta = atual ? atual + ' ' + p : p;
      if (g.measureText(tenta).width > max && atual) { out.push(atual); atual = p; } else atual = tenta;
    }
    if (atual) out.push(atual);
    return out;
  };

  // ---------- tempo e movimento ----------
  M.clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  M.ease = (x) => { x = M.clamp(x); return 1 - Math.pow(1 - x, 3); };
  M.easeInOut = (x) => { x = M.clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  M.lerp = (a, b, x) => a + (b - a) * M.clamp(x);
  // "pop": 0 antes de t0, cresce com um pulinho e fica em 1
  M.pop = (t, t0, d = 0.22) => { const x = (t - t0) / d; return x <= 0 ? 0 : x >= 1 ? 1 : 1 + 0.18 * Math.sin(x * Math.PI); };
  M.entra = (t, t0, d = 0.35) => M.ease((t - t0) / d);
  M.onda = (t, freq = 1, amp = 1, fase = 0) => Math.sin((t * freq + fase) * Math.PI * 2) * amp;
  // aleatório com semente (nunca use Math.random: o render precisa ser igual sempre)
  M.RNG = (seed) => { let a = (seed >>> 0) || 1; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  M.hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // dinheiro no formato brasileiro: 5942.8 -> "R$ 5.942,80"
  M.dinheiro = (v, moeda) => {
    const m = moeda || (M.serie && M.serie.moeda) || 'R$';
    const neg = v < 0; v = Math.abs(v);
    const [int, dec] = v.toFixed(2).split('.');
    return (neg ? '-' : '') + m + ' ' + int.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + dec;
  };

  // câmera: zoom e deslocamento em volta de um ponto
  M.camera = (g, cx, cy, zoom, desenha, dx = 0, dy = 0) => {
    g.save(); g.translate(cx + dx, cy + dy); g.scale(zoom, zoom); g.translate(-cx, -cy); desenha(); g.restore();
  };
  // câmera que "olha" para o ponto (px, py): ele vai para o centro da tela, com zoom.
  // Mexa px/py no tempo para fazer pan; use cenários que passam da borda (kitnet, mansao, banheiro).
  M.cameraEm = (g, zoom, px, py, desenha) => {
    g.save(); g.translate(M.W / 2, M.H / 2); g.scale(zoom, zoom); g.translate(-px, -py); desenha(); g.restore();
  };
  // clarão branco rápido (foto, susto)
  M.flash = (g, t, t0, d = 0.3) => {
    const x = (t - t0) / d; if (x <= 0 || x >= 1) return;
    g.fillStyle = `rgba(255,255,255,${1 - Math.abs(x - 0.5) * 2})`; g.fillRect(0, 0, M.W, M.H);
  };
  // escurece o quadro (para destacar um cartão)
  M.escurece = (g, a = 0.3) => { g.fillStyle = `rgba(20,18,40,${a})`; g.fillRect(0, 0, M.W, M.H); };

  // textura do estilo por cima da cena (papel, massinha, granulado). Feita uma vez, com semente fixa.
  const TEX = {};
  const fazTextura = (tipo) => {
    const c = document.createElement('canvas'); c.width = 540; c.height = 960;
    const x = c.getContext('2d'), r = M.RNG(M.hash(tipo));
    const img = x.createImageData(540, 960), d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = (r() - 0.5) * (tipo === 'massinha' ? 60 : 90);
      d[i] = d[i + 1] = d[i + 2] = 128 + v; d[i + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    if (tipo === 'papel') { // fibras do papel
      x.lineCap = 'round';
      for (let i = 0; i < 900; i++) {
        const px = r() * 540, py = r() * 960, a = r() * Math.PI, l = 4 + r() * 16;
        x.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.25)'; x.lineWidth = 0.6 + r();
        x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
      }
    }
    if (tipo === 'massinha') { // marcas de dedo: manchas macias
      for (let i = 0; i < 140; i++) {
        const px = r() * 540, py = r() * 960, rr2 = 6 + r() * 22;
        const gr = x.createRadialGradient(px, py, 0, px, py, rr2);
        const claro = r() < 0.5; gr.addColorStop(0, claro ? 'rgba(255,255,255,0.28)' : 'rgba(0,0,0,0.22)'); gr.addColorStop(1, 'rgba(128,128,128,0)');
        x.fillStyle = gr; x.beginPath(); x.arc(px, py, rr2, 0, Math.PI * 2); x.fill();
      }
    }
    return c;
  };
  M.textura = (g, tipo, forca = 0.5) => {
    if (!tipo || !forca) return;
    const c = TEX[tipo] || (TEX[tipo] = fazTextura(tipo));
    g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = M.clamp(forca);
    g.drawImage(c, 0, 0, M.W, M.H); g.restore();
  };
})();
