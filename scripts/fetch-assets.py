from pathlib import Path
import json, urllib.request, urllib.parse
root=Path(__file__).resolve().parents[1]
manifest=json.loads((root/'references/assets.json').read_text())
out=root/'references'/'originals';out.mkdir(parents=True,exist_ok=True)
failed=[]
for name,url in manifest.items():
    if Path(name).name != name or urllib.parse.urlparse(url).hostname != 'musical-kitten-7207ee.netlify.app':
        raise ValueError('Unexpected asset source')
    try:
        with urllib.request.urlopen(url,timeout=30) as response:
            if not response.headers.get_content_type().startswith('image/'):
                raise ValueError('Not an image')
            payload=response.read(20_000_001)
            if len(payload)>20_000_000: raise ValueError('Asset too large')
        (out/name).write_bytes(payload)
        print('Fetched',name)
    except Exception as exc:
        print('Failed',name,exc);failed.append(name)
if failed: raise SystemExit('Missing assets: '+', '.join(failed))
