"""Tempo de cada palavra de uma narração (para a legenda palavra por palavra).

Usa o faster-whisper (licença MIT) no processador. Quem chama é o motor (voz.mjs); o aluno não roda isto.
Uso: python tempos.py --audio voz.wav --saida ouvidas.json [--modelo small] [--lingua pt | auto]
Saída: {"palavras": [[texto, inicio_s, fim_s], ...]}
O modelo (~480 MB o "small") baixa no primeiro uso para Sistema/voz/modelos.
"""
import argparse, json, time


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--audio", required=True)
    ap.add_argument("--saida", required=True)
    ap.add_argument("--modelo", default="small")
    ap.add_argument("--lingua", default="pt")
    ap.add_argument("--dica", default="")
    a = ap.parse_args()
    from faster_whisper import WhisperModel
    t0 = time.time()
    modelo = WhisperModel(a.modelo, device="cpu", compute_type="int8")
    segs, info = modelo.transcribe(a.audio, language=None if a.lingua == "auto" else a.lingua, word_timestamps=True, vad_filter=False,
                                initial_prompt=a.dica or None, beam_size=5)
    palavras = []
    for s in segs:
        for w in (s.words or []):
            palavras.append([w.word.strip(), round(w.start, 3), round(w.end, 3)])
    json.dump({"palavras": palavras, "lingua": info.language, "levou_s": round(time.time() - t0, 1)}, open(a.saida, "w", encoding="utf-8"), ensure_ascii=False)
    print(json.dumps({"palavras": len(palavras), "levou_s": round(time.time() - t0, 1)}))


if __name__ == "__main__":
    main()
