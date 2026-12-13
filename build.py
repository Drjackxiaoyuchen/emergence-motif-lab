from pathlib import Path

root = Path(__file__).parent
page = (root/'demo.html').read_text()
(root/'index.html').write_text(page.replace('/*MODEL*/', (root/'cycle.js').read_text()))
