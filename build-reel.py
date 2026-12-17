"""Build the Brewn Cafe promo reel + hero loop from the café's Google-listing photos."""
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, "brewn-cafe", "assets", "img")
VID = os.path.join(ROOT, "brewn-cafe", "assets", "video")
os.makedirs(VID, exist_ok=True)

# order chosen to open on the interior, close on latte art
REEL = ["g4.jpg", "photo3.jpg", "g3.jpg", "photo7.jpg", "g2.jpg", "photo4.jpg",
        "g10.jpg", "photo8.jpg", "g1.jpg", "g9.jpg"]
HERO = ["g4.jpg", "g7.jpg", "g8.jpg"]

W, H = 1080, 1350
CLIP = 4.2
XF = 0.9
FPS = 25


def font(bold=True):
    for name in (("georgiab.ttf", "arialbd.ttf") if bold else ("georgia.ttf", "arial.ttf")):
        p = f"C:/Windows/Fonts/{name}"
        if os.path.exists(p):
            return p
    return "C:/Windows/Fonts/arial.ttf"


def build(name, images, w, h, clip, xfade, overlay=None):
    inputs = []
    for im in images:
        inputs += ["-loop", "1", "-t", f"{clip}", "-i", os.path.join(IMG, im)]

    parts = []
    for i in range(len(images)):
        parts.append(
            f"[{i}:v]scale={w}:{h}:force_original_aspect_ratio=increase,"
            f"crop={w}:{h},setsar=1,"
            f"zoompan=z='min(zoom+0.00055,1.14)':x='iw/2-(iw/zoom/2)':"
            f"y='ih/2-(ih/zoom/2)':d={int(clip*FPS)}:s={w}x{h}:fps={FPS},"
            f"trim=duration={clip},setpts=PTS-STARTPTS[v{i}]"
        )

    cur = "v0"
    off = clip - xfade
    for i in range(1, len(images)):
        nxt = f"x{i}"
        parts.append(f"[{cur}][v{i}]xfade=transition=fade:duration={xfade}:offset={off:.2f}[{nxt}]")
        cur = nxt
        off += clip - xfade

    total = clip + (len(images) - 1) * (clip - xfade)

    tail = []
    if overlay:
        f = font(True).replace(":", r"\:")
        tail.append(
            f",drawtext=fontfile='{f}':text='{overlay[0]}':fontcolor=white:fontsize={int(h*0.026)}:"
            f"x=(w-text_w)/2:y=h-{int(h*0.085)}:alpha=0.92:shadowcolor=black@0.55:shadowx=0:shadowy=2"
        )
        f2 = font(False).replace(":", r"\:")
        tail.append(
            f",drawtext=fontfile='{f2}':text='{overlay[1]}':fontcolor=white@0.7:fontsize={int(h*0.017)}:"
            f"x=(w-text_w)/2:y=h-{int(h*0.048)}:shadowcolor=black@0.5:shadowx=0:shadowy=2"
        )
    tail.append(f",fade=t=in:st=0:d=0.8,fade=t=out:st={total-0.9:.2f}:d=0.9")

    graph = ";".join(parts) + f";[{cur}]format=yuv420p" + "".join(tail) + "[out]"
    cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", *inputs,
           "-filter_complex", graph, "-map", "[out]", "-an",
           "-c:v", "libx264", "-preset", "medium", "-crf", "21",
           "-pix_fmt", "yuv420p", "-movflags", "+faststart",
           os.path.join(VID, name)]
    print("building", name, "...")
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        print(r.stderr[-3000:])
        sys.exit(1)
    print("ok ->", name)


build("brewn-reel.mp4", REEL, W, H, CLIP, XF, ("BREWN CAFE", "VISHNUPURI  ·  KANPUR"))
build("hero-loop.mp4", HERO, 1920, 1080, 5.0, 1.2)

# posters
subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i",
                os.path.join(VID, "brewn-reel.mp4"), "-ss", "1.0", "-frames:v", "1",
                os.path.join(VID, "reel-poster.jpg")], check=True)
subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i",
                os.path.join(VID, "hero-loop.mp4"), "-ss", "1.0", "-frames:v", "1",
                os.path.join(VID, "hero-poster.jpg")], check=True)
print("done")
