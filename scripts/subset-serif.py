"""Builds the display serif faces that styles/fonts.css loads for headlines.

Needs fontTools with Brotli: `pip install fonttools brotli`. Download the
Newsreader variable fonts (OFL, no reserved font name) from
https://github.com/google/fonts/tree/main/ofl/newsreader or the
@fontsource-variable/newsreader package, then run:

    python3 scripts/subset-serif.py path/to/newsreader-latin-opsz-normal.woff2 path/to/newsreader-latin-opsz-italic.woff2

Each face is pinned to a 36pt optical size and weight 440 so a headline needs
one small static file instead of a 130 KB variable font.
"""
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

OUT_DIR = Path(__file__).resolve().parent.parent / "public/fonts/newsreader"
UNICODES = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20A0-20CF,U+2122,U+2190-21FF,U+2212,U+2215,U+FEFF,U+FFFD"
FEATURES = ["ccmp", "locl", "mark", "mkmk", "kern", "liga", "clig", "calt", "rlig", "rvrn", "case", "lnum", "pnum", "tnum", "onum"]
RENAMED_IDS = {1, 3, 4, 6, 16}

for source, name in zip(sys.argv[1:3], ["Display", "DisplayItalic"]):
    font = instancer.instantiateVariableFont(TTFont(source), {"opsz": 36, "wght": 440})
    options = subset.Options()
    options.layout_features = FEATURES
    options.name_IDs = list(range(0, 18))
    options.glyph_names = True
    options.flavor = "woff2"
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=subset.parse_unicodes(UNICODES))
    subsetter.subset(font)
    for record in font["name"].names:
        if record.nameID in RENAMED_IDS:
            record.string = str(record).replace("Newsreader", "Prompt Info Serif Latin")
    font.flavor = "woff2"
    font.save(OUT_DIR / f"PromptInfoSerifLatin-{name}.woff2")
