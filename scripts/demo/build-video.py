#!/usr/bin/env python3
"""Builds docs/demo/demo.mp4 from one screen recording, its voiceover take,
and a closing architecture section (slides plus its own short take).

  python3 scripts/demo/build-video.py <rec-dir with raw.webm + events.json> <voiceover.mp3> \
      <slides-dir with step1-4.png> <tech-voiceover.mp3> [out.mp4]

Each scene of the recording is matched to one paragraph of the voiceover:
waits (model replies, page loads) are cut down to a blink, the action is sped
up if it runs longer than the line, and the scene ends on a held result while
the line finishes. The architecture slides (scripts/demo/tech-slides.mjs) then
step through one line each. Captions come from the same timings.
"""
import json, subprocess, sys, re
REC, VO, SLIDES, TECH_VO = sys.argv[1].rstrip("/"), sys.argv[2], sys.argv[3].rstrip("/"), sys.argv[4]
OUT = sys.argv[5] if len(sys.argv) > 5 else "docs/demo/demo.mp4"
CAP = OUT.rsplit("/", 1)[0] + "/captions"

# Voiceover paragraphs (start, end in the take) and their caption sentences
# (start, end, text). Times found with ffmpeg silencedetect on the take.
LINES = [
 ("home", 0.00, 4.94, [(0.00, 4.94, "This is a working copy of the Greedy Adventures homepage,|with an AI booking assistant built in.")]),
 ("first", 6.15, 12.78, [(6.15, 8.35, "A first-time skydiver asks where to start."), (8.86, 12.78, "It suggests tandem jumps first,|with the real price from each package page.")]),
 ("general", 13.79, 18.13, [(13.79, 18.13, "General questions get a real answer too,|like what freefall actually feels like.")]),
 ("packages", 19.21, 23.58, [(19.21, 23.58, "Package cards show what's included,|and the price per person, in the site's own currency.")]),
 ("media", 24.66, 27.55, [(24.66, 27.55, "Photos and videos from the site|open right inside the chat.")]),
 ("booking", 28.49, 35.76, [(28.49, 30.04, "Book this opens a booking card."), (30.57, 34.28, "Pick a date and the number of people,|then add a name and a WhatsApp number."), (34.75, 35.76, "Nothing is saved yet.")]),
 ("confirm", 36.73, 40.30, [(36.73, 40.30, "Only when they press Confirm is the request stored,|with a reference number.")]),
 ("handoff", 41.34, 49.89, [(41.34, 46.68, "When the site has no answer, like parking at the dropzone,|the assistant says so, and offers a call back."), (47.24, 49.89, "The customer can also mark the answer as not helpful.")]),
 ("embed", 50.89, 55.39, [(50.89, 55.39, "On any other website, one script tag|adds the same assistant as a floating button.")]),
 ("admin", 56.41, 64.20, [(56.41, 58.71, "The team signs in to a private admin page."), (59.20, 64.20, "Booking requests and call backs are listed newest first,|and each table downloads as a spreadsheet.")]),
 ("notify", 65.18, 69.64, [(65.18, 69.64, "Under Notifications, the team sets one email address,|and can send a test email.")]),
 ("inbox", 70.64, 77.35, [(70.64, 77.35, "From then on, every new lead lands in that inbox within seconds,|with the key details and a link back to the admin page.")]),
 ("teach", 78.39, 85.13, [(78.39, 81.73, "Questions the assistant couldn't answer|wait under Needs an answer."), (82.30, 85.13, "Write the right answer once,|and it's used from the next question.")]),
 ("pkgs", 86.00, 91.79, [(86.00, 87.66, "Packages can be edited here too."), (88.20, 91.79, "Pokhara Deluxe goes from $750 to $799.")]),
 ("docs", 92.61, 102.02, [(92.61, 97.45, "The team can also upload guides and policies,|as PDF, Word or text files."), (98.00, 102.02, "Each one is indexed for search,|and suggested answers are drafted for approval.")]),
 ("after", 102.96, 107.32, [(102.96, 107.32, "Back in the chat, the parking question now gets|the team's answer, and the new price.")]),
 ("rag", 108.10, 112.71, [(108.10, 112.71, "And a question only the uploaded guide covers is answered from it,|with the source shown underneath.")]),
 ("outro", 113.80, 116.51, [(113.80, 116.51, "Grounded answers, nothing saved without Confirm,|and a team that can teach it.")]),
]
# Closing section: one slide per line of the tech take (word timings from the generation).
TECH = [
 ("step1", 0.00, 11.84, [(0.00, 11.84, "The page, or the widget on any site, sends each message|to one Next.js route on Vercel,|where the AI SDK streams the reply from GPT-4.1 mini.")]),
 ("step2", 13.28, 21.00, [(13.28, 21.00, "Every answer is grounded first: the package catalog,|the team's approved answers,|and hybrid document search with pgvector.")]),
 ("step3", 21.60, 29.68, [(21.60, 29.68, "Bookings, call backs, feedback and documents live in Supabase,|with the admin panel, lead emails|and a daily keep-alive job on top.")]),
 ("step4", 30.72, 38.00, [(30.72, 38.00, "Built with Next.js, TypeScript, Tailwind,|the AI SDK, OpenAI, Supabase and Vercel.")]),
]
# Where the slow zoom on each held result points (x, y in the 1280x800 frame).
FOCUS = {"home": (640, 330), "first": (1170, 420), "general": (1170, 420), "packages": (1170, 400), "media": (1170, 430),
         "booking": (1170, 450), "confirm": (1170, 400), "handoff": (1170, 470), "embed": (1060, 480), "admin": (900, 560),
         "notify": (640, 640), "inbox": (800, 380), "teach": (500, 520), "pkgs": (420, 420), "docs": (640, 560),
         "after": (1170, 500), "rag": (1170, 560), "outro": (640, 330)}
