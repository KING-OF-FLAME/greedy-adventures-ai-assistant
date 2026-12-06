#!/usr/bin/env python3
"""Builds docs/demo/demo.mp4 from one screen recording and one voiceover take.

  python3 scripts/demo/build-video.py <rec-dir with raw.webm + events.json> <voiceover.mp3> [out.mp4]

Each scene of the recording is matched to one paragraph of the voiceover:
waits (model replies, page loads) are cut down to a blink, the action is sped
up if it runs longer than the line, and the scene ends on a held result while
the line finishes. Captions come from the same timings.
"""
import json, subprocess, sys, re
REC, VO = sys.argv[1].rstrip("/"), sys.argv[2]
OUT = sys.argv[3] if len(sys.argv) > 3 else "docs/demo/demo.mp4"
CAP = OUT.rsplit("/", 1)[0] + "/captions"

# Voiceover paragraphs (start, end in the take) and their caption sentences
# (start, end, text). Times found with ffmpeg silencedetect on the take.
LINES = [
 ("home", 0.06, 7.49, [(0.06, 4.73, "This is a working copy of the Greedy Adventures homepage,|with a booking assistant built in."), (5.24, 7.49, "Every answer comes from the site's own data.")]),
 ("first", 9.01, 16.50, [(9.01, 11.34, "A first-time skydiver asks where to start."), (11.94, 16.50, "The assistant suggests tandem jumps first,|with the real price from each package page.")]),
 ("packages", 17.62, 24.34, [(17.62, 20.21, "Asking for the Pokhara packages brings up cards:"), (20.61, 24.34, "what's included, and the price per person,|in the site's own currency.")]),
 ("media", 25.50, 29.85, [(25.50, 26.39, "Want to see it first?"), (26.91, 29.85, "Photos and videos from the site|open right inside the chat.")]),
 ("booking", 30.91, 38.48, [(30.91, 32.73, "Book this opens a booking card."), (33.24, 37.08, "Pick a date and the number of people,|then add a name and a WhatsApp number."), (37.49, 38.48, "Nothing is saved yet.")]),
 ("confirm", 39.58, 43.32, [(39.58, 43.32, "Only when they press Confirm is the request stored,|with a reference number.")]),
 ("handoff", 44.43, 52.63, [(44.43, 46.93, "When the site has no answer, like the age limit,"), (47.33, 50.21, "the assistant says so honestly,|and offers a call back."), (50.76, 52.63, "Leave a number, and it's saved for the team.")]),
 ("embed", 53.67, 58.22, [(53.67, 58.22, "On any other website, one script tag|adds the same assistant as a floating button.")]),
 ("admin", 59.34, 69.34, [(59.34, 61.70, "The team signs in to a private admin page."), (62.19, 66.80, "Booking requests and call backs are listed newest first,|with WhatsApp and phone links,"), (67.16, 69.34, "and each table downloads as a spreadsheet.")]),
 ("notify", 70.31, 75.62, [(70.31, 75.62, "Under Notifications, the team sets|one email address for new leads,|and can send a test email.")]),
 ("inbox", 76.66, 84.54, [(76.66, 84.54, "From then on, every booking and call back|also lands in that inbox within seconds,|with the key details|and a link back to the admin page.")]),
 ("outro", 85.48, 90.51, [(85.48, 90.51, "Grounded answers, nothing saved without Confirm,|and every lead reaches the team.")]),
]
# Where the slow zoom on each held result points (x, y in the 1280x800 frame).
FOCUS = {"home": (640, 330), "first": (1170, 420), "packages": (1170, 400), "media": (1170, 430), "booking": (1170, 450),
         "confirm": (1170, 400), "handoff": (1170, 470), "embed": (1150, 520), "admin": (900, 560), "notify": (640, 640),
         "inbox": (800, 380), "outro": (640, 330)}
TOP = {"notify"}  # scenes whose captions go top-left, so they don't hide the result
GAP, MIN_HOLD, MAX_SPEED, KEEP, TAIL, BREATH = 1.1, 1.2, 2.2, 0.45, 1.8, 0.5

ev = json.load(open(f"{REC}/events.json"))
scenes = {}
for i, e in enumerate(ev):
    if e["type"] != "scene": continue
    j = next(j for j in range(i + 1, len(ev)) if ev[j]["type"] in ("scene", "end"))
    nxt, body = ev[j]["t"], ev[i + 1:j]
    h = next(x["t"] for x in body if x["type"] == "hold")
    after = [x["t"] for x in body if x["type"] == "wait" and x["t"] >= h]
    hold_end = after[0] if after else nxt
    # Action pieces: [start, hold] with each wait cut to KEEP at both ends.
    pieces, cur = [], e["t"]
    waits = [x for x in body if x["type"] in ("wait", "go") and x["t"] <= h]
    for w, g in zip(waits[::2], waits[1::2]):
        if g["t"] - w["t"] > 2 * KEEP + 0.2:
            pieces += [(cur, w["t"] + KEEP), (g["t"] - KEEP, g["t"])]; cur = g["t"]
    pieces.append((cur, h))
    scenes[e["name"]] = (pieces, h, hold_end)

