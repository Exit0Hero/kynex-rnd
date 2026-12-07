"""Fix 2.2 test input at 30 fps: every frame of a 15 fps Y4M written twice (same images, 30 Hz timing).
    python -I to30fps.py <in.y4m> <out.y4m>"""
import sys

def main(src, out):
    with open(src, "rb") as f, open(out, "wb") as o:
        header = f.readline()
        assert b" F15:1" in header, "expects a 15 fps Y4M"
        o.write(header.replace(b" F15:1", b" F30:1"))
        parts = dict((p[:1], p[1:]) for p in header.split()[1:])
        size = int(parts[b"W"]) * int(parts[b"H"]) * 3 // 2  # 4:2:0
        n = 0
        while True:
            tag = f.readline()
            if not tag:
                break
            data = f.read(size)
            for _ in range(2):
                o.write(tag)
                o.write(data)
            n += 1
    print({"frames_in": n, "frames_out": 2 * n})

if __name__ == "__main__":
    main(*sys.argv[1:])
