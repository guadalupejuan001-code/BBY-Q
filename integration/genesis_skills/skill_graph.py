"""Append-only logical graph over frozen XI banks and new native skills.

A graph is a separate lab file. Never copy arbitrary SQLite tables into it.
Only verified model payloads, provenance and explicitly licensed evidence enter.
"""
from contextlib import closing, contextmanager
from functools import lru_cache
import json
import os
from pathlib import Path
import sqlite3
import tempfile

import skills_i as sk
import skills_i2 as i2
import skills_i3 as i3
import skills_iq as iq

CATALOG = Path(__file__).parent/'data/catalog.json'
CAT_SHA = '46fb7a95eb99c4bba0990b5c5aa4ed17fe5181830b74d8857e605e08d1eae952'
SCHEMA = """
CREATE TABLE payload(sha TEXT PRIMARY KEY, snapshot BLOB NOT NULL);
CREATE TABLE skill(seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE,
                   record BLOB NOT NULL, sha TEXT NOT NULL);
CREATE TABLE event(seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE,
                   record BLOB NOT NULL, sha TEXT NOT NULL);
"""
SIGNATURE = {'i1': 'bit[8] -> bit', 'iq': 'bit[8] -> bit',
             'expression': 'int[4] -> int', 'probability': 'context[0..3],int[3] -> probability',
             'i3': 'int[8] -> int', 'page': 'int[8] -> int',
             'policy': 'state,goal,context,horizon -> action or abstain',
             'language': 'experience features,prefix -> next token or abstain'}


def digest(obj):
    return sk.digest(sk.canonical(obj))


def checked(raw, sha):
    if sk.digest(raw) != sha:
        raise ValueError('Graph integrity failure')
    return json.loads(raw)


@lru_cache(maxsize=1)
def curriculum():
    return {r['codigo']: r for r in checked(CATALOG.read_bytes(), CAT_SHA)['entradas']}


def rights(origin, license_id, approved):
    if approved is not True or license_id not in ('own-synthetic', 'owned', 'licensed-reviewed'):
        raise ValueError('Reviewed rights required')
    return dict(origin=i2.check_name(origin), license=license_id, approved=True)


@lru_cache(maxsize=1)
def identity():
    return digest([i3.identity(), sk.identity(), sk.digest(Path(__file__).read_bytes()), CAT_SHA])


def create(path):
    fd = os.open(path, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600)
    os.close(fd)
    with closing(sk.connect(path)) as db:
        db.executescript(SCHEMA)


