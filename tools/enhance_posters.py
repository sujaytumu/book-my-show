"""Re-renders low-resolution poster files (< 480 px wide) at twice the size with a Lanczos resample plus a gentle
unsharp mask, so they stay crisper on 3x phone screens than the browser's own bilinear stretch. This does not create
detail that the source never had: for a truly sharp poster, drop a high-resolution file of the same name into
frontend/public/posters (>= 800 px wide)."""
import glob, os, sys
from PIL import Image, ImageFilter

SKIP = {"cult.jpg", "dnk.jpg", "itllu-arjuna.jpg", "sigma.jpg", "tella_kagitam.jpg", "irumudi.jpg"}  # not listed any more
folder = sys.argv[1] if len(sys.argv) > 1 else "frontend/public/posters"
for f in sorted(glob.glob(os.path.join(folder, "*.jpg"))):
    name = os.path.basename(f)
    if name in SKIP:
        continue
    im = Image.open(f).convert("RGB")
    w, h = im.size
    if w >= 480:
        continue
    scale = 2
    out = im.resize((w * scale, h * scale), Image.LANCZOS)
    out = out.filter(ImageFilter.UnsharpMask(radius=1.6, percent=65, threshold=2))
    before = os.path.getsize(f)
    out.save(f, "JPEG", quality=90, optimize=True, progressive=True, subsampling=0)
    print(f"{name:28} {w}x{h} -> {out.size[0]}x{out.size[1]}  {before//1024}KB -> {os.path.getsize(f)//1024}KB")
