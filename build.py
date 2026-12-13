from pathlib import Path

root = Path(__file__).parent
page = (root/'demo.html').read_text()
(root/'index.html').write_text(page.replace('/*MODEL*/', (root/'cycle.js').read_text()))

styles = page.split('<style>')[1].split('</style>')[0]
mining = (root/'mining-template.html').read_text()
(root/'mining.html').write_text(mining.replace('/*STYLE*/', styles)
    .replace('/*ENGINE*/', (root/'perturb.js').read_text())
    .replace('/*DATA*/', (root/'results/damage.json').read_text().strip()+';'))

(root/'civilization.html').write_text((root/'civilization-template.html').read_text()
    .replace('/*WORLDS*/', (root/'worlds.js').read_text()))
