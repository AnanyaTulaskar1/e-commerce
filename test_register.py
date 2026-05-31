import json
from urllib.request import Request, urlopen
from urllib.error import HTTPError

url = 'http://localhost:5000/api/auth/register'
body = json.dumps({
    'name': 'test',
    'email': 'testuser123@example.com',
    'password': 'testpass123'
}).encode('utf-8')
req = Request(url, data=body, headers={'Content-Type': 'application/json'})
try:
    with urlopen(req, timeout=10) as resp:
        print(resp.status)
        print(resp.read().decode('utf-8'))
except HTTPError as e:
    print('ERROR', e.code)
    print(e.read().decode('utf-8'))
except Exception as e:
    print('EXCEPTION', e)