TOP = {"notify"}  # scenes whose captions go top-left, so they don't hide the result
GAP, MIN_HOLD, MAX_SPEED, KEEP, TAIL, BREATH = 1.1, 1.2, 2.2, 0.45, 1.8, 0.5

# EMBED_REC (optional): a separate take of the embed scene (scripts/demo/record-embed.mjs),
# used in place of the one in the main recording.
import os
EMBED_REC = os.environ.get("EMBED_REC", "").rstrip("/")
RECS = [REC] + ([EMBED_REC] if EMBED_REC else [])
scenes = {}
for src, rec in enumerate(RECS):
    ev = json.load(open(f"{rec}/events.json"))
    for i, e in enumerate(ev):
        if e["type"] != "scene" or (src == 0 and EMBED_REC and e["name"] == "embed"): continue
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
        scenes[e["name"]] = (pieces, h, hold_end, src)

segs, caps, audio, t, voice_end = [], [], [], 0.0, -9.0
for k, (name, a0, a1, sents) in enumerate(LINES):
    pieces, h, hold_end, src = scenes[name]
    start = max(t + 0.15, voice_end + BREATH)          # when this line starts on the video timeline
    need = (start - t) + (a1 - a0) + GAP
    A = sum(b - a for a, b in pieces)
    speed = 1.0 if A <= 1.6 * need else min(MAX_SPEED, A / need)   # speed up only very long actions
    hold = min(hold_end - h, max(MIN_HOLD, need - A / speed))
    for a, b in pieces: segs.append((src, a, b, speed, None))
    segs.append((src, h, h + hold, 1.0, FOCUS[name]))
    audio.append((a0, a1, start)); voice_end = start + (a1 - a0)
    for s0, s1, text in sents: caps.append((start + s0 - a0, start + s1 - a0, text, "CapTop" if name in TOP else "Cap"))
    scene_len = A / speed + hold
    print(f"{name:9s} line {a1 - a0:5.2f}s at {start:6.2f}  scene {scene_len:5.2f}s at {t:6.2f}  speed {speed:.2f}")
    t += scene_len
