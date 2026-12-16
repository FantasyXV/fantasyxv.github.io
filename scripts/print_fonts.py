"""Give Chromium fixed weight faces for small, searchable PDF subsets.

This optional print pass reads the same open fonts as the website. No
intermediate font file or local font installation is required.
"""

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from pathlib import Path
from io import BytesIO
from base64 import b64encode

families = [
    ("Manrope", "manrope", (475, 720)),
    ("Newsreader", "newsreader", (535,)),
    ("TC Text", "tc-reading", (455, 685)),
    ("TC Titles", "tc-headings", (600,)),
]
for family, stem, weights in families:
    for weight in weights:
        font = TTFont(Path("dist/fonts", stem + ".woff2"), recalcTimestamp=False)
        axes = {a.axisTag: a.defaultValue for a in font["fvar"].axes}
        axes["wght"] = weight
        instantiateVariableFont(font, axes, inplace=True)
        # Readers may cache faces by their embedded PostScript name.
        family_name = "Portfolio " + family
        subfamily = "Weight " + str(weight)
        for record in font["name"].names:
            name = {
                1: family_name, 2: subfamily, 4: family_name + " " + subfamily,
                6: family_name.replace(" ", "") + "-" + str(weight),
            }.get(record.nameID)
            if name:
                record.string = name.encode(record.getEncoding())
        stream = BytesIO()
        font.flavor = None
        font.save(stream)
        data = b64encode(stream.getvalue()).decode("ascii")
        coverage = "unicode-range:U+3000-9FFF,U+FF00-FFEF;" if family.startswith("TC ") else ""
        print(f"@font-face{{font-family:'{family}';font-weight:{weight};{coverage}src:url(data:font/ttf;base64,{data})}}")
