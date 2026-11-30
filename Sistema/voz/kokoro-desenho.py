"""Voz grátis do Método: Kokoro-82M em português, no processador (sem placa de vídeo).

Quem chama é o motor (Sistema/motor/scripts/voz.mjs); o aluno não roda isto.
Uso:
  python kokoro.py --lote falas.json          gera uma fala por item: [{"texto", "voz", "velocidade", "saida"}]
  python kokoro.py --texto "Oi" --voz pm_alex --saida teste.wav
Vozes em português: pm_alex (masculina), pm_santa (masculina grave), pf_dora (feminina).
Licença do Kokoro-82M: Apache 2.0. O modelo (~330 MB) baixa no primeiro uso para Sistema/voz/modelos.
"""
import argparse, json, time
import numpy as np
import soundfile as sf

SR = 24000


def main():
    ap = argparse.ArgumentParser()
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("--texto"); g.add_argument("--lote")
    ap.add_argument("--voz", default="pm_alex")
    ap.add_argument("--saida")
    ap.add_argument("--velocidade", type=float, default=1.1)
    a = ap.parse_args()
    itens = json.load(open(a.lote, encoding="utf-8")) if a.lote else [{"texto": a.texto, "voz": a.voz, "velocidade": a.velocidade, "saida": a.saida}]
    from kokoro import KPipeline
    t0 = time.time()
    pipe = KPipeline(lang_code="p", device="cpu", repo_id="hexgrad/Kokoro-82M")
    out = []
    for it in itens:
        partes = []
        for _, _, audio in pipe(it["texto"], voice=it.get("voz", "pm_alex"), speed=float(it.get("velocidade", 1.1)), split_pattern=None):
            partes.append(np.asarray(audio, dtype=np.float32))
        audio = np.concatenate(partes) if partes else np.zeros(SR // 2, dtype=np.float32)
        sf.write(it["saida"], audio, SR)
        out.append({"saida": it["saida"], "duracao_s": round(len(audio) / SR, 2)})
    print(json.dumps({"falas": out, "levou_s": round(time.time() - t0, 1)}))


if __name__ == "__main__":
    main()
