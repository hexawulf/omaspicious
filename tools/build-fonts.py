"""Builds fonts/*.otf: Noto Serif Bold with only the characters the plugin shows large.

Usage: python3 tools/build-fonts.py <directory with NotoSerifTC-Bold.otf and NotoSerifSC-Bold.otf>
Needs fonttools. Source: https://github.com/notofonts/noto-cjk, folder Serif/SubsetOTF, SIL OFL 1.1.
"""
import pathlib
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

root = pathlib.Path(__file__).resolve().parent.parent
source = pathlib.Path(sys.argv[1])
text = "".join((root / "engine" / f"{name}.js").read_text(encoding="utf-8") for name in ("Glossary", "Festivals"))
text += "".join(path.read_text(encoding="utf-8") for path in sorted((root / "i18n").glob("*.json")))
chars = {ord(c) for c in text if ord(c) > 0x7F} | set(range(0x20, 0x7F)) | {ord(c) for c in "年月日時时吉凶沖冲宜忌屬属休班閏闰ÄÖÜäöüß–’　"}

for region in ("TC", "SC"):
    options = subset.Options(name_IDs=["*"], notdef_outline=True, layout_features=["kern", "vert", "vrt2", "locl"], hinting=False)
    font = subset.load_font(str(source / f"NotoSerif{region}-Bold.otf"), options)
    tool = subset.Subsetter(options)
    tool.populate(unicodes=chars)
    tool.subset(font)
    out = root / "fonts" / f"NotoSerif{region}-Bold-subset.otf"
    subset.save_font(font, str(out), options)
    have = set(TTFont(out).getBestCmap())
    missing = "".join(chr(c) for c in sorted(chars - have))
    print(f"{out.name}: {out.stat().st_size / 1024:.0f} KB, {len(have)} characters, missing: {missing or 'none'}")
