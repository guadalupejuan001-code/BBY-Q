"""Reuse I.3 fit/selection and RVPC2 slots across bounded pairs of pages."""
from itertools import combinations
from pathlib import Path
import tempfile
import time

import skills_i as sk
import skills_i3 as i3
from skill_graph import digest, frame, rights


def windows(graph, domain, page_size, max_pairs):
    # Each binary expression needs at most two pages. Every pair participates,
    # including pairs without the eventual winner. Never select a top-k subset.
    size = sk.integer(page_size, 1, (i3.BANK-1)//2)
    sk.integer(max_pairs, 1, 1000000)
    pages = [[]]
    for key in graph.keys(size):
        node = graph.node(key)
        kind = node['representation']
        if kind in ('policy', 'language', 'probability'):
            continue
        if kind != 'expression' and node['domain'] != domain:
            continue
        if len(pages[-1]) == size:
            pages.append([])
            if len(pages)*(len(pages)-1)//2 > max_pairs:
                raise ValueError('Pair budget exceeded before any observation')
        pages[-1].append(key)
    if len(pages) == 1:
        yield pages[0]
    else:
        for left, right in combinations(pages, 2):
            yield left+right


def scan(s, rows, labels, n):
    i3.stage_matrix(s, rows, n, labels)
    (count, code, nxt, score, checked), wall = i3.invoke(s, 'call i3_fit')
    if checked != n+i3.RAW+9*(n+i3.RAW)**2 or not 0 <= count <= checked:
        raise RuntimeError('I.3 scan bounds')
    if count and (not 0 <= code < checked or nxt != -1 and not len(labels) <= nxt < len(rows)):
        raise RuntimeError('Invalid native selection')
    return count, code, nxt, score, checked, wall


def fit(graph, s, task, observe, page_size, max_pairs):
    known = [r[:8] for r in task['initial']]
    labels = [r[8] for r in task['initial']]
    pool = task['pool'][:]
    trace, queries = [], []
    while True:
        winner = None
        next_row = -1
        best = 0
        scanned = 0
        wall = 0
        pairs = 0
        for keys in windows(graph, task['domain'], page_size, max_pairs):
            pairs += 1
            layout = {str(i): k for i, k in enumerate(keys)}
            raw = known+pool
            rows = frame(raw, layout, graph.columns(keys, raw))
            count, code, nxt, score, checked, ms = scan(s, rows, labels, len(keys))
            scanned += checked
            wall += ms
            if not count:
                continue
            values, _ = i3.invoke(s, 'call i3_predict_candidate')
            if len(values) != len(raw) or values[:len(known)] != labels:
                raise RuntimeError('Inconsistent native hypothesis')
            if winner is None:
                winner = (keys, rows, code, values)
            if score > best:
                next_row, best = nxt, score
            elif next_row < 0:
                # Local unanimity need not imply cross-page agreement.
                next_row = next((j for j, (a, b) in enumerate(zip(winner[3], values))
                                 if a != b), -1)
        trace.append(dict(observations=len(labels), pairs=pairs, candidates_including_repeats=scanned,
                          native_search_ms=wall, next_row=next_row, separation=best))
        if winner is None:
            return None, 'out_of_grammar', queries, trace
        if next_row < 0:
            keys, rows, code, _ = winner
            if scan(s, rows, labels, len(keys))[1] != code:
                raise RuntimeError('Unstable fit')
            return keys, 'candidate', queries, trace
        if len(queries) >= task['max_queries']:
            return None, 'insufficient_experiment_budget', queries, trace
        row = pool.pop(next_row-len(labels))
        label = sk.integer(observe(tuple(row)), -i3.LIMIT, i3.LIMIT)
        known.append(row)
        labels.append(label)
        queries.append(dict(input=row, observed=label))


def acquire(graph, problem, source, *, observe, exam, families=(), page_size=15, max_pairs=64):
    """Disjoint active search over all pages. No access to exam labels during fit."""
    source = rights(source['origin'], source['license'], source['approved'])
    task, hold = i3.validate(problem, exam)
    key = 'page:'+task['name']
    fp = digest([task, hold, source, list(families), page_size, max_pairs])
    start = time.perf_counter()
    with graph.transaction(), tempfile.TemporaryDirectory() as tmp:
        event = graph.event('learn:'+key)
        if event:
            if event['data']['fingerprint'] != fp:
                raise ValueError('Training request changed')
            return graph.inspect(key)['exam']
        if graph.has(key):
            raise ValueError('Existing skill')
        base = Path(tmp)/'blank.rvp'
        out = Path(tmp)/'out.rvp'
        sk.init_snapshot(base)
        with sk.XiSession(sk.RT/'xi_session', base) as s:
            keys, status, queries, trace = fit(graph, s, task, observe, page_size, max_pairs)
            info = dict(name=task['name'], query_count=len(queries), queries=queries, trace=trace,
                        native_XI=True, page_size=page_size, max_pairs=max_pairs)
            if keys is None:
                return dict(committed=False, status=status, **info)
            desc, _ = i3.invoke(s, 'call i3_describe')
            items = []
            for k in keys:
                rec = graph.node(k)
                items.append(dict(name=k, dependencies=[k],
                                  quantum_dependencies=rec['exam'].get('quantum_dependencies',
                                      [k] if rec['representation'] == 'iq' and rec['model']['mode'] == 'quantum' else []),
                                  composition_depth=rec['exam'].get('composition_depth', 0),
                                  expanded_ops=rec['exam'].get('expanded_ops', rec['exam'].get('operations', 0))))
            description = i3.description({'library': items}, desc)
            deps = description['dependencies']
            # Preserve original native slot indices but load only the chosen inputs.
            layout = {str(i): k for i, k in enumerate(keys) if k in deps}
            inputs = [row[:8] for row in hold]
            matrix = frame(inputs, layout, graph.columns(deps, inputs))
            i3.stage_matrix(s, matrix, len(keys))
            got, _ = i3.invoke(s, 'call i3_predict_candidate')
            hits = sum(v == row[8] for v, row in zip(got, hold, strict=True))
            cold = sum(row[8] == 0 for row in hold)
            info.update(description, holdout_correct=hits, holdout_total=len(hold), cold_correct=cold)
            if hits != len(hold) or hits <= cold:
                return dict(committed=False, status='holdout_rejected', **info)
            i3.invoke(s, 'call i3_commit\ncall i3_clear')
            s.save(out)
        with sk.XiSession(sk.RT/'xi_session', out) as restored:
            if i3.read_model(restored, matrix, {'library': keys+[key]}, len(keys)) != got:
                raise RuntimeError('Restore mismatch')
        receipt = dict(status='learned', committed=True, restart_verified=True,
                       fit_and_verify_ms=(time.perf_counter()-start)*1000, **info)
        graph.publish(key, 'page', task['domain'], families, deps, out.read_bytes(),
                      dict(layout=layout, slot=len(keys), descriptor=desc), receipt, source,
                      'consensus on finite pool only')
        graph.log('learn:'+key, 'active_experiment', source, fingerprint=fp, goal=key,
                  initial=task['initial'], oracle_id=task['oracle_id'], action_consequence=queries,
                  exam=digest(hold), reserved=[digest(r[:8]) for r in task['initial']+task['pool']+hold])
        return receipt
