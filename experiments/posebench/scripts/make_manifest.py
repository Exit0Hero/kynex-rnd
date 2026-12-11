"""Model-independent still windows (pixel motion energy) + SHA-256 per clip -> stills.json and MANIFEST_PROPOSED.json.
Still windows are picked from the decoded video only (no model output), so they are the same for every model."""
import sys, os, json, hashlib
import numpy as np, cv2
sys.path.insert(0, os.path.dirname(__file__))
from common import clip_list, read_frames, guard, ALLOWED, SEALED, W, H

WIN = 15      # 1 s at 15 fps
NWIN = 3      # up to 3 non-overlapping lowest-motion windows per clip
EDGE = 5      # ignore first/last 5 frames (encoder start-up, cut-off)

def sha256(p):
    guard(p)
    h = hashlib.sha256()
    with open(p, "rb") as fh:
        for b in iter(lambda: fh.read(1 << 20), b""): h.update(b)
    return h.hexdigest()

def still_windows(path):
    prev = None; e = []; n = 0
    for i, t, bgr in read_frames(path):
        g = cv2.resize(cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY), (90, 160), interpolation=cv2.INTER_AREA).astype(np.float32)
        g = cv2.GaussianBlur(g, (3, 3), 0)
        e.append(0.0 if prev is None else float(np.mean(np.abs(g - prev))))
        prev = g; n += 1
    e = np.array(e)
    # window score = mean motion energy of the frame differences inside [s, s+WIN)
    cand = [(float(e[s+1:s+WIN].mean()), s) for s in range(EDGE, n - EDGE - WIN + 1)]
    cand.sort(); chosen = []
    for sc, s in cand:
        if all(abs(s - c[1]) >= WIN for c in chosen): chosen.append((sc, s))
        if len(chosen) == NWIN: break
    return n, [{"start": s, "end": s + WIN, "motion": round(sc, 4)} for sc, s in sorted(chosen, key=lambda x: x[1])], round(float(np.median(e[1:])), 4)

if __name__ == "__main__":
    clips = []
    for c in clip_list():
        n, wins, med = still_windows(c["path"])
        clips.append({"name": c["name"], "subject": c["subj"], "form": c["form"], "view": c["view"],
                      "file": os.path.basename(c["path"]), "sha256": sha256(c["path"]), "n_frames": n,
                      "frame_indices": f"0..{n-1} (all frames; source is 15 fps)", "still_windows": wins,
                      "clip_median_motion": med})
        print(c["name"], n, wins, flush=True)
    json.dump(clips, open("D:/dev/posebench/stills.json", "w"), indent=1)
