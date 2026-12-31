"""Paints the textures and backdrops with a local ComfyUI (Z-Image Turbo).

python art/comfy.py [name ...]     writes art/textures/raw/<name>.png, skips files that exist
"""
import json, sys, time, urllib.parse, urllib.request, pathlib
HOST = "http://127.0.0.1:8188"; OUT = pathlib.Path(__file__).parent / "textures" / "raw"
FLAT = "Seamless texture, photographed straight from above, perfectly flat, even soft lighting, no shadows, no vignette, no border, no text. "
JOBS = {
  "planks":   (1024, 1024, 11, FLAT + "Miniature dollhouse floor made of narrow honey oak wood planks running vertically, hand cut, slightly uneven, fine wood grain, matte wax finish, tiny gaps between planks."),
  "ply":      (1024, 1024, 12, FLAT + "Pale birch wood sheet, fine straight vertical grain, matte, sanded by hand, warm light color, very subtle."),
  "darkwood": (1024, 1024, 13, FLAT + "Warm walnut wood, straight vertical grain, hand carved with tiny shallow knife marks, matte oil finish."),
  "clay":     (1024, 1024, 14, FLAT + "White modelling clay surface with soft finger prints and gentle dents, matte plasticine, neutral white, very subtle relief."),
  "leaves":   (1024, 1024, 15, FLAT + "Vintage miniature wallpaper, sage green background with small hand painted cream leaves and tiny pink berries, repeating block print pattern, matte paper."),
  "stars":    (1024, 1024, 16, FLAT + "Miniature wallpaper, deep teal blue background with small hand painted golden stars and tiny moons, sparse repeating block print pattern, matte paper."),
  "stripes":  (1024, 1024, 17, FLAT + "Miniature wallpaper, soft coral pink and cream vertical stripes of equal width with a thin mustard line, hand painted, matte paper."),
  "boards":   (1024, 1024, 18, FLAT + "Vertical wooden wall boards painted in worn mustard yellow milk paint, slight brush strokes, a few chips showing wood, matte."),
  "moss":     (1024, 1024, 19, FLAT + "Model railway grass made of short green felt and moss fibres, fresh spring green with slightly darker patches, tiny scattered specks."),
  "knit":     (1024, 1024, 20, FLAT + "Chunky knitted wool fabric, neat stockinette stitches in rows, solid cream white wool, close up."),
  "rug":      (1024, 1024, 21, "Round braided rug seen exactly from above, centred, filling the frame, concentric rings of coral pink, cream, teal and mustard wool, handmade miniature, plain white background, no shadow, no text."),
  "sky":      (1536, 864, 22, "Painted theatre backdrop, gouache on paper, late afternoon sky with big soft rounded clouds in cream and pale peach over light turquoise blue, low rolling green hills with tiny round trees along the bottom edge, visible brush strokes, calm, no people, no animals, no buildings, no text."),
  "poster1":  (768, 1024, 23, "Vintage screen print poster, a big red sun setting behind one acacia tree on a savanna, three flat colors, coral, mustard, deep teal, paper grain, full bleed, no border, no text."),
  "poster2":  (768, 1024, 24, "Vintage screen print poster, geometric still life of a cube, a sphere and a cone, flat colors, mustard, coral, teal, cream background, paper grain, full bleed, no text."),
  "poster3":  (768, 1024, 25, "Vintage botanical print of one banana plant with big leaves, gouache on cream paper, full bleed, no text."),
}
def call(path, data=None):
    r = urllib.request.Request(HOST + path, json.dumps(data).encode() if data else None, {"Content-Type": "application/json"})
    return urllib.request.urlopen(r, timeout=60).read()
def graph(name, w, h, seed, text):
    return {"28": {"class_type": "UNETLoader", "inputs": {"unet_name": "z_image_turbo_int8_convrot.safetensors", "weight_dtype": "default"}},
      "30": {"class_type": "CLIPLoader", "inputs": {"clip_name": "qwen_3_4b_fp4_mixed.safetensors", "type": "lumina2", "device": "default"}},
      "29": {"class_type": "VAELoader", "inputs": {"vae_name": "ae.safetensors"}},
      "27": {"class_type": "CLIPTextEncode", "inputs": {"text": text, "clip": ["30", 0]}},
      "33": {"class_type": "ConditioningZeroOut", "inputs": {"conditioning": ["27", 0]}},
      "13": {"class_type": "EmptySD3LatentImage", "inputs": {"width": w, "height": h, "batch_size": 1}},
      "11": {"class_type": "ModelSamplingAuraFlow", "inputs": {"model": ["28", 0], "shift": 3.0}},
      "3": {"class_type": "KSampler", "inputs": {"model": ["11", 0], "positive": ["27", 0], "negative": ["33", 0], "latent_image": ["13", 0], "seed": seed, "steps": 8, "cfg": 1.0, "sampler_name": "res_multistep", "scheduler": "simple", "denoise": 1.0}},
      "8": {"class_type": "VAEDecode", "inputs": {"samples": ["3", 0], "vae": ["29", 0]}},
      "9": {"class_type": "SaveImage", "inputs": {"images": ["8", 0], "filename_prefix": "ethstead/" + name}}}
if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    ids = {json.loads(call("/prompt", {"prompt": graph(n, *JOBS[n])}))["prompt_id"]: n for n in (sys.argv[1:] or JOBS) if not (OUT / f"{n}.png").exists()}
    t = time.time()
    while ids:
        time.sleep(2)
        for i, n in list(ids.items()):
            h = json.loads(call("/history/" + i)).get(i)
            if not h: continue
            del ids[i]
            im = [x for o in h["outputs"].values() for x in o.get("images", [])]
            if not im: print(n, "FAILED", h["status"]["messages"][-1], flush=True); continue
            (OUT / f"{n}.png").write_bytes(call("/view?" + urllib.parse.urlencode({k: im[0][k] for k in ("filename", "subfolder", "type")})))
            print(n, f"{time.time() - t:.0f}s", flush=True)
