import urllib.request, json, ssl, sys
url = 'https://zenodo.org/api/records/7307816/files'
ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE
req = urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0'})
try:
    with urllib.request.urlopen(req, timeout=30, context=ctx) as resp:
        data = resp.read().decode()
    parsed = json.loads(data)
    print('Parsed type:', type(parsed))
    if isinstance(parsed, dict):
        print('Dict keys:', list(parsed.keys()))
        if 'files' in parsed:
            print('files count:', len(parsed['files']))
    elif isinstance(parsed, list):
        print('List length:', len(parsed))
    else:
        print('Unexpected format')
except Exception as e:
    print('Error:', e)