segs, caps, audio, t, voice_end = [], [], [], 0.0, -9.0
for k, (name, a0, a1, sents) in enumerate(LINES):
    pieces, h, hold_end = scenes[name]
    start = max(t + 0.15, voice_end + BREATH)          # when this line starts on the video timeline
    need = (start - t) + (a1 - a0) + (TAIL if k == len(LINES) - 1 else GAP)
    A = sum(b - a for a, b in pieces)
    speed = 1.0 if A <= 1.6 * need else min(MAX_SPEED, A / need)   # speed up only very long actions
    hold = min(hold_end - h, max(MIN_HOLD, need - A / speed))
    for a, b in pieces: segs.append((a, b, speed, None))
    segs.append((h, h + hold, 1.0, FOCUS[name]))
    audio.append((a0, a1, start)); voice_end = start + (a1 - a0)
    for s0, s1, text in sents: caps.append((start + s0 - a0, start + s1 - a0, text, "CapTop" if name in TOP else "Cap"))
    scene_len = A / speed + hold
    print(f"{name:9s} line {a1 - a0:5.2f}s at {start:6.2f}  scene {scene_len:5.2f}s at {t:6.2f}  speed {speed:.2f}")
    t += scene_len
if voice_end > t: print("warning: voice runs past the video")
DUR = t

def chunks(s0, s1, text):
    """Caption lines are marked with | in the sentence; each is timed by its length."""
    out = text.split("|"); total, res, c = sum(len(x) for x in out), [], s0
    for x in out:
        d = (s1 - s0) * len(x) / total; res.append((c, c + d, x)); c += d
    return res

lines = [(a, b, x, st) for s0, s1, text, st in caps for a, b, x in chunks(s0, s1, text)]
lines = [(a, min(b + 0.25, lines[i + 1][0] - 0.02) if i + 1 < len(lines) else b + 0.25, x, st) for i, (a, b, x, st) in enumerate(lines)]
ts = lambda s, sep: f"{int(s // 3600):02d}:{int(s % 3600 // 60):02d}:{int(s % 60):02d}{sep}{int(round(s % 1 * 1000)) if sep == ',' else int(round(s % 1 * 100)):0{3 if sep == ',' else 2}d}"
assh = lambda s: f"{int(s // 3600)}:{int(s % 3600 // 60):02d}:{int(s % 60):02d}.{min(99, int(round(s % 1 * 100))):02d}"
with open(CAP + ".ass", "w") as f:
    f.write("[Script Info]\nScriptType: v4.00+\nPlayResX: 1280\nPlayResY: 800\n\n[V4+ Styles]\n"
            "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n"
            "Style: Cap,Inter,30,&H00FFFFFF,&H00FFFFFF,&H00111111,&H00111111,-1,0,0,0,100,100,0,0,3,14,0,1,64,480,56,1\n"
            "Style: CapTop,Inter,30,&H00FFFFFF,&H00FFFFFF,&H00111111,&H00111111,-1,0,0,0,100,100,0,0,3,14,0,7,64,480,56,1\n\n"
            "[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n")
    for a, b, x, st in lines: f.write(f"Dialogue: 0,{assh(a)},{assh(b)},{st},,0,0,0,,{x}\n")
with open(CAP + ".srt", "w") as f:
    for i, (a, b, x, _) in enumerate(lines, 1):
        f.write(f"{i}\n{ts(a, ',')} --> {ts(b, ',')}\n{x}\n\n")

def seg(i, a, b, sp, focus):
    base = f"[0:v]trim=start={a:.3f}:end={b:.3f},setpts=(PTS-STARTPTS)/{sp:.4f},fps=30"
    if not focus: return base + f",setsar=1[v{i}];"
    cx, cy = focus  # zoom from 1.0 to about 1.05 over the hold, on a 2x frame so it stays smooth
    return (base + f",scale=2560:1600,zoompan=z='1+0.00035*on':x='max(0,min(iw-iw/zoom,{2 * cx}-iw/zoom/2))'"
            f":y='max(0,min(ih-ih/zoom,{2 * cy}-ih/zoom/2))':d=1:s=1280x800:fps=30,setsar=1[v{i}];")
fc = "".join(seg(i, *x) for i, x in enumerate(segs))
fc += "".join(f"[v{i}]" for i in range(len(segs))) + f"concat=n={len(segs)}:v=1:a=0,ass={CAP}.ass,fade=t=in:d=0.4,fade=t=out:st={DUR - 0.8:.2f}:d=0.8[vout];"
for i, (a0, a1, at) in enumerate(audio):
    d = int(at * 1000)
    fc += f"[1:a]atrim={a0:.3f}:{a1 + 0.08:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={a1 - a0:.3f}:d=0.06,adelay={d}|{d}[a{i}];"
fc += "".join(f"[a{i}]" for i in range(len(audio))) + f"amix=inputs={len(audio)}:normalize=0,apad=whole_dur={DUR:.3f}[aout]"
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{REC}/raw.webm", "-i", VO, "-filter_complex", fc,
                "-map", "[vout]", "-map", "[aout]", "-t", f"{DUR:.3f}", "-c:v", "libx264", "-preset", "slow", "-crf", "22",
                "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", OUT], check=True)
print(f"wrote {OUT} ({DUR:.1f} s), {CAP}.ass, {CAP}.srt")
