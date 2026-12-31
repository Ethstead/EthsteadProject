"""Paints the surfaces with a local ComfyUI (Z-Image Turbo), using the workflow in ../comfy.py.

python art/paint/paint.py     writes art/textures/raw/<name>.png, skips files that exist
"""
import json, pathlib, sys, time, urllib.parse
sys.path.insert(0, str(pathlib.Path(__file__).parent.parent))
import comfy
FLAT = comfy.FLAT
JOBS = {
  "c-metal": (1024, 1024, 57, FLAT + "Plain satin stainless steel sheet, empty flat surface, hundreds of fine hairline scratches in every direction, a few tiny scuffs, neutral light grey, very subtle, completely blank."),
  "c-leather": (1024, 1024, 52, FLAT + "Fine grain black calf leather of a wallet, small even pebbles, matte, neutral mid grey, macro."),
}
def run():
    comfy.OUT.mkdir(parents=True, exist_ok=True); t = time.time()
    ids = {json.loads(comfy.call("/prompt", {"prompt": comfy.graph(n, *j)}))["prompt_id"]: n for n, j in JOBS.items() if not (comfy.OUT / f"{n}.png").exists()}
    while ids and time.time() - t < 500:
        time.sleep(2)
        for i, n in list(ids.items()):
            h = json.loads(comfy.call("/history/" + i)).get(i)
            if not h: continue
            del ids[i]; im = [x for o in h["outputs"].values() for x in o.get("images", [])]
            if not im: print(n, "FAILED", flush=True); continue
            (comfy.OUT / f"{n}.png").write_bytes(comfy.call("/view?" + urllib.parse.urlencode({k: im[0][k] for k in ("filename", "subfolder", "type")}))); print(n, f"{time.time() - t:.0f}s", flush=True)
if __name__ == "__main__": run()
