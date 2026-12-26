"""One self-contained HTML file of the course (opens by double click, no internet).   python3 bundle.py out.html"""
import base64, json, pathlib, re, sys
R = pathlib.Path(__file__).resolve().parent.parent; b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
h = (R/'index.html').read_text(); css = (R/'css/app.css').read_text().replace('../../fonts/readex.woff2', 'data:font/woff2;base64,' + b64(R.parent/'fonts/readex.woff2'))
h = re.sub(r'<link rel="(manifest|icon|apple-touch-icon)"[^>]*>', '', h).replace('<link rel="stylesheet" href="css/app.css">', f'<style>{css}</style>')
inl = {p.name: 'data:application/octet-stream;base64,' + b64(p) for p in sorted((R/'files').iterdir())}
h = h.replace('<script src="js/house.js">', f'<script>window.INLINE={json.dumps(inl)}</script><script src="js/house.js">', 1)
h = re.sub(r'<script src="(js/[a-z]+\.js)"></script>', lambda m: '<script>' + (R/m[1]).read_text().replace('</script', '<\\/script') + '</script>', h)
pathlib.Path(sys.argv[1]).write_text(h)
