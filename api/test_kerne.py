"""Test af kerne.py. Kør: python -I api/test_kerne.py"""
import base64, json, unittest
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); import kerne


def hdr(email='elev@djh.dk', uid='u1', roller=('anonymous', 'authenticated')):
    return base64.b64encode(json.dumps({'identityProvider': 'aad', 'userId': uid, 'userDetails': email, 'userRoles': list(roller)}).encode()).decode()


class T(unittest.TestCase):
    def setUp(self):
        self.l, self.m = kerne.HukommelsesLager(), {'ALLOWED_DOMAINS': 'djh.dk', 'LAERERE': 'laerer@djh.dk'}

    def kald(self, rute, metode, h, krop=None, q=None):
        return kerne.haandter(rute, metode, h, json.dumps(krop).encode() if krop is not None else b'', q or {}, self.l, self.m)

    def test_ikke_logget_ind(self):
        self.assertEqual(self.kald('forloeb', 'GET', None)[0], 401)
        self.assertEqual(self.kald('forloeb', 'GET', 'skrald')[0], 401)
        self.assertEqual(self.kald('forloeb', 'GET', hdr(roller=('anonymous',)))[0], 401)

    def test_forkert_domaene(self):
        s, o = self.kald('forloeb', 'PUT', hdr('x@gmail.com'), {'data': {}})
        self.assertEqual(s, 403); self.assertIn('skolekonto', o['fejl'])

    def test_gem_hent_flet(self):
        h = hdr()
        self.assertEqual(self.kald('forloeb', 'GET', h)[1]['data'], {})
        s, o = self.kald('forloeb', 'PUT', h, {'data': {'opgaveTrin': {'t01': 3}, 'quiz': {'t01': {'rigtige': 2, 'forsoeg': 3}}}, 'navn': 'Ida', 'hold': 'K1'})
        self.assertEqual(s, 200)
        # en anden computer har færre trin, men en løst mission – intet må gå tabt
        s, o = self.kald('forloeb', 'PUT', h, {'data': {'opgaveTrin': {'t01': 1, 't02': 2}, 'missioner': {'t04': '2026-12-03'}, 'quiz': {'t01': {'rigtige': 1, 'forsoeg': 1}}}})
        d = o['data']
        self.assertEqual(d['opgaveTrin'], {'t01': 3, 't02': 2})
        self.assertEqual(d['missioner'], {'t04': '2026-12-03'})
        self.assertEqual(d['quiz']['t01'], {'rigtige': 2, 'forsoeg': 3})
        # svar pr. spørgsmål: flest klik vinder; et ændret spørgsmål (nyt fingeraftryk) erstatter det gamle
        self.kald('forloeb', 'PUT', h, {'data': {'spm': {'t05:1': {'h': 'aaa', 'f': 3, 'r': 1, 'v': {'0': 2}}, 't05:2': {'h': 'bbb', 'f': 2, 'r': 1, 'v': {'1': 1}}}}})
        d = self.kald('forloeb', 'PUT', h, {'data': {'spm': {'t05:1': {'h': 'aaa', 'f': 1, 'r': 0, 'v': {}}, 't05:2': {'h': 'ccc', 'f': 1, 'r': 1, 'v': {}}}}})[1]['data']
        self.assertEqual(d['spm']['t05:1']['f'], 3)
        self.assertEqual(d['spm']['t05:2']['h'], 'ccc')
        self.kald('forloeb', 'PUT', h, {'data': {}, 'navn': '', 'hold': ''})   # en ny computer uden navn og hold
        g = self.kald('forloeb', 'GET', h)[1]
        self.assertEqual((g['navn'], g['hold']), ('Ida', 'K1'))   # bevares, når de ikke sendes med igen

    def test_slet(self):
        h = hdr()
        self.kald('forloeb', 'PUT', h, {'data': {'opgaveTrin': {'t01': 3}}})
        self.assertEqual(self.kald('forloeb', 'DELETE', h)[0], 200)
        self.assertEqual(self.kald('forloeb', 'GET', h)[1]['data'], {})

    def test_for_meget_og_ugyldigt(self):
        self.assertEqual(self.kald('forloeb', 'PUT', hdr(), {'data': {'svar': {'x': 'a' * 70000}}})[0], 413)
        self.assertEqual(self.kald('forloeb', 'PUT', hdr(), {'data': [1, 2]})[0], 400)
        self.assertEqual(kerne.haandter('forloeb', 'PUT', hdr(), b'{ikke json', {}, self.l, self.m)[0], 400)
        self.assertEqual(self.kald('forloeb', 'GET', hdr(), q={'anlaeg': '../x'})[0], 400)

    def test_laerer(self):
        self.kald('forloeb', 'PUT', hdr('b@djh.dk', 'u2'), {'data': {'missioner': {'t01': '2026-12-01'}}, 'navn': 'Bo', 'hold': 'K2'})
        self.kald('forloeb', 'PUT', hdr('a@djh.dk', 'u1'), {'data': {}, 'navn': 'Ali', 'hold': 'K1'})
        self.assertEqual(self.kald('hold', 'GET', hdr('a@djh.dk', 'u1'))[0], 403)
        self.kald('forloeb', 'PUT', hdr('laerer@djh.dk', 'u9'), {'data': {}, 'navn': 'Lærer'})   # lærerens eget forløb tæller ikke som elev
        s, o = self.kald('hold', 'GET', hdr('laerer@djh.dk', 'u9'))
        self.assertEqual(s, 200); self.assertEqual([e['navn'] for e in o['elever']], ['Ali', 'Bo'])
        self.assertEqual(o['elever'][1]['missioner'], {'t01': '2026-12-01'})
        self.assertNotIn('data', o['elever'][0])
        # rollen «laerer» via invitation virker også
        self.assertEqual(self.kald('hold', 'GET', hdr('c@djh.dk', 'u3', ('anonymous', 'authenticated', 'laerer')))[0], 200)

    def test_alle_domaener_naar_tomt(self):
        self.m = {}
        self.assertEqual(self.kald('forloeb', 'PUT', hdr('x@gmail.com'), {'data': {}})[0], 200)


if __name__ == '__main__':
    unittest.main(verbosity=1)
