"""One resident Vosk model. Only bounded mono PCM clips and fixed grammars reach it."""
import base64
import ctypes as c
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import zipfile

MODEL = "vosk-model-small-it-0.22"
ARCHIVES = [
    ("https://files.pythonhosted.org/packages/44/19/5e8299237bc2005c3d155d3b48adba6fd6484465ad5c970302fc1d37947d/vosk-0.3.44-py3-none-macosx_10_6_universal2.whl",
     "029d0b3d6a5cff874c575b8a5814a4cccfb37608cff52e846c02a8c67a882801"),
    (f"https://alphacephei.com/vosk/models/{MODEL}.zip",
     "9ec65e75861d1c6c2e457cccd932705340dcdf233f5b239f00733b4de0bf3267"),
]


def install(root):
    if (root / "ready").is_file():
        return
    if sys.platform != "darwin":
        raise RuntimeError("macOS required")
    print("Preparo il riconoscimento italiano (circa 56 MB, solo al primo avvio)…",
          file=sys.stderr, flush=True)
    root.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=root.parent) as tmp:
        path = Path(tmp) / "download"
        staging = Path(tmp) / "model"
        for url, sha in ARCHIVES:
            subprocess.run(["/usr/bin/curl", "-qfsSL", "--proto", "=https", "--retry", "2",
                            "--max-time", "180", "-o", str(path), url], check=True)
            if hashlib.sha256(path.read_bytes()).hexdigest() != sha:
                raise ValueError("Invalid checksum")
            with zipfile.ZipFile(path) as archive:
                archive.extractall(staging)
        (staging / "ready").touch()
        staging.rename(root)


class Recognizer:
    def __init__(self, root):
        lib = c.CDLL(str(root / "vosk/libvosk.dyld"))

        def bind(name, result, *args):
            fn = getattr(lib, "vosk_" + name)
            fn.argtypes, fn.restype = args, result
            return fn

        ptr, string, integer = c.c_void_p, c.c_char_p, c.c_int
        bind("set_log_level", None, integer)(-1)
        self.model = bind("model_new", ptr, string)(bytes(root / MODEL))
        if not self.model:
            raise RuntimeError("Model unavailable")
        self.new = bind("recognizer_new_grm", ptr, ptr, c.c_float, string)
        self.accept = bind("recognizer_accept_waveform", integer, ptr, string, integer)
        self.result = bind("recognizer_final_result", string, ptr)
        self.free = bind("recognizer_free", None, ptr)
        self.find = bind("model_find_word", integer, ptr, string)

    def decode(self, pcm, grammar):
        rec = self.new(self.model, 16000, grammar)
        if not rec:
            raise RuntimeError("Recognizer unavailable")
        try:
            if self.accept(rec, pcm, len(pcm)) < 0:
                raise ValueError("Invalid audio")
            result = json.loads(self.result(rec))
            return result.get("text", "")
        finally:
            self.free(rec)


def run(root):
    install(root)
    engine = Recognizer(root)
    grammars = json.loads(sys.stdin.readline())
    for key, lines in grammars.items():
        valid = [line for line in lines if all(engine.find(engine.model, w.encode()) >= 0
                                               for w in line.split())]
        grammars[key] = json.dumps(valid, ensure_ascii=False).encode()
    print('{"ready":true}', flush=True)
    for line in sys.stdin:
        data = json.loads(line)
        pcm = base64.b64decode(data["pcm"], validate=True)
        text = engine.decode(pcm, grammars[data["grammar"]])
        print(json.dumps({"text": text}), flush=True)


if __name__ == "__main__":
    try:
        run(Path(sys.argv[1]))
    except (OSError, ValueError, RuntimeError, subprocess.SubprocessError):
        sys.exit("Voce italiana non disponibile. Controlla la rete e riapri il gioco.")
