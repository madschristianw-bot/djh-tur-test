"""Kernen i login-API'et: hvem er brugeren, flet forløb, gem og hent.

Ren Python uden Azure-pakker, så den kan testes lokalt (test_kerne.py) og bruges af mock-serveren
(azure/mock_server.py). function_app.py er kun et tyndt lag, der kobler den til Azure Functions og Table Storage.

Azure Static Web Apps sætter headeren «x-ms-client-principal» (base64-JSON) på alle kald til /api,
når brugeren er logget ind. Den kan ikke sættes udefra – platformen fjerner den fra indkommende kald.
"""
import base64, json, datetime

MAKS_DATA = 60_000          # Table Storage tillader 64 KB pr. tekstfelt
ANLAEG_STD = 'co2-rack'


class Fejl(Exception):
    def __init__(self, status, besked):
        super().__init__(besked); self.status, self.besked = status, besked


def bruger(header, miljo):
    """Læser x-ms-client-principal. Giver {id, email, roller, laerer} eller kaster Fejl(401/403)."""
    if not header:
        raise Fejl(401, 'Ikke logget ind')
    try:
        p = json.loads(base64.b64decode(header).decode('utf8'))
    except Exception:
        raise Fejl(401, 'Ugyldig login-header')
    uid, email = str(p.get('userId') or ''), str(p.get('userDetails') or '').strip().lower()
    roller = [str(r) for r in (p.get('userRoles') or [])]
    if not uid or 'authenticated' not in roller:
        raise Fejl(401, 'Ikke logget ind')
    domaener = [d.strip().lower().lstrip('@') for d in (miljo.get('ALLOWED_DOMAINS') or '').split(',') if d.strip()]
    if domaener and email.rsplit('@', 1)[-1] not in domaener:
        raise Fejl(403, 'Kontoen hører ikke til skolen. Log ind med din skolekonto.')
    laerere = [e.strip().lower() for e in (miljo.get('LAERERE') or '').split(',') if e.strip()]
    return {'id': uid, 'email': email, 'roller': roller, 'laerer': 'laerer' in roller or email in laerere}


def flet(a, b):
    """Fletter to forløb (fx serverens og browserens), så intet arbejde går tabt.
    opgaveTrin: højeste trin · missioner: begge, tidligste dato · quiz og spm: den med flest forsøg · andet: b vinder."""
    a, b = (a if isinstance(a, dict) else {}), (b if isinstance(b, dict) else {})
    ud = dict(a); ud.update(b)
    t = dict(a.get('opgaveTrin') or {})
    for k, v in (b.get('opgaveTrin') or {}).items():
        if isinstance(v, (int, float)): t[k] = max(v, t.get(k, 0) if isinstance(t.get(k), (int, float)) else 0)
    m = dict(a.get('missioner') or {})
    for k, v in (b.get('missioner') or {}).items():
        m[k] = min(v, m[k]) if k in m and isinstance(v, str) and isinstance(m[k], str) else v
    q = dict(a.get('quiz') or {})
    for k, v in (b.get('quiz') or {}).items():
        if isinstance(v, dict) and (k not in q or (v.get('forsoeg') or 0) >= (q[k].get('forsoeg') or 0)): q[k] = v
    s = dict(a.get('svar') or {}); s.update({k: v for k, v in (b.get('svar') or {}).items() if v not in (None, '')})
    p = dict(a.get('spm') or {})
    for k, v in (b.get('spm') or {}).items():
        g = p.get(k)
        if isinstance(v, dict) and (not isinstance(g, dict) or g.get('h') != v.get('h') or (v.get('f') or 0) >= (g.get('f') or 0)): p[k] = v
    for navn, val in (('opgaveTrin', t), ('missioner', m), ('quiz', q), ('svar', s), ('spm', p)):
        if val: ud[navn] = val
        else: ud.pop(navn, None)
    return ud


def _tekst(v, n):
    return str(v or '').strip()[:n]


