"""Paged, additive reconciliation of trusted local graphs with the same runtime."""
import hashlib
import os
from pathlib import Path
import tempfile

import skills_i as sk
import focus_i6  # Register the read-only episode selector signature.
import qnc_i5  # Register the float-vector signature before inspecting newer graphs.
from skill_graph import Graph, SCHEMA, SIGNATURE, curriculum, digest, rights


def file_digest(path):
    with Path(path).open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()


def _schema(db):
    objects = db.execute("SELECT sql FROM sqlite_master WHERE sql IS NOT NULL ORDER BY sql")
    expected = sorted(s.strip() for s in SCHEMA.split(';') if s.strip())
    if [sql for sql, in objects] != expected or db.execute('PRAGMA integrity_check').fetchall() != [('ok',)]:
        raise ValueError('Not a complete supported graph')


def _validate_source(src):
    if rights(src['origin'],src['license'],src['approved']) != src:
        raise ValueError('Malformed provenance')


def walk(g, page_size=32):
    """Reverify records, not just SQLite pages. Stream payloads one at a time."""
    sk.integer(page_size,1,1024)
    _schema(g.db)
    for sha,blob in g.db.execute('SELECT sha,snapshot FROM payload ORDER BY sha'):
        if sk.digest(blob) != sha:
            raise ValueError('Invalid stored checkpoint')
        yield 'payload',sha,blob,sha
    for key in g.keys(page_size):
        r = g.node(key)
        _validate_source(r['provenance'])
        if (r['schema'] != 1 or r['signature'] != SIGNATURE[r['representation']] or
                not r['exam']['committed'] or any(k not in curriculum() for k in r['families'])):
            raise ValueError('Invalid promoted record')
        for dep in r['dependencies']:
            if not g.db.execute('SELECT 1 FROM skill a,skill b WHERE a.id=? AND b.id=? AND a.seq<b.seq',
                                (dep,key)).fetchone():
                raise ValueError('Invalid prerequisite order')
        g.payload(r)
        yield 'skill',key,sk.canonical(r),digest(r)
    for key, in g.db.execute('SELECT id FROM event ORDER BY seq'):
        ev = g.event(key)
        _validate_source(ev['rights'])
        if ev['schema'] != 1:
            raise ValueError('Unknown experience schema')
        if key.startswith('transfer:'):
            g.inspect(key.removeprefix('transfer:'))
        if ev['kind'] == 'reviewed_integers':
            rows = []
            for i,expected in enumerate(ev['data']['parts']):
                part = g.event(key+':'+str(i))
                if (not part or part['kind']!='integer_fragment' or part['rights']!=ev['rights']
                        or part['data']['offset']!=len(rows) or part['data']['parent']!=key
                        or digest(part)!=expected):
                    raise ValueError('Missing or altered fragment')
                rows.extend(part['data']['rows'])
            if len(rows)!=ev['data']['count'] or digest(rows)!=ev['data']['data_hash']:
                raise ValueError('Truncated A0 evidence')
        if ev['kind'] == 'grounded_turn':
            episode = g.event(ev['data']['event'])
            if not episode or digest(episode)!=ev['data']['episode_hash']:
                raise ValueError('Missing or changed episode')
        if ev['kind'] == 'verified_program':
            g.payload(ev['data'])
            if (not key.startswith('c0:') or
                    digest(g.node('i2:'+key[3:])) != ev['data']['node']):
                raise ValueError('Mismatched C0 graph record')
        if ev['kind'] == 'frozen_trial':
            trial = ev['data']
            g.payload(trial)
            if trial['dependencies'] != {k:digest(g.node(k)) for k in trial['model']['effects']}:
                raise ValueError('Invalid trial reference')
        yield 'event',key,sk.canonical(ev),digest(ev)


def _root(g, page_size):
    acc = hashlib.sha256()
    counts = dict(payload=0,skill=0,event=0)
    for table,key,_,sha in walk(g,page_size):
        acc.update(sk.canonical([table,key,sha])+b'\n')
        counts[table] += 1
    return dict(root=acc.hexdigest(),**counts)


def inventory(path, page_size=32):
    with Graph(path) as g:
        g.db.execute('PRAGMA query_only=ON')
        g.db.execute('BEGIN')
        return _root(g,page_size)


def reconcile(target, source, expected, page_size=32, *, require_active=()):
    """One transaction. No renaming conflicting IDs or accepting partial graphs."""
    if Path(source).samefile(target):
        raise ValueError('Reconciliation requires different files')
    with Graph(source) as src, Graph(target) as dst, dst.transaction():
        src.db.execute('PRAGMA query_only=ON')
        src.db.execute('BEGIN')
        before = _root(dst,page_size)
        for review in require_active:
            if not dst.event(review) or dst.event('revoked:'+review):
                raise ValueError('Source review unavailable')
        if _root(src,page_size)['root'] != expected:
            raise ValueError('Source changed')
        for table,key,body,sha in walk(src,page_size):
            if table == 'payload':
                dst.db.execute('INSERT OR IGNORE INTO payload VALUES(?,?)',(sha,body))
                continue
            # table comes only from walk, never from a file or user input.
            row = dst.db.execute(f'SELECT sha FROM {table} WHERE id=?',(key,)).fetchone()
            if row:
                if row[0] != sha:
                    raise ValueError('Immutable record conflict: '+key)
            else:
                dst.db.execute(f'INSERT INTO {table}(id,record,sha) VALUES(?,?,?)',(key,body,sha))
        after = _root(dst,page_size)
    return dict(before=before,after=after,source=expected)


def checkpoint(source, destination, *, expected=None, pages=16, max_bytes=512*1024*1024):
    """Snapshot or restore only a local approved graph. Publish with no overwrite."""
    sk.integer(pages,1,1024)
    sk.integer(max_bytes,1,2**62)
    target = Path(destination)
    if target.exists():
        raise FileExistsError(target)
    if Path(source).stat().st_size > max_bytes:
        raise ValueError('Source exceeds budget')
    def budget(status,remaining,total):
        if total*page_bytes > max_bytes:
            raise ValueError('Snapshot exceeds budget')
    with tempfile.TemporaryDirectory(dir=target.parent) as tmp:
        output = Path(tmp)/'staged.sqlite'
        output.touch(mode=0o600,exist_ok=False)
        with Graph(source) as g, Graph(output) as copy:
            g.db.execute('PRAGMA query_only=ON')
            g.db.execute('BEGIN')
            before = _root(g,pages)
            if expected is not None and before['root'] != expected:
                raise ValueError('Unexpected archive identity')
            page_bytes = g.db.execute('PRAGMA page_size').fetchone()[0]
            g.db.backup(copy.db,pages=pages,progress=budget)
        after = inventory(output,pages)
        if after != before or output.stat().st_size > max_bytes:
            raise ValueError('Incomplete archive')
        with output.open('rb') as f:
            os.fsync(f.fileno())
        sha = file_digest(output)
        os.link(output,target)
        directory = os.open(target.parent,os.O_DIRECTORY)
        try:
            os.fsync(directory)
        finally:
            os.close(directory)
    return dict(**after,bytes=target.stat().st_size,archive_sha256=sha,page_batch=pages)
