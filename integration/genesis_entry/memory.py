"""Local, append-only session events on the Genesis skill graph.

Only the named session's successful answers advance the XI reference cursor.
Personal text is for local recall. It is never submitted as a training example.
"""
from contextlib import nullcontext
from datetime import datetime, timezone
import unicodedata

from skill_graph import digest, rights
from turns_i5 import ask
import focus_i6

LOCAL = rights('local-session-storage', 'owned', True)
KIND = 'local_session_v1'


def clean(value, limit=80):
    if not isinstance(value, str):
        raise ValueError('Se esperaba texto')
    value = unicodedata.normalize('NFC', value.strip())
    if (not value or len(value.encode()) > limit or
            any(unicodedata.category(c).startswith('C') for c in value)):
        raise ValueError(f'Texto vacío, de control o superior a {limit} bytes')
    return value


def now():
    return datetime.now(timezone.utc).isoformat(timespec='microseconds')


class _InTurn:
    """Enlist the existing XI dialogue operation in the caller's transaction."""
    def __init__(self, graph):
        self.graph = graph

    def __getattr__(self, name):
        return getattr(self.graph, name)

    def transaction(self):
        if not self.graph.db.in_transaction:
            raise RuntimeError('Session transaction required')
        return nullcontext()


class Session:
    def __init__(self, graph, name):
        self.g = graph
        self.name = clean(name)
        self.sid = digest(['session-v1', self.name])
        self.thread = 'session_' + self.sid
        self.base = 'session:' + self.sid + ':'

    def key(self, number):
        return self.base + f'{number:016d}'

    def _head(self):
        first = self.g.event(self.key(0))
        if (not first or first['kind'] != KIND or first['rights'] != LOCAL or
                first['data'].get('name') != self.name or first['data'].get('op') != 'open'):
            raise ValueError('Sesión desconocida o dañada')
        info = first['data']
        event = self.g.event(info['episode'])
        if (not event or event['kind'] != 'visible_outcome' or digest(event) != info['episode_sha']
                or digest(self.g.node('language:cursor')) != info['cursor_sha']):
            raise ValueError('El episodio o el modelo de la sesión cambió')
        return first

    def _last(self):
        row = self.g.db.execute('SELECT id FROM event WHERE id>=? AND id<? ORDER BY id DESC LIMIT 1',
                                (self.base, self.base+';')).fetchone()
        if not row:
            raise ValueError('Sesión desconocida')
        return int(row[0][len(self.base):])

    def _read(self, index, header):
        record = self.g.event(self.key(index))
        if not record or record['kind'] != KIND or record['rights'] != LOCAL:
            raise ValueError('Falta un recuerdo de la sesión')
        data = record['data']
        if (data['name'] != self.name or data['index'] != index or
                data['training'] is not False or data['episode'] != header['data']['episode']):
            raise ValueError('Identidad de sesión incoherente')
        if not index:
            if data['previous'] is not None or data['turns'] or data['step'] is not None:
                raise ValueError('Inicio de sesión incoherente')
            return record
        previous = self.g.event(self.key(index-1))
        if not previous or data['previous'] != digest(previous):
            raise ValueError('Cadena de recuerdos incompleta')
        old = previous['data']
        if data['op'] == 'answer':
            key = f"turn:{self.thread}:{old['turns']}"
            turn = self.g.event(key)
            if not turn or turn['kind'] != 'grounded_turn' or digest(turn) != data['turn_sha']:
                raise ValueError('Turno sin referencia verificable')
            answer = turn['data']
            if 'focus' in answer and answer['focus'] != digest(self.g.node(focus_i6.KEY)):
                raise ValueError('Cambió el modelo que seleccionó el paso')
            if (data['turns'] != old['turns']+1 or data['step'] != answer['step'] or
                    data['answer'] != answer['text'] or answer['event'] != data['episode'] or
                    answer['episode_hash'] != header['data']['episode_sha'] or
                    answer['model'] != header['data']['cursor_sha'] or
                    answer['previous'] != (-1 if old['step'] is None else old['step'])):
                raise ValueError('El turno y el recuerdo no coinciden')
        elif data['op']=='evidence':
            r=data['result']
            if (data['turns']!=old['turns']or data['step']!=old['step']or
                    r['inputs']!=data['inputs']or r['case']!=data['case']or
                    r['status']not in ('ask','answer')or data['answer']!=r['text']or
                    data['fingerprint']!=digest(['evidence',data['question'],r])):
                raise ValueError('La revisión no conserva el contexto de la sesión')
        elif data['op']=='dialogue':
            if (data['turns']!=old['turns'] or data['step']!=old['step'] or
                    not isinstance(data.get('context'),list) or len(data['context'])>8 or
                    data.get('answer')!=data['result']['text'] or
                    data['result']['status']not in ('ask','answer','abstain','clarify','reset') or
                    data['fingerprint']!=digest(['dialogue',data['question']])):
                raise ValueError('El diálogo no conserva el contexto de la sesión')
        elif (data['op'] not in ('note', 'abstain') or data['turns'] != old['turns']
              or data['step'] != old['step']):
            raise ValueError('Movimiento de sesión no autorizado')
        return record

    def _append(self, prior, **data):
        index = prior['data']['index']+1 if prior else 0
        data.update(index=index, name=self.name, time=now(), training=False,
                    previous=digest(prior) if prior else None)
        self.g.log(self.key(index), KIND, LOCAL, **data)
        return data

    def open(self, episode=None):
        with self.g.transaction():
            if not self.g.event(self.key(0)):
                if self.g.db.execute('SELECT 1 FROM event WHERE id>=? AND id<? LIMIT 1',
                                     (self.base, self.base+';')).fetchone():
                    raise ValueError('Sesión incompleta')
                episode = 'run:demo' if episode is None else clean(episode, 160)
                event = self.g.event(episode)
                model = self.g.node('language:cursor')
                if (not event or event['kind'] != 'visible_outcome' or
                        not event['data']['result']['steps'] or
                        event['rights'] != self.g.node('policy:cell')['provenance']):
                    raise ValueError('Episodio sin pasos verificables')
                if self.g.event(f'turn:{self.thread}:0'):
                    raise ValueError('Identificador interno ocupado')
                self._append(None, op='open', episode=episode, episode_sha=digest(event),
                             cursor_sha=digest(model), turns=0, step=None, request=None)
            header = self._head()
            if episode is not None and episode != header['data']['episode']:
                raise ValueError('La sesión ya tiene un episodio. Usa otro nombre.')
            return self._summary(header)

    def _summary(self, header):
        last = self._read(self._last(), header)['data']
        episode = self.g.event(last['episode'])['data']
        n = last['turns']
        turn = self.g.event(f'turn:{self.thread}:{n-1}') if n else None
        if n and (not turn or turn['data']['step'] != last['step'] or
                  turn['data']['event'] != last['episode']):
            raise ValueError('Posición de la sesión dañada')
        return dict(name=self.name, episode=last['episode'], goal=episode['problem'][1],
                    length=len(episode['result']['steps']), turns=n, entries=last['index'],
                    step=last['step'], updated=last['time'],
                    last_answer=turn['data']['text'] if turn else None)

    def status(self):
        with self.g.transaction():
            return self._summary(self._head())

    def _write(self, action, text, key=None, request=None):
        text = clean(text, 512 if action=='ask' else 8192)
        key = clean(key) if key is not None else None
        request = clean(request, 128) if request is not None else None
        fingerprint = digest([action, text, key])
        with self.g.transaction():
            header = self._head()
            prior = self._read(self._last(), header)
            old = prior['data']
            if request is not None:
                found = self.g.db.execute(
                    "SELECT id FROM event WHERE id>=? AND id<? AND "
                    "json_extract(CAST(record AS TEXT), '$.data.request')=? LIMIT 1",
                    (self.base, self.base+';', request)).fetchone()
                if found:
                    original = self._read(int(found[0][len(self.base):]), header)['data']
                    if original['fingerprint'] != fingerprint:
                        raise ValueError('La petición ya se usó con otro contenido')
                    return dict(original, replay=True)
            data = dict(episode=old['episode'], step=old['step'], turns=old['turns'],
                        fingerprint=fingerprint, request=request)
            if action == 'note':
                data.update(op='note', note_key=key, value=text)
            else:
                # Unsupported language is remembered as unresolved, without
                # interpreting user text or moving the position of the episode.
                from turns_i5 import tokens
                try:
                    tokens(text)
                except ValueError:
                    result = dict(status='abstained')
                else:
                    result = ask(_InTurn(self.g), 'cursor', self.thread, text, event=old['episode'])
                    if result['status']=='abstained':
                        result = focus_i6.respond(self.g,self.thread,text,old)
                data.update(op='abstain', question=text, answer=None)
                if result['status'] == 'ok':
                    if result['number'] != old['turns']:
                        raise ValueError('El cursor de la sesión cambió')
                    turn = self.g.event(f"turn:{self.thread}:{result['number']}")
                    data.update(op='answer', answer=result['text'], step=result['step'],
                                facts=result['facts'], turns=result['number']+1, turn_sha=digest(turn))
            saved = self._append(prior, **data)
            self._read(saved['index'], header)
            return dict(saved, replay=False)

    def question(self, text, request=None):
        return self._write('ask', text, request=request)

    def remember(self, key, value, request=None):
        return self._write('note', value, key=key, request=request)

    def notes(self):
        with self.g.transaction():
            header = self._head()
            values = {}
            for i in range(self._last(), 0, -1):
                data = self._read(i, header)['data']
                if data['op'] == 'note':
                    values.setdefault(data['note_key'], data['value'])
            return values

    def history(self, limit=20, before=None):
        if type(limit) is not int or not 1 <= limit <= 256:
            raise ValueError('El tamaño de la página debe estar entre 1 y 256')
        with self.g.transaction():
            header = self._head()
            end = self._last()+1
            if before is not None:
                if type(before) is not int or not 1 <= before <= end:
                    raise ValueError('Página fuera de rango')
                end = before
            start = max(1, end-limit)
            return dict(rows=[self._read(i, header)['data'] for i in range(start, end)],
                        before=start if start>1 else None)


def list_sessions(graph, verify=False):
    result = []
    with graph.transaction():
        heads = graph.db.execute("SELECT id FROM event WHERE id GLOB 'session:*:0000000000000000'")
        total = 0
        for key, in heads:
            s = Session(graph, graph.event(key)['data']['name'])
            h = s._head()
            if key != s.key(0):
                raise ValueError('Identidad de sesión incorrecta')
            info = s._summary(h)
            if verify:
                for i in range(info['entries']+1):
                    s._read(i, h)
            total += info['entries']+1
            result.append(info)
        if verify and total != graph.db.execute("SELECT count(*) FROM event WHERE id GLOB 'session:*'").fetchone()[0]:
            raise ValueError('Hay recuerdos sin sesión')
    return sorted(result, key=lambda x:x['updated'], reverse=True)
