import fitz  # PyMuPDF

pdf_pfad = "nba-analytics.pdf"
dateinamen = [
    "screenshot1-ranking.png",
    "screenshot2-scatter.png",
    "screenshot3-homeaway.png",
    "screenshot4-trend.png",
]

doc = fitz.open(pdf_pfad)

for i, seite in enumerate(doc):
  # dpi=300 sorgt für gestochen scharfe Auflösung ohne Qualitätsverlust
  pix = seite.get_pixmap(dpi=300)
  pix.save(dateinamen[i])

print("Alle 4 PNG-Dateien wurden erfolgreich gespeichert!")
