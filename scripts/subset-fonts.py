"""Rebuilds the Latin Nebula Sans faces that styles/fonts.css prefers.

Needs fontTools with Brotli: `pip install fonttools brotli`, then
`python3 scripts/subset-fonts.py`.

Keeps the unicode range in styles/fonts.css and only the OpenType features a
browser applies by default, plus the numeral features the CSS asks for
(tabular-nums). Characters outside the range fall back to the full faces.

The Open Font License reserves the name "Nebula", so a modified face carries
its own family name.
"""
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

FONT_DIR = Path(__file__).resolve().parent.parent / "public/fonts/nebula-sans"
UNICODES = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20A0-20CF,U+2122,U+2190-21FF,U+2212,U+2215,U+FEFF,U+FFFD"
FEATURES = ["ccmp", "locl", "mark", "mkmk", "kern", "liga", "clig", "calt", "rlig", "rvrn", "case", "lnum", "pnum", "tnum"]
RENAMED_IDS = {1, 3, 4, 6, 16}

for weight in ["Book", "Medium", "Semibold", "Bold"]:
    font = TTFont(FONT_DIR / f"NebulaSans-{weight}.woff2")
    options = subset.Options()
    options.layout_features = FEATURES
    options.name_IDs = list(range(0, 18))
    # Without glyph names Chrome on macOS antialiases small text differently.
    options.glyph_names = True
    options.flavor = "woff2"
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=subset.parse_unicodes(UNICODES))
    subsetter.subset(font)
    for record in font["name"].names:
        if record.nameID in RENAMED_IDS:
            text = str(record).replace("Nebula Sans", "Prompt Info Sans Latin").replace("NebulaSans", "PromptInfoSansLatin")
            record.string = text
    font.flavor = "woff2"
    font.save(FONT_DIR / f"PromptInfoSansLatin-{weight}.woff2")
