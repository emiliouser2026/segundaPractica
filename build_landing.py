from pathlib import Path


output = Path("docs")
output.mkdir(parents=True, exist_ok=True)
(output / "index.html").write_bytes(Path("index.html").read_bytes())
(output / "app.js").write_bytes(Path("app.js").read_bytes())
