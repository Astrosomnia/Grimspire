#!/usr/bin/env python3
"""Pack art/ascent/ (Effigy rigs, role glyphs, reliquary card art) into index.html.

Writes one line between the ASCENT_ART markers:
  const ASCENT_ART={effigies:{role:{scale,joints,farHip,farShoulder,parts:{name:{pivot,end,body,cloth,emission}}}},glyphs:{...},cards:{...}};
Images are inlined as PNG data URLs. Run after ChatGPT delivers new art, then `python3 tools/build.py debug`.
"""
import base64, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
ART = ROOT / "art" / "ascent"
START, END = "/*ASCENT_ART*/", "/*END_ASCENT_ART*/"


def uri(p: pathlib.Path) -> str:
    return "data:image/png;base64," + base64.b64encode(p.read_bytes()).decode()


def pack() -> dict:
    eff = {}
    for d in sorted((ART / "effigies").iterdir()):
        if not d.is_dir():
            continue
        rig = json.loads((d / "rig.json").read_text())
        parts = {}
        for name, p in rig["parts"].items():
            q = {"pivot": p["pivot"]}
            if p.get("end"):
                q["end"] = p["end"]
            for layer in ("body", "cloth", "emission"):
                if p.get(layer):
                    q[layer] = uri(d / p[layer])
            parts[name] = q
        eff[rig["role"]] = {k: rig[k] for k in ("scale", "origin", "joints", "farHip", "farShoulder")} | {"parts": parts}
    glyphs = {g.stem[6:]: uri(g) for g in sorted((ART / "effigies").glob("glyph-*.png"))}
    C = ART / "cards"
    spec = json.loads((C / "cards.json").read_text())
    cards = {
        "spec": spec,
        "frames": {r: uri(C / f"frame-{r}.png") for r in ("common", "rare", "epic", "legendary")},
        "badges": {b: uri(C / f"badge-{b}.png") for b in spec["badges"]},
        "lancet": {"glass": uri(C / "lancet-glass.png"), "lead": uri(C / "lancet-lead.png"),
                   "roseGlass": uri(C / "lancet-rose-glass.png"), "roseLead": uri(C / "lancet-rose-lead.png")},
    }
    return {"effigies": eff, "glyphs": glyphs, "cards": cards}


def main():
    idx = ROOT / "index.html"
    s = idx.read_text()
    line = f"{START}const ASCENT_ART={json.dumps(pack(), separators=(',', ':'))};{END}"
    if START in s:
        s = re.sub(re.escape(START) + r".*?" + re.escape(END), lambda m: line, s, count=1, flags=re.S)
    else:
        anchor = "function drawRisen(t){"
        assert anchor in s
        s = s.replace(anchor, line + "\n" + anchor, 1)
    idx.write_text(s)
    print(f"packed art/ascent into index.html ({len(line)//1024} KB)")


if __name__ == "__main__":
    main()
