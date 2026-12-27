from pathlib import Path
from base64 import b64encode
import json
base=Path(__file__).resolve().parent
dest=base.parent/'codigo37/app/datos/muestras61.json'
dest.write_text(json.dumps({p.name:b64encode(p.read_bytes()).decode('ascii') for p in sorted((base/'escenas').iterdir()) if p.suffix in {'.png','.html','.txt'}},separators=(',',':'))+'\n')
