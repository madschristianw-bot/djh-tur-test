"""Azure Functions (Python v2) til login-løsningen. Kører som «managed API» i Azure Static Web Apps under /api.

Indstillinger (Static Web App -> Environment variables):
  STORAGE_CONNECTION_STRING  forbindelsen til Storage-kontoen (tabellen «forloeb» oprettes selv)
  ALLOWED_DOMAINS            fx «djh.dk» – kun konti med det domæne må gemme (komma for flere). Tom = alle Microsoft-konti
  LAERERE                    e-mails, der må se lærersiden (komma). Rollen «laerer» via invitation virker også
Logikken ligger i kerne.py.
"""
import os
import azure.functions as func
from azure.data.tables import TableServiceClient, UpdateMode
from azure.core.exceptions import ResourceNotFoundError
import json
import kerne

app = func.FunctionApp(http_auth_level=func.AuthLevel.ANONYMOUS)   # adgangen styres af Static Web Apps-login og kerne.bruger()
_tabel = None


class TabelLager:
    def __init__(self):
        global _tabel
        if _tabel is None:
            svc = TableServiceClient.from_connection_string(os.environ['STORAGE_CONNECTION_STRING'])
            _tabel = svc.create_table_if_not_exists('forloeb')
        self.t = _tabel
    def hent(self, pk, rk):
        try: return dict(self.t.get_entity(pk, rk))
        except ResourceNotFoundError: return None
    def gem(self, e): self.t.upsert_entity(e, mode=UpdateMode.REPLACE)
    def slet(self, pk, rk):
        try: self.t.delete_entity(pk, rk)
        except ResourceNotFoundError: pass
    def alle(self, pk): return [dict(e) for e in self.t.query_entities("PartitionKey eq @pk", parameters={'pk': pk})]


def _svar(req, rute):
    status, obj = kerne.haandter(rute, req.method, req.headers.get('x-ms-client-principal'), req.get_body(),
                                 dict(req.params), TabelLager(), os.environ)
    return func.HttpResponse(json.dumps(obj, ensure_ascii=False), status_code=status, mimetype='application/json',
                             headers={'Cache-Control': 'no-store'})


@app.route(route='forloeb', methods=['GET', 'PUT', 'DELETE'])
def forloeb(req: func.HttpRequest) -> func.HttpResponse:
    return _svar(req, 'forloeb')


@app.route(route='hold', methods=['GET'])
def hold(req: func.HttpRequest) -> func.HttpResponse:
    return _svar(req, 'hold')
