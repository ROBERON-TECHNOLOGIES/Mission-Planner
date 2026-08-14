from pathlib import Path
from PIL import Image
import numpy as np

assets = Path(r"d:\WEBBB\animation\missing-manual\src\assets")
mapping = {
    "image-1.jpeg": "motor.png",
    "image-2.jpeg": "frame.png",
    "image-3.jpeg": "pdb.png",
    "image-4.jpeg": "esc.png",
    "image-5.jpeg": "gps.png",
}


def remove_white_bg(img: Image.Image, threshold=242, softness=22):
    img = img.convert("RGBA")
    arr = np.asarray(img).astype(np.float32)
    rgb = arr[..., :3]
    whiteness = rgb.mean(axis=2)
    # also require all channels high so light copper/orange aren't wiped
    near_white = (rgb[..., 0] >= soft_start(threshold, softness)) & (
        rgb[..., 1] >= soft_start(threshold, softness)
    ) & (rgb[..., 2] >= soft_start(threshold, softness))

    alpha = np.ones(whiteness.shape, dtype=np.float32) * 255.0
    soft_lo = threshold - softness
    full_clear = (whiteness >= threshold) & (rgb.min(axis=2) >= threshold - 8)
    soft = near_white & (~full_clear) & (whiteness >= soft_lo)

    alpha[full_clear] = 0
    alpha[soft] = np.clip((threshold - whiteness[soft]) / softness, 0, 1) * 255.0
    arr[..., 3] = np.clip(alpha, 0, 255)
    return Image.fromarray(arr.astype(np.uint8), "RGBA")


def soft_start(threshold, softness):
    return threshold - softness


for src_name, dst_name in mapping.items():
    src = assets / src_name
    dst = assets / dst_name
    out = remove_white_bg(Image.open(src))
    out.save(dst, "PNG")
    print(f"{src_name} -> {dst_name} {out.size}")

print("done")
