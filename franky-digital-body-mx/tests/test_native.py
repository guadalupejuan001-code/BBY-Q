from pathlib import Path
import ctypes as C, random, subprocess, tempfile, json, hashlib, os, struct
BASE=Path(__file__).resolve().parents[1]; B=BASE/'build'
L=C.CDLL(str(B/'core.so'))
U=C.c_uint64
R=random.Random(0xF4A9)
def invoke(name, mem,*args):
    f=getattr(L,'mx_'+name); f.restype=U; f.argtypes=[C.c_void_p,U,C.POINTER(U)]+[U]*len(args)
    a=(C.c_ubyte*len(mem)).from_buffer(mem); err=U(0)
    v=f(a,len(mem),C.byref(err),*args)
    assert not err.value,(name,err.value)
    return v
def records(entries):
    return bytearray().join(struct.pack('<QQQQQ',*r) for r in entries)
def decode(buf,n):
    return [list(struct.unpack_from('<QQQQQ',buf,40*i)) for i in range(n)]
def run_graph(entries):
    n=len(entries);m=records(entries)
    assert invoke('valid',m,n)==1
    state=entries;running={}
    for _ in range(n*3+8):
        while True:
            bad=sum(1<<i for i,r in enumerate(state) if r[0] in (3,4))
            blocked=[i for i,r in enumerate(state) if r[0]==0 and r[1]&bad]
            if not blocked:break
            for i in blocked:state[i][0]=4
        invoke('propagate',m,n)
        assert decode(m,n)==state
        for h in range(1,5):
            done=sum(1<<i for i,r in enumerate(state) if r[0]==2)
            expected=0
            if h not in running:
                rr=ww=0
                for i in running.values():rr|=state[i][2];ww|=state[i][3]
                for i,r in enumerate(state):
                    if r[0]==0 and not(r[1]&~done) and not(r[2]&ww) and not(r[3]&(rr|ww)):
                        expected=i+1;break
            got=invoke('claim',m,n,h);assert got==expected,(got,expected,state)
            if got:
                i=got-1;state[i][0]=1;state[i][4]=h;running[h]=i
        assert decode(m,n)==state
        if not running:
            assert all(r[0] in (2,3,4) for r in state)
            return
        h=R.choice(list(running));i=running.pop(h);ok=R.randrange(8)!=0
        assert invoke('finish',m,n,i,(h%4)+1,1)==0
        assert invoke('finish',m,n,i,h,ok)==1
        state[i][0]=2 if ok else 3
        assert decode(m,n)==state
    raise AssertionError('no termination')
for j in range(500):
    n=R.randint(1,64); entries=[]
    for i in range(n):
        deps=0
        for k in range(i):
            if R.random()<0.04:deps|=1<<k
        r=(1<<R.randrange(64)) if R.randrange(2) else 0
        w=(1<<R.randrange(64)) if R.randrange(2) else 0
        entries.append([0,deps,r,w,0])
    run_graph(entries)
assert invoke('valid',records([[0,2,0,0,0],[0,1,0,0,0]]),2)==0
assert invoke('valid',records([[0,2,0,0,0]]),1)==0
class_cases=[[0,0,0,0,0] for _ in range(64)]
class_cases[0][1]=1<<63
run_graph(class_cases)
print('MX: 501 grafos (incluye bit 63), ciclos y dependencia fuera de rango: PASS')
for case in range(4000):
    a=bytes(R.randrange(4) for _ in range(R.randrange(130)))
    b=bytes(R.randrange(4) for _ in range(R.randrange(130)))
    old=bytes(R.randrange(4) for _ in range(R.randint(1,7)))
    neo=bytes(R.randrange(4) for _ in range(len(old)))
    m=bytearray(a+old)
    expected=sum(a[i:i+len(old)]==old for i in range(max(0,len(a)-len(old)+1)))
    assert invoke('count_pattern',m,0,len(a),len(a),len(old))==expected
    m=bytearray(a+b)
    assert invoke('difference',m,0,len(a),len(a),len(b))==sum(x!=y for x,y in zip(a,b))+abs(len(a)-len(b))
    m=bytearray(a+old+neo)
    assert invoke('replace_equal',m,0,len(a),len(a),len(a)+len(old),len(old))==a.count(old)
    assert bytes(m[:len(a)])==a.replace(old,neo)
    assert invoke('elapsed_ns',bytearray(1),9,3)==0
