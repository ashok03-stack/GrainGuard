import urllib.request, json, ssl, sys
url='https://zenodo.org/api/records/7307816/files'
ctx=ssl.create_default_context()
ctx.check_hostname=False
ctx.verify_mode=ssl.CERT_NONE
req=urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0'})
try:
    with urllib.request.urlopen(req, timeout=30, context=ctx) as resp:
        data=resp.read().decode()
    with open(r'C:\Users\as\OneDrive\Desktop\AI crop\ai-service\datasets\downloads\zenodo_raw.json','w',encoding='utf-8') as f:
        f.write(data)
    parsed=json.loads(data)
    print('Parsed type:',type(parsed))
    if isinstance(parsed, dict):
        print('Keys:',list(parsed.keys()))
        if 'files' in parsed:
            print('files count', len(parsed['files']))
            first=parsed['files'][0]
            print('first entry keys', list(first.keys()))
    elif isinstance(parsed, list):
        print('List length', len(parsed))
        if parsed:
            print('first entry keys', list(parsed[0].keys()))
except Exception as e:
    print('Error:', e)
