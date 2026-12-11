#!/usr/bin/env python3
"""Local authenticated cognitive service. No open shell or remote exposure."""
import argparse
import hmac
from http.server import HTTPServer, BaseHTTPRequestHandler
import json
from pathlib import Path
import socket
from urllib.parse import urlsplit
import cognition

MAX_BODY=262144

def server(db,token,port=8766):
    if len(token)<32 or len(token)>256 or not token.isascii() or any(c.isspace() for c in token):
        raise ValueError('Use a random local token')
    expected=('Bearer '+token).encode()
    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args):pass
        def setup(self):
            super().setup()
            self.connection.settimeout(10)
        def send_json(self,status,payload):
            body=json.dumps(payload,ensure_ascii=False).encode()
            self.send_response(status)
            self.send_header('Content-Type','application/json; charset=utf-8')
            self.send_header('Cache-Control','no-store')
            self.send_header('Content-Length',str(len(body)))
            self.send_header('Connection','close')
            self.end_headers()
            self.wfile.write(body)
        def auth(self):
            if not hmac.compare_digest(self.headers.get('Authorization','').encode(),expected):
                self.send_json(401,{'error':'unauthorized'});return False
            return True
        def do_GET(self):
            if not self.auth():return
            try:
                path=urlsplit(self.path).path
                if path=='/v1/status':
                    self.send_json(200,{'phase':'cognition-c0','scope':'typed arithmetic synthesis','arbitrary_shell':False,
                       'routes':['/v1/tasks','/v1/episodes/{id}','/v1/explain/{id}','/v1/chat']})
                elif path.startswith('/v1/episodes/'):
                    data=cognition.episode(db,path[len('/v1/episodes/'):])
                    self.send_json(200 if data else 404,data or {'error':'unknown episode'})
                elif path.startswith('/v1/explain/'):
                    self.send_json(200,cognition.explain(db,path[len('/v1/explain/'):]))
                else:self.send_json(404,{'error':'not found'})
            except ValueError:self.send_json(400,{'error':'invalid request'})
            except Exception:self.send_json(500,{'error':'internal failure'})
        def do_POST(self):
            if not self.auth():return
            path=urlsplit(self.path).path
            if path not in ('/v1/tasks','/v1/chat'):
                self.send_json(404,{'error':'not found'});return
            try:
                if self.headers.get('Transfer-Encoding') or self.headers.get('Content-Type','').split(';')[0].strip()!='application/json':
                    self.send_json(415,{'error':'expected JSON with explicit length'});return
                n=int(self.headers.get('Content-Length','-1'))
                if not 0<n<=MAX_BODY:
                    self.send_json(413,{'error':'invalid length'});return
                raw=self.rfile.read(n)
                if len(raw)!=n:raise ValueError('truncated body')
                body=json.loads(raw)
                if path=='/v1/tasks':
                    result=cognition.solve(db,body)
                else:
                    if not isinstance(body,dict) or set(body)!={'text'} or not isinstance(body['text'],str):
                        raise ValueError('invalid text')
                    result=cognition.chat(db,body['text'])
                self.send_json(200,result)
            except (ValueError,UnicodeError,TimeoutError,socket.timeout):
                self.send_json(400,{'error':'invalid request'})
            except Exception:self.send_json(500,{'error':'internal failure'})
    return HTTPServer(('127.0.0.1',port),Handler)

def main():
    p=argparse.ArgumentParser()
    p.add_argument('--database',required=True);p.add_argument('--token-file',required=True)
    p.add_argument('--port',type=int,default=8766)
    a=p.parse_args()
    with server(a.database,Path(a.token_file).read_text().strip(),a.port) as s:
        print(f'BBY Q cognition: http://127.0.0.1:{s.server_address[1]}',flush=True)
        s.serve_forever()
if __name__=='__main__':main()
