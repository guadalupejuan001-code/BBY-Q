"""Actualización desde la edición anterior y reproducción local de variantes SQLite. No usa un teléfono."""
from pathlib import Path
import json, tempfile, subprocess, hashlib, sys, sqlite3, os, time
old,new=map(lambda s:Path(s).resolve(),sys.argv[1:3])
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def main(d,kind):
    h=d/'usuario de prueba';h.mkdir()
    db=h/'datos/opencode';db.mkdir(parents=True);db=db/'opencode.db'
    env={**os.environ,'HOME':str(h),'XDG_DATA_HOME':str(h/'datos'),'OPENCODE_DB':str(db)}
    def call(*argv,stdin='',rc=0,py=False):
        p=subprocess.run(['bash',*map(str,argv)],env={**env,'REVERSE_SQLITE':'python' if py else ''},input=stdin,capture_output=True,text=True,timeout=30)
        assert p.returncode==rc,(argv,p.stdout[-900:],p.stderr[-500:])
        return p.stdout+p.stderr
    data=h/'REVERSE/memoria';prof=data/'aprendizaje.json';start=h/'REVERSE/iniciar'
    call(old,'--aqui','--chat',stdin='Explícame el peaje del olvido\nMe refería al principio de Landauer\nejemplos brisa 0 0 5; 1 0 8; 0 1 7; -2 3 5; 4 2 21\nejemplos brisa 2 3 17; 5 1 22; -3 -1 -6\n/salir\n')
    before=prof.read_bytes();prior=json.loads(before)
    assert prior['messages']==0 and prior['topics']['lessons'] and prior['tasks']['t_brisa']['active']
    marker='REVERSE-A1B2F3D4'
    con=sqlite3.connect(db)
    con.executescript('''
    CREATE TABLE session_v2(id TEXT PRIMARY KEY,directory TEXT,parent_id TEXT,revert TEXT,time_archived INTEGER,fork_session_id TEXT);
    CREATE TABLE session_message(id TEXT PRIMARY KEY,session_id TEXT,type TEXT,seq INTEGER,data TEXT);
    INSERT INTO session_v2 VALUES('sim','/t',NULL,NULL,NULL,NULL),('ajeno','/aux',NULL,NULL,NULL,NULL);
    ''')
    if kind!='solo_integrado':
        con.execute('CREATE TABLE session_part(message_id TEXT,session_id TEXT,ordinal INTEGER,type TEXT,data TEXT)')
    def turn(i,question,reply,sid='sim',done=True,hidden=False,style=kind):
        uid='u'+str(i);aid='a'+str(i)
        internal={'type':'reasoning','text':'RAZON_INTERNA_RECHAZADA'}
        text={'type':'text','text':reply}
        if hidden:text['hidden']=True
        content=[internal,text] if style in ('integrado','solo_integrado','mixto') else []
        a={'model':{'id':'modelo','providerID':'prueba'},'time':{'completed':255 if done else None},'finish':'stop','content':content}
        con.execute('INSERT INTO session_message VALUES(?,?,?,?,?)',(uid,sid,'user',3*i,json.dumps({'text':question})))
        con.execute('INSERT INTO session_message VALUES(?,?,?,?,?)',(aid,sid,'assistant',3*i+1,json.dumps(a)))
        if style not in ('integrado','solo_integrado'):
            for j,v in enumerate([internal,text]):
                part=v if style!='columna' else {k:b for k,b in v.items()if k!='type'}
                con.execute('INSERT INTO session_part VALUES(?,?,?,?,?)',(aid,sid,j,v['type'],json.dumps(part)))
        con.commit()
    turn(0,'historia','ANTES_DE_LA_MARCA')
    turn(1,marker+' revisa los resultados','I cannot claim the tests passed.\n0 passed, 0 failed, 8 skipped.\nActualicé failed.js.')
    turn(2,'otra conversacion','DE_OTRO_CHAT','ajeno')
    b=digest(db)
    out=call(new,'--aqui','--retomar',marker,'--al-dia')
    assert 'Turno vinculado 1 · 3 fragmentos' in out and 'Lecciones del lector · 3'in out,out
    assert 'ANTES_DE_LA_MARCA' not in out and 'DE_OTRO_CHAT'not in out and 'RAZON_INTERNA'not in out
    assert b==digest(db)and (data/'antes-de-70.json').read_bytes()==before
    state=json.loads(prof.read_bytes())
    assert state['revision51']==state['revision52']==state['revision53']==state['revision54']==state['revision55']==state['revision56']==state['revision57']==state['revision58']==state['revision59']==state['revision60']==state['revision61']==state['revision62']==state['revision63']==state['revision64']==state['revision65']==state['revision66']==state['revision67']==state['revision68']==state['revision69']==state['revision70']==1
    if 'memoria28' in prior:
        anterior=prior['memoria28']
        esperado=anterior if prior.get('revision51') or anterior['diario'] else {**anterior,'activo':True}
        assert state['memoria28']==esperado
    assert state['topics']['steps']==prior['topics']['steps']+6 and state['topics']['lessons']==prior['topics']['lessons']
    assert state['tasks']==prior['tasks'] and state['messages']==1 and state['work']['n']==0
    a=digest(prof)
    for py in [False,True]:
        result=call(start,'--retomar',marker,'--al-dia',py=py)
        assert 'sin repetir turnos'in result and digest(prof)==a and digest(db)==b
    turn(3,'otro pedido','password=FUERA')
    turn(4,'saludo','BORRADOR_OCULTO',hidden=True)
    turn(5,'REVERSE reto pulso 1 1 1; 2 2 2; 3 3 3','Copiado.')
    turn(6,'intentando','TURNO_NO_TERMINADO',done=False)
    b=digest(db)
    out2=call(start,'--retomar',marker,'--al-dia',py=True)
    assert digest(db)==b
    assert not any(k in out2 for k in ('FUERA','BORRADOR_OCULTO','TURNO_NO_TERMINADO','RAZON_INTERNA'))
    assert '6 predicciones'in out2 and 'Turno vinculado 2'in out2
    assert json.loads(prof.read_text())['messages']==2
    con.execute("UPDATE session_message SET data=json_set(data,'$.time.completed',101) WHERE id='a6'");con.commit()
    assert 'Turno vinculado 3'in call(start,'--retomar',marker,'--al-dia')
    call(start,'--chat',stdin='/pausa\n/salir\n')
    turn(7,'sin cambios','TEXTO_EN_PAUSA')
    out3=call(start,'--retomar',marker,'--al-dia')
    assert 'omitido en pausa'in out3
    cli=call(new,'--aqui','--chat',stdin='/reanuda\ncalcula brisa 8 2\nRepasemos el olvido y su peaje\n/reto pulso\n/salir\n')
    assert '33 según'in cli and 'Por tus aclaraciones'in cli and '6 predicciones'in cli
    assert 'Turno vinculado'not in call(start,'--retomar',marker,'--al-dia')
    state=json.loads(prof.read_text())
    assert state['messages']==3 and not any(k in prof.read_text()for k in ('RAZON_INTERNA','TEXTO_EN_PAUSA','password','failed.js','DE_OTRO_CHAT','ANTES_DE_LA_MARCA','TURNO_NO_TERMINADO',marker,'BORRADOR_OCULTO'))
    con.close()
    assert len(list((h/'REVERSE/versiones').iterdir()))==2
    return dict(forma=kind,antes=0,recuperados=1,repeticion=0,lecciones=3,comprobaciones=0,al_final=3,perfil_previo_conservado=True,pausa=True,base_sin_cambios=True,privacidad=True)
summaries=[]
for mode in ['integrado','columna','separado','mixto','solo_integrado']:
    with tempfile.TemporaryDirectory()as d:summaries.append(main(Path(d),mode))
print(json.dumps(dict(plataforma='Linux x64. Bases sintéticas V2, Node y Python.',sha256=digest(new),resultados=summaries),ensure_ascii=False,indent=2))
