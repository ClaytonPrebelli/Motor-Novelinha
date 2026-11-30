"""Gera a narração em português com o Kokoro-82M, no processador (sem placa de vídeo).

Quem chama é o motor (Sistema/motor/scripts/voz.mjs); o aluno não roda isto.
Uso: python kokoro.py --arquivo roteiro.txt --voz pm_alex --saida bruto.wav [--velocidade 1.1] [--pausa 0.1]
Vozes em português: pm_alex (masculina), pf_dora (feminina), pm_santa (masculina, grave).
Licença do Kokoro-82M: Apache 2.0. O modelo (~330 MB) baixa no primeiro uso para Sistema/voz/modelos.
"""
import argparse, json, time
import numpy as np
import soundfile as sf

SR = 24000

def frases(texto):
    out = []
    for l in texto.splitlines():
        l = l.strip()
        if l and not l.startswith("#") and not l.startswith("["):
            out.append(l)
    return out

def main():
    ap = argparse.ArgumentParser()
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("--texto"); g.add_argument("--arquivo")
    ap.add_argument("--voz", default="pm_alex")
    ap.add_argument("--saida", required=True)
    ap.add_argument("--velocidade", type=float, default=1.1)
    ap.add_argument("--pausa", type=float, default=0.1)
    a = ap.parse_args()
    texto = a.texto if a.texto else open(a.arquivo, encoding="utf-8").read()
    fr = frases(texto)
    from kokoro import KPipeline
    t0 = time.time()
    pipe = KPipeline(lang_code="p", device="cpu", repo_id="hexgrad/Kokoro-82M")
    gap = np.zeros(int(SR * a.pausa), dtype=np.float32)
    partes = []
    for f in fr:
        for _, _, audio in pipe(f, voice=a.voz, speed=a.velocidade, split_pattern=None):
            partes.append(np.asarray(audio, dtype=np.float32))
        partes.append(gap)
    audio = np.concatenate(partes) if partes else np.zeros(SR, dtype=np.float32)
    sf.write(a.saida, audio, SR)
    dur = len(audio) / SR
    palavras = sum(len(f.split()) for f in fr)
    print(json.dumps({"voz": a.voz, "duracao_s": round(dur, 1), "palavras": palavras,
                      "palavras_por_minuto": round(palavras / max(dur, 0.1) * 60), "levou_s": round(time.time() - t0)}))

if __name__ == "__main__":
    main()
