"""Management API for this installation. Credentials remain inside credentials/."""
from pathlib import Path
import json, urllib.request, urllib.error, re

ROOT = Path(__file__).resolve().parents[1]
OLD_PROJECT = 'cprluwubsbishqwexlso'

def request(method, path, body=None, timeout=45):
    token = (ROOT/'credentials/supabase-cli/access-token').read_text().strip()
    if '/projects/'+OLD_PROJECT in path:
        raise RuntimeError('The original project cannot be modified by this setup.')
    data = None if body is None else json.dumps(body).encode()
    req = urllib.request.Request('https://api.supabase.com'+path, data=data,
        headers={'Authorization':'Bearer '+token,'Content-Type':'application/json'}, method=method)
    try:
        with urllib.request.urlopen(req,timeout=timeout) as response:
            raw=response.read()
            return json.loads(raw) if raw else None
    except urllib.error.HTTPError as error:
        raw=error.read().decode('utf8','replace')
        try: message=json.loads(raw).get('message', 'Management API rejected request')
        except (ValueError,AttributeError): message='Management API rejected request'
        message=re.sub(r'(?:sbp_|sb_secret_|eyJ)[A-Za-z0-9._-]+','[hidden]',str(message))
        raise RuntimeError(f'HTTP {error.code}: {message}') from None

def project_ref():
    ref=json.loads((ROOT/'supabase/project.json').read_text()).get('ref')
    if not ref or ref == OLD_PROJECT: raise RuntimeError('A NEW project is required.')
    return ref