def _nu():
    return datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0).isoformat()


def _anlaeg(query):
    a = _tekst((query or {}).get('anlaeg') or ANLAEG_STD, 40)
    if not all(c.isalnum() or c == '-' for c in a): raise Fejl(400, 'Ugyldigt anlæg')
    return a


def resume(ent):
    d = json.loads(ent.get('data') or '{}')
    return {'navn': ent.get('navn', ''), 'email': ent.get('email', ''), 'hold': ent.get('hold', ''), 'opdateret': ent.get('opdateret', ''),
            'missioner': d.get('missioner') or {}, 'opgaveTrin': d.get('opgaveTrin') or {}, 'quiz': d.get('quiz') or {}, 'spm': d.get('spm') or {}}


def haandter(rute, metode, header, krop, query, lager, miljo):
    """Svarer på et API-kald. Giver (status, json-objekt). lager har hent/gem/slet/alle."""
    try:
        u = bruger(header, miljo)
        anlaeg = _anlaeg(query)
        if rute == 'forloeb':
            if metode == 'GET':
                e = lager.hent(anlaeg, u['id'])
                return 200, {'data': json.loads(e['data']) if e else {}, 'hold': (e or {}).get('hold', ''), 'navn': (e or {}).get('navn', ''),
                             'opdateret': (e or {}).get('opdateret', ''), 'laerer': u['laerer'], 'email': u['email']}
            if metode == 'PUT':
                if len(krop or b'') > MAKS_DATA + 1000: raise Fejl(413, 'For meget data')
                try: ind = json.loads((krop or b'{}').decode('utf8'))
                except Exception: raise Fejl(400, 'Ugyldig JSON')
                if not isinstance(ind, dict) or not isinstance(ind.get('data', {}), dict): raise Fejl(400, 'data skal være et objekt')
                gl = lager.hent(anlaeg, u['id'])
                data = flet(json.loads(gl['data']) if gl else {}, ind.get('data') or {})
                tekst = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
                if len(tekst.encode('utf8')) > MAKS_DATA: raise Fejl(413, 'For meget data')
                ent = {'PartitionKey': anlaeg, 'RowKey': u['id'], 'email': u['email'], 'data': tekst, 'opdateret': _nu(),
                       'navn': _tekst(ind.get('navn'), 80) or (gl or {}).get('navn', ''), 'hold': _tekst(ind.get('hold'), 40) or (gl or {}).get('hold', '')}   # tomt navn/hold overskriver ikke det gemte
                lager.gem(ent)
                return 200, {'data': data, 'opdateret': ent['opdateret']}
            if metode == 'DELETE':
                lager.slet(anlaeg, u['id'])
                return 200, {'slettet': True}
            raise Fejl(405, 'Metoden findes ikke')
        if rute == 'hold':
            if metode != 'GET': raise Fejl(405, 'Metoden findes ikke')
            if not u['laerer']: raise Fejl(403, 'Kun for lærere')
            laerere = {x.strip().lower() for x in (miljo.get('LAERERE') or '').split(',') if x.strip()}
            elever = sorted((resume(e) for e in lager.alle(anlaeg) if (e.get('email') or '').lower() not in laerere), key=lambda r: (r['hold'].lower(), r['navn'].lower(), r['email']))
            return 200, {'anlaeg': anlaeg, 'elever': elever}
        raise Fejl(404, 'Findes ikke')
    except Fejl as f:
        return f.status, {'fejl': f.besked}


class HukommelsesLager:
    """Lager i hukommelsen (til test og mock-server)."""
    def __init__(self): self.d = {}
    def hent(self, pk, rk): return self.d.get((pk, rk))
    def gem(self, e): self.d[(e['PartitionKey'], e['RowKey'])] = dict(e)
    def slet(self, pk, rk): self.d.pop((pk, rk), None)
    def alle(self, pk): return [e for (p, _), e in self.d.items() if p == pk]
