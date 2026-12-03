"""Lokal efterligning af Azure Static Web Apps-login og API'et – kun til test på egen computer.

  python -I azure/mock_server.py            (fra repoets rod)  ->  http://127.0.0.1:8766/

Serverer site/ som Azure ville, og svarer på /.auth/me, /.auth/login/aad (vælg en testbruger), /.auth/logout
og /api/forloeb + /api/hold med den rigtige api/kerne.py. Data ligger kun i hukommelsen og forsvinder ved stop.
Testbrugerne er opdigtede og findes ikke nogen steder.
"""
import base64, http.server, json, pathlib, sys, urllib.parse
ROD = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROD / 'api'))
import kerne

SITE = ROD / 'site'
MILJO = {'ALLOWED_DOMAINS': 'djh.dk', 'LAERERE': 'laerer@djh.dk'}
BRUGERE = {'elev1': ('elev1@djh.dk', 'Elev Et'), 'elev2': ('elev2@djh.dk', 'Elev To'),
           'laerer': ('laerer@djh.dk', 'Lærer Test'), 'fremmed': ('nogen@gmail.com', 'Fremmed konto')}
LAGER = kerne.HukommelsesLager()


def principal(navn):
    email = BRUGERE[navn][0]
    return {'identityProvider': 'aad', 'userId': 'mock-' + navn, 'userDetails': email, 'userRoles': ['anonymous', 'authenticated'], 'claims': [{'typ': 'name', 'val': BRUGERE[navn][1]}]}


class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=str(SITE), **k)

    def log_message(self, *a): pass

    def bruger(self):
        for del_ in (self.headers.get('Cookie') or '').split(';'):
            k, _, v = del_.strip().partition('=')
            if k == 'mockbruger' and v in BRUGERE: return v
        return None

    def svar(self, status, obj=None, typ='application/json', krop=None, hdr=()):
        b = krop if krop is not None else json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(status); self.send_header('Content-Type', typ + '; charset=utf-8'); self.send_header('Content-Length', str(len(b)))
        for k, v in hdr: self.send_header(k, v)
        self.end_headers(); self.wfile.write(b)

    def api(self, metode):
        u = urllib.parse.urlsplit(self.path); rute = u.path[len('/api/'):].strip('/')
        b = self.bruger()
        if not b: return self.svar(401, {'fejl': 'Ikke logget ind'})       # som allowedRoles i staticwebapp.config.json
        hdr = base64.b64encode(json.dumps(principal(b)).encode()).decode()
        n = int(self.headers.get('Content-Length') or 0)
        s, o = kerne.haandter(rute, metode, hdr, self.rfile.read(n) if n else b'', dict(urllib.parse.parse_qsl(u.query)), LAGER, MILJO)
        self.svar(s, o)

    def do_GET(self):
        u = urllib.parse.urlsplit(self.path); q = dict(urllib.parse.parse_qsl(u.query))
        if u.path == '/.auth/me':
            b = self.bruger(); return self.svar(200, {'clientPrincipal': principal(b) if b else None})
        if u.path == '/.auth/login/aad':
            hvem = q.get('mock')
            tilbage = q.get('post_login_redirect_uri') or '/'
            if hvem in BRUGERE:
                return self.svar(302, krop=b'', hdr=(('Set-Cookie', f'mockbruger={hvem}; Path=/; SameSite=Lax'), ('Location', tilbage)))
            links = ''.join(f'<li><a href="/.auth/login/aad?mock={k}&post_login_redirect_uri={urllib.parse.quote(tilbage)}">{v[1]} ({v[0]})</a></li>' for k, v in BRUGERE.items())
            return self.svar(200, typ='text/html', krop=f'<!doctype html><meta charset="utf-8"><title>Mock-login</title><body style="font-family:sans-serif;padding:20px"><h1>Mock-login (kun lokal test)</h1><p>På Azure kommer Microsofts login her.</p><ul>{links}</ul>'.encode())
        if u.path == '/.auth/logout':
            return self.svar(302, krop=b'', hdr=(('Set-Cookie', 'mockbruger=; Path=/; Max-Age=0'), ('Location', q.get('post_logout_redirect_uri') or '/')))
        if u.path.startswith('/api/'): return self.api('GET')
        if u.path.startswith('/laerer') and not self.bruger():
            return self.svar(302, krop=b'', hdr=(('Location', '/.auth/login/aad?post_login_redirect_uri=/laerer/'),))
        return super().do_GET()

    def do_PUT(self):
        if self.path.startswith('/api/'): return self.api('PUT')
        self.svar(405, {'fejl': 'nej'})

    def do_DELETE(self):
        if self.path.startswith('/api/'): return self.api('DELETE')
        self.svar(405, {'fejl': 'nej'})


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8766
    print(f'Mock af Azure Static Web Apps: http://127.0.0.1:{port}/  (Ctrl+C stopper)', flush=True)
    http.server.ThreadingHTTPServer(('127.0.0.1', port), H).serve_forever()
