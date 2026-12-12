"""Generate short reports from verified graph events using native next-token cues."""
from pathlib import Path
import tempfile

import skills_i as sk
import skills_i2 as i2
from skill_graph import digest, rights
from strategy_i4 import feature

SOURCE = sk.ROOT/'ai/xi/genesis_skills/language_i4.xi'
LIB = SOURCE.read_text()
IDENTITY = digest([sk.digest(SOURCE.read_bytes()), sk.digest(Path(__file__).read_bytes())])


def evidence(graph, ref, policy):
    event = graph.event(ref[0])
    if not event or event['kind'] != 'visible_outcome':
        raise ValueError('Expected an authorized visible consequence')
    data = event['data']
    steps = data['result']['steps']
    step = steps[sk.integer(ref[1], 0, len(steps)-1)]
    x, a, b, ctx = step['state'], *data['problem'][2:5]
    model = graph.node(policy)
    graph.payload(model)
    if event['rights'] != model['provenance'] or ctx != step['context']:
        raise ValueError('Mismatched evidence source')
    action = sk.integer(step['action'], 0, len(model['model']['effects'])-1)
    key = model['model']['effects'][action]
    if key != step['skill'] or ctx >= model['model']['contexts']:
        raise ValueError('Unknown effect or context')
    prediction = graph.predict(key, [feature(x, a, b)])[0]
    y = step['observed']
    if (prediction != step['prediction'] or step['verified'] is not (y == prediction)
            or (not step['verified'] and x != y)):
        raise ValueError('Unverified observation')
    return [ctx, action, int(x != y)]


def cues(features):
    values = sk.row(features, [(0,15)]*3)
    return ''.join(f'set r{10+i} {v}\n' for i,v in enumerate(values))


def invoke(s, body):
    events, _ = s.execute('#!reverse-pc-machine-v1\nbudget 1000000\n'+body+'halt\n'+LIB)
    return [e['value'] for e in events if e.get('type') == 'register']


def decode(s, features, vocabulary, budget=64):
    sk.integer(budget, 1, 1024)
    ids = invoke(s, cues(features)+f'set r9 {budget+1}\ncall lm_generate\n')
    if not ids or ids[-1] != 2:
        return dict(status='budget' if ids and ids[-1] == -1 else 'abstained', text=None)
    if len(ids)-1 > budget or not all(3 <= i < len(vocabulary)+3 for i in ids[:-1]):
        raise RuntimeError('Invalid native sequence')
    return dict(status='ok', text=' '.join(vocabulary[i-3] for i in ids[:-1]))


def grounding(graph, annotated, policy):
    rows = []
    for ref, text in sk.array(annotated, 1, 4096):
        if not isinstance(text, str) or not 1 <= len(text.encode()) <= 8192:
            raise ValueError('Expected reviewed utterance')
        sk.array(text.split(' '), 1, 256)
        rows.append((evidence(graph, ref, policy), text))
    return rows


def evaluate(session, rows, vocab):
    return [decode(session, vector, vocab, 256) for vector, _ in rows]


def learn(graph, name, policy, training, exam, source):
    source = rights(source['origin'], source['license'], source['approved'])
    key = 'language:'+i2.check_name(name)
    fp = digest([policy, training, exam, source])
    with graph.transaction(), tempfile.TemporaryDirectory() as tmp:
        prior = graph.event('learn:'+key)
        if prior:
            if prior['data']['fingerprint'] != fp:
                raise ValueError('Lesson conflict')
            return graph.inspect(key)['exam']
        train = grounding(graph, training, policy)
        test = grounding(graph, exam, policy)
        if len(test) < 4 or len({tuple(x) for x,_ in train+test}) != len(train)+len(test):
            raise ValueError('Require independent contexts')
        utterances = [t for _, t in train]
        if any(t in utterances for _, t in test):
            raise ValueError('Exam sentence already seen')
        # Vocabulary and all model writes use training turns only.
        vocabulary = sorted({w for text in utterances for w in text.split(' ')})
        tokens = {w:i+3 for i,w in enumerate(vocabulary)}
        base, result = Path(tmp)/'blank.rvp', Path(tmp)/'language.rvp'
        sk.init_snapshot(base)
        with sk.XiSession(sk.RT/'xi_session', base) as session:
            cold = evaluate(session, test, vocabulary)
            for vector, text in train:
                body = cues(vector)+'set r13 1\n'
                for token in [tokens[w] for w in text.split(' ')]+[2]:
                    body += f'set r14 {token}\ncall lm_observe\n'
                invoke(session, body)
            session.save(result)
            answers = evaluate(session, test, vocabulary)
        with sk.XiSession(sk.RT/'xi_session', result) as s:
            if evaluate(s, test, vocabulary) != answers:
                raise RuntimeError('Language checkpoint mismatch')
        def correct(outputs):
            return sum(out['text'] == target for out, (_, target) in zip(outputs, test, strict=True))
        receipt = dict(committed=correct(answers) == len(test) and correct(answers) > correct(cold),
                       cold_correct=correct(cold), holdout_correct=correct(answers), holdout_total=len(test),
                       vocabulary=len(tokens), training_examples=len(train), restart_verified=True,
                       native_XI=True, exam_predictions=answers)
        if receipt['committed']:
            graph.log('learn:'+key, 'reviewed_language', source, fingerprint=fp,
                      events=[ref for ref,_ in training], corpus=digest(utterances),
                      reserved=[vector for vector,_ in train+test], exam=digest(exam))
            graph.publish(key,'language','short Spanish file reports', ['IV-09','IV-11','IV-12'],
                          [policy], result.read_bytes(),
                          dict(policy=policy, vocabulary=vocabulary, identity=IDENTITY),
                          receipt, source, 'abstain on no vote, contradiction or budget')
        return receipt


def generate(graph, name, ref, budget=64):
    key = 'language:'+i2.check_name(name)
    rec = graph.node(key)
    model = rec['model']
    if model['identity'] != IDENTITY:
        raise ValueError('Language runtime changed')
    vector = evidence(graph, ref, model['policy'])
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp)/'snapshot.rvp'
        path.write_bytes(graph.payload(rec))
        with sk.XiSession(sk.RT/'xi_session', path) as s:
            return decode(s, vector, model['vocabulary'], budget)
