from pathlib import Path


source = Path("index.html")
output = Path("docs/index.html")
output.parent.mkdir(parents=True, exist_ok=True)
output.write_text(source.read_text(encoding="utf-8"), encoding="utf-8")
