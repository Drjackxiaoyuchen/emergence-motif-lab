from pathlib import Path
import json

root = Path(__file__).parent
template = (root/'demo.html').read_text()
clock = json.loads((root/'results/clocks.json').read_text())[0]
assert clock['delay']==34 and clock['readouts']['010']==[-6,-1]
(root/'index.html').write_text(template.replace('/*CLOCK*/',json.dumps(clock)+';')
                               .replace('/*MODEL*/',(root/'model.js').read_text()))