print('MX: 4000 casos de bytes x 3 herramientas = 12000 comparaciones: PASS')
with tempfile.TemporaryDirectory() as td:
    root=Path(td)/'root';root.mkdir();plan=Path(td)/'p.tsv'
    a=(b'Laplace-MX: abcde\n'*700000);b=a[:-1]+b'!'
    (root/'a.bin').write_bytes(a);(root/'b.bin').write_bytes(b)
    def batch(rows,expect):
        plan.write_text('\n'.join('\t'.join(x) for x in rows)+'\n')
        r=subprocess.run([B/'franky-core','batch',root,plan],text=True,capture_output=True,timeout=30)
        assert r.returncode==expect,(r.returncode,r.stderr,r.stdout)
        return [json.loads(x) for x in r.stdout.splitlines()]
    rows=[['scan','a.bin','Laplace','-','-','0'],['compare','a.bin','b.bin','-','-','0'],
          ['hash','a.bin','-','-','-','0'],['replace','a.bin','Laplace','FRANKYX','edit.bin','0'],
          ['hash','edit.bin','-','-','-','8'],['copy','edit.bin','-','-','copy.bin','8'],
          ['note','-','Mundo X','-','note.txt','0']]
    ev=batch(rows,0)
    done={e['task']:e for e in ev if e['event']=='task_verified'}
    assert len(done)==7
    assert done[0]['metric']==700000 and done[1]['metric']==1
    assert done[2]['sha256']==hashlib.sha256(a).hexdigest()
    new=a.replace(b'Laplace',b'FRANKYX');assert (root/'edit.bin').read_bytes()==new
    assert (root/'copy.bin').read_bytes()==new and (root/'note.txt').read_text()=='Mundo X'
    assert done[4]['sha256']==hashlib.sha256(new).hexdigest()
    starts={e['task']:e['at_ns'] for e in ev if e['event']=='task_started'}
    assert starts[4]>=done[3]['end_ns'] and starts[5]>=done[3]['end_ns']
    first=[done[i] for i in range(4)]
    overlap=max(0,min(e['end_ns'] for e in first)-max(e['begin_ns'] for e in first))
    assert len(set(e['hand'] for e in first))==4 and overlap>0
    (B/'demo_events.jsonl').write_text(''.join(json.dumps(e)+'\n' for e in ev))
    print('Linux: 7 acciones verificadas, 4 manos, solapamiento real %.3f ms'%(overlap/1e6))
    print('Linux: fuente intacta, SHA-256, copia y dependencia del resultado: PASS')
    batch([['note','-','NO','-','note.txt','0']],2)
    batch([['hash','a.bin','-','-','-','2'],['hash','b.bin','-','-','-','1']],2)
    batch([['note','-','abc','-','x.txt','0'],['hash','x.txt','-','-','-','0']],2)
    batch([['hash','../a.bin','-','-','-','0']],2)
    batch([['note','-','x','-','dup.txt','0'],['note','-','y','-','dup.txt','0']],2)
    os.symlink(root/'a.bin',root/'sym.bin')
    ev=batch([['hash','sym.bin','-','-','-','0'],['note','-','blocked','-','blocked.txt','1']],1)
    assert not (root/'blocked.txt').exists()
    assert any(e['event']=='task_failed' for e in ev) and any(e['event']=='task_blocked' for e in ev)
    assert (root/'a.bin').read_bytes()==a
    assert not list(root.glob('.franky-*'))
    print('Linux: rechazos de sobrescritura, ciclo, dependencia ausente, escape, destino duplicado, symlink; bloqueo descendiente: PASS')
print('TOTAL PASS')