class Graph:
    def __init__(self, path):
        self.db = sk.connect(path)
        self.db.execute('PRAGMA trusted_schema=OFF')
        self.db.execute('PRAGMA temp_store=FILE')

    def __enter__(self):
        return self

    def __exit__(self, *_):
        self.db.close()

    @contextmanager
    def transaction(self):
        self.db.execute('BEGIN IMMEDIATE')
        try:
            yield
            self.db.commit()
        except BaseException:
            self.db.rollback()
            raise

    def event(self, key):
        row = self.db.execute('SELECT record,sha FROM event WHERE id=?', (key,)).fetchone()
        if row is None:
            return None
        rec = checked(*row)
        if rec['id'] != key:
            raise ValueError('Event identity mismatch')
        return rec

    def log(self, key, kind, source, **data):
        if not self.db.in_transaction:
            raise RuntimeError('Evidence outside transaction')
        source = rights(source['origin'], source['license'], source['approved'])
        event = dict(schema=1, id=key, kind=kind, rights=source, data=data)
        previous = self.event(key)
        if previous is not None:
            if previous != event:
                raise ValueError('Event conflict')
            return
        self.db.execute('INSERT INTO event(id,record,sha) VALUES(?,?,?)',
                        (key, sk.canonical(event), digest(event)))

    def node(self, key):
        row = self.db.execute('SELECT record,sha FROM skill WHERE id=?', (key,)).fetchone()
        if not row:
            raise KeyError(key)
        rec = checked(*row)
        if rec['id'] != key or rec['runtime'] != identity():
            raise ValueError('Model identity changed, explicit migration required')
        for dep, sha in rec['dependencies'].items():
            found = self.db.execute('SELECT sha FROM skill WHERE id=?', (dep,)).fetchone()
            if found != (sha,):
                raise ValueError('Missing or changed prerequisite')
        return rec

    def payload(self, rec):
        sha = rec['snapshot']
        row = self.db.execute('SELECT snapshot FROM payload WHERE sha=?', (sha,)).fetchone()
        if row is None or sk.digest(row[0]) != sha:
            raise ValueError('Missing or damaged RVPC2')
        return row[0]

    def publish(self, key, kind, domain, families, deps, snap, model, receipt, source, uncertainty):
        if not self.db.in_transaction or receipt.get('committed') is not True:
            raise ValueError('Unverified or non-transactional promotion')
        for code in families:
            if code not in curriculum():
                raise ValueError('Unknown curriculum reference')
        source = rights(source['origin'], source['license'], source['approved'])
        parents = {dep: digest(self.node(dep)) for dep in deps}
        rec = dict(schema=1, id=key, version=1, representation=kind, signature=SIGNATURE[kind],
                   domain=domain, families=sorted(set(families)), dependencies=parents,
                   snapshot=sk.digest(snap), runtime=identity(), model=model,
                   provenance=source, uncertainty=uncertainty, exam=receipt,
                   status='bounded_exam', transfer='separate_event', general_mastery=False,
                   cost={'checkpoint_bytes': len(snap), 'measurements': {
                       k: v for k, v in receipt.items() if k.endswith('_ms') or k == 'query_count'}})
        if self.has(key):
            if self.node(key) != rec or self.payload(rec) != snap:
                raise ValueError('Immutable skill identity conflict')
            return rec
        self.db.execute('INSERT OR IGNORE INTO payload VALUES(?,?)', (rec['snapshot'], snap))
        self.payload(rec)
        self.db.execute('INSERT INTO skill(id,record,sha) VALUES(?,?,?)',
                        (key, sk.canonical(rec), digest(rec)))
        return rec

    def has(self, key):
        return self.db.execute('SELECT 1 FROM skill WHERE id=?', (key,)).fetchone() is not None

    def keys(self, page_size=128):
        cursor = self.db.execute('SELECT id FROM skill ORDER BY seq')
        while rows := cursor.fetchmany(sk.integer(page_size, 1, 1024)):
            yield from (r[0] for r in rows)

    def inspect(self, key):
        rec = self.node(key)
        self.payload(rec)
        transfer = self.event('transfer:'+key)
        if transfer:
            if transfer['data']['model'] != digest(rec):
                raise ValueError('Transfer belongs to another model')
            rec['transfer'] = transfer['data']
            if rec['transfer']['passed']:
                rec['status'] = 'bounded_transfer'
        return rec

    def import_bank(self, path, source, tags=None, *, lesson_event=None):
        """Read a frozen, authorized lab bank. Reject orphan or altered records."""
        tags = tags or {}
        with closing(sqlite3.connect(Path(path).resolve().as_uri()+'?mode=ro', uri=True)) as db, \
                tempfile.TemporaryDirectory() as tmp, self.transaction():
            db.execute('PRAGMA trusted_schema=OFF')
            db.execute('BEGIN')
            folder = Path(tmp)
            snap = folder/'bank.rvp'
            imported = []

            def read(prefix, name):
                table = 'genesis_skill_'+prefix+'_receipts'
                row = db.execute('SELECT fingerprint,receipt,sha FROM '+table+' WHERE name=?',
                                 (name,)).fetchone()
                if not row:
                    raise ValueError('Missing source receipt')
                receipt = checked(*row[1:])
                if receipt['name'] != name or not receipt['committed']:
                    raise ValueError('Unverified source')
                return row[0], receipt

            def add(key, kind, domain, deps, blob, config, receipt):
                self.publish(key, kind, domain, tags.get(key, []), deps, blob, config, receipt,
                             source, 'finite historical exam only')
                imported.append(key)

            for prefix, module, field in [('i', sk, 'concepts'), ('i2', i2, 'models')]:
                table = 'genesis_skill_'+prefix+'_state'
                if not i3.table(db, table) or not db.execute('SELECT 1 FROM '+table).fetchone():
                    continue
                meta, rev = module.load(db, snap)
                entries = meta[field]
                if len(entries) != rev:
                    raise ValueError('Missing historical entries')
                for name, item in sorted(entries.items(), key=lambda p: p[1]['slot']):
                    fp, receipt = read(prefix, name)
                    slot = item['slot']
                    if (fp != item['lesson_sha256'] or receipt['slot'] != slot or
                            receipt['revision'] != slot or
                            (slot == rev and receipt['checkpoint_sha256'] != sk.digest(snap.read_bytes()))):
                        raise ValueError('Invalid source binding')
                    kind = item.get('kind', 'i1')
                    add(('i1' if prefix == 'i' else 'i2')+':'+name, kind,
                        'binary' if kind == 'i1' else 'numeric', [], snap.read_bytes(), item, receipt)
            if i3.table(db, 'genesis_skill_iq'):
                for (name,) in db.execute('SELECT name FROM genesis_skill_iq ORDER BY name'):
                    fp, blob, meta, rec = iq.get(db, name)
                    if (not rec['restart_verified'] or rec['name'] != name or rec['mode'] != meta['mode']
                            or rec['checkpoint_sha256'] != sk.digest(blob)):
                        raise ValueError('IQ provenance mismatch')
                    add('iq:'+name, 'iq', 'binary', [], blob, dict(mode=meta['mode'], fp=fp), rec)
            if i3.table(db, 'genesis_skill_i3_state'):
                meta, rev = i3.load(db, snap)
                if meta:
                    sources, _ = i3.source_records(db, folder, meta['domain'])
                    i3.import_sources(meta, sources, False)
                    layout, count = {}, 0
                    for slot, item in enumerate(meta['library']):
                        key = item['name']
                        if item['kind'] != 'i3':
                            layout[str(slot)] = key
                            continue
                        count += 1
                        fp, rec = read('i3', key.removeprefix('i3:'))
                        desc = i3.description({'library': meta['library'][:slot]}, item['descriptor'])
                        if (rec['slot'] != slot or rec['revision'] != count or
                                not rec['restart_verified'] or
                                any(rec[k] != v or item[k] != v for k, v in desc.items()) or
                                (count == rev and rec['checkpoint_sha256'] != sk.digest(snap.read_bytes()))):
                            raise ValueError('I.3 source mismatch')
                        deps = [s for s in desc['operands'] if ':' in s]
                        config = dict(slot=slot, layout=layout.copy(), fp=fp)
                        add(key, 'i3', meta['domain'], set(layout.values()) | set(deps),
                            snap.read_bytes(), config, rec)
                    if count != rev:
                        raise ValueError('Missing composition')
            if lesson_event is not None:
                key, fp, train, hold = lesson_event
                self.log('learn:'+key, 'lesson', source, fingerprint=fp,
                         evidence=digest(train), exam=digest(hold),
                         reserved=[digest(r[:-1]) for r in train+hold])
            return imported

    def learn(self, kind, lesson, source, families=(), **kwargs):
        """Acquire one skill. Older engines use a private, disposable staging bank."""
        if kind == 'page':
            from paged_i3 import acquire
            return acquire(self, lesson, source, families=families, **kwargs)
        if kind not in ('i1', 'i2', 'iq'):
            raise ValueError('Unknown native bank')
        source = rights(source['origin'], source['license'], source['approved'])
        key = kind+':'+i2.check_name(lesson['name'])
        fp = digest([kind, lesson, kwargs, list(families), source])
        prior = self.event('learn:'+key)
        if prior:
            if prior['data']['fingerprint'] != fp:
                raise ValueError('Conflicting training request')
            return self.inspect(key)['exam']
        with tempfile.TemporaryDirectory() as tmp:
            bank = Path(tmp)/'stage.sqlite'
            sk.init(bank)
            rec = {'i1': sk, 'i2': i2, 'iq': iq}[kind].learn(bank, lesson, **kwargs)
            if rec['committed']:
                self.import_bank(bank, source, {key: families},
                                 lesson_event=(key, fp, lesson['train'], lesson['holdout']))
            return rec

    def transfer(self, key, rows, source, *, max_rows=4096):
        sk.array(rows, 1, max_rows)
        with self.transaction():
            rec = self.node(key)
            train = self.event('learn:'+key)
            if not train or rec['representation'] not in ('page', 'i1', 'iq', 'expression'):
                raise ValueError('Exact transfer requires disjoint training evidence')
            inputs = [r[:-1] for r in rows]
            reserved = {digest(x) for x in inputs}
            if len(reserved) != len(inputs) or reserved.intersection(train['data']['reserved']):
                raise ValueError('Overlapping transfer')
            got = self.predict(key, inputs, max_rows=max_rows)
            hits = sum(v == sk.integer(r[-1], -i3.LIMIT, i3.LIMIT) for v, r in zip(got, rows, strict=True))
            self.log('transfer:'+key, 'evaluation', source, model=digest(rec), split=digest(rows),
                     correct=hits, total=len(rows), passed=hits == len(rows))
        return self.inspect(key)['transfer']

    def predict(self, key, features, *, max_rows=4096):
        sk.array(features, 1, max_rows)
        results = []
        for start in range(0, len(features), 128):
            results.extend(self.columns([key], features[start:start+128], direct=True)[key])
        return results

    def columns(self, keys, features, direct=False):
        """Evaluate dependency closure once for this batch, in topological order."""
        sk.array(features, 1, 128)
        todo, seen = list(keys), {}
        while todo:
            key = todo.pop()
            if key not in seen:
                rec = self.node(key)
                seen[key] = rec
                todo.extend(rec['dependencies'])
        values = {}
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp)/'model.rvp'
            for key in self.keys():
                if key not in seen:
                    continue
                rec = seen[key]
                kind, cfg = rec['representation'], rec['model']
                path.write_bytes(self.payload(rec))
                if kind in ('expression', 'probability'):
                    width = 4 if direct and key in keys else 8
                    rows = [sk.row(r, [(-32, 32)]*width)[:4] for r in features]
                else:
                    rows = [i3.feature_row(r, rec['domain']) for r in features]
                with sk.XiSession(sk.RT/'xi_session', path) as s:
                    if kind == 'i1':
                        native = sk.Native(s)
                        out = [native.predict_concept(r, cfg['slot']) for r in rows]
                    elif kind == 'iq':
                        out, _ = iq.predict_native(s, rows)
                    elif kind in ('expression', 'probability'):
                        if kind == 'probability' and any(r[0] not in range(4) for r in rows):
                            raise ValueError('Unsupported probability context')
                        out = i2.prediction(s, rows, cfg['slot'], kind)
                    elif kind in ('page', 'i3'):
                        matrix = frame(rows, cfg['layout'], values)
                        out = i3.read_model(s, matrix, {'library': [None]*(cfg['slot']+1)}, cfg['slot'])
                    else:
                        raise ValueError('Use the typed policy or language interface')
                if len(out) != len(features):
                    raise RuntimeError('Incomplete native readout')
                values[key] = out
        return {key: values[key] for key in keys}


def frame(rows, layout, values):
    matrix = [[*r, 0, 1, -1, 2] + [0]*(i3.WIDTH-i3.RAW) for r in rows]
    for idx, key in layout.items():
        for row, value in zip(matrix, values[key], strict=True):
            row[i3.RAW+int(idx)] = sk.integer(value, -i3.LIMIT, i3.LIMIT)
    return matrix