if voice_end > t: print("warning: voice runs past the video")

# Closing section: slides cut on each tech line, its take starts LEAD after the demo ends.
LEAD, tech_at = 0.5, t + 0.5
slides = []
for k, (name, a0, a1, sents) in enumerate(TECH):
    s0 = t if k == 0 else tech_at + a0 - 0.15
    s1 = tech_at + TECH[k + 1][1] - 0.15 if k + 1 < len(TECH) else tech_at + a1 + TAIL
    slides.append((name, s0, s1))
    for c0, c1, text in sents: caps.append((tech_at + c0, tech_at + c1, text, "Cap"))
    print(f"{name:9s} line {a1 - a0:5.2f}s at {tech_at + a0:6.2f}  slide {s1 - s0:5.2f}s at {s0:6.2f}")
DUR = slides[-1][2]
print(f"demo {t:.1f} s + architecture {DUR - t:.1f} s = {DUR:.1f} s")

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

def seg(i, src, a, b, sp, focus):
    base = f"[{vin[src]}:v]trim=start={a:.3f}:end={b:.3f},setpts=(PTS-STARTPTS)/{sp:.4f},fps=30"
    if not focus: return base + f",setsar=1[v{i}];"
    cx, cy = focus  # zoom from 1.0 to about 1.05 over the hold, on a 2x frame so it stays smooth
    return (base + f",scale=2560:1600,zoompan=z='1+0.00035*on':x='max(0,min(iw-iw/zoom,{2 * cx}-iw/zoom/2))'"
            f":y='max(0,min(ih-ih/zoom,{2 * cy}-ih/zoom/2))':d=1:s=1280x800:fps=30,setsar=1[v{i}];")
vin = [0] + [3 + len(slides) + k for k in range(len(RECS) - 1)]  # ffmpeg input index per recording
fc = "".join(seg(i, *x) for i, x in enumerate(segs))
for k, (name, s0, s1) in enumerate(slides):  # inputs 3.. are the slide PNGs (2x), shown still
    fade = ",fade=t=in:d=0.35:color=white" if k == 0 else ""
    fc += f"[{3 + k}:v]scale=1280:800,fps=30,setsar=1,trim=duration={s1 - s0:.3f}{fade}[s{k}];"
fc += "".join(f"[v{i}]" for i in range(len(segs))) + "".join(f"[s{k}]" for k in range(len(slides))) + f"concat=n={len(segs) + len(slides)}:v=1:a=0,ass={CAP}.ass,fade=t=in:d=0.4,fade=t=out:st={DUR - 0.8:.2f}:d=0.8[vout];"
for i, (a0, a1, at) in enumerate(audio):
    d = int(at * 1000)
    fc += f"[1:a]atrim={a0:.3f}:{a1 + 0.08:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={a1 - a0:.3f}:d=0.06,adelay={d}|{d}[a{i}];"
d = int(tech_at * 1000)
fc += f"[2:a]atrim=0:{TECH[-1][2] + 0.1:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,adelay={d}|{d}[at];"
fc += "".join(f"[a{i}]" for i in range(len(audio))) + f"[at]amix=inputs={len(audio) + 1}:normalize=0,apad=whole_dur={DUR:.3f},loudnorm=I=-16:TP=-1.5:LRA=11[aout]"
slide_in = [x for name, _, _ in slides for x in ("-loop", "1", "-i", f"{SLIDES}/{name}.png")]
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{REC}/raw.webm", "-i", VO, "-i", TECH_VO, *slide_in, *[x for r in RECS[1:] for x in ("-i", f"{r}/raw.webm")], "-filter_complex", fc,
                "-map", "[vout]", "-map", "[aout]", "-t", f"{DUR:.3f}", "-c:v", "libx264", "-preset", "slow", "-crf", "22",
                "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", OUT], check=True)
print(f"wrote {OUT} ({DUR:.1f} s), {CAP}.ass, {CAP}.srt")
