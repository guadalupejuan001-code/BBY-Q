"""Prueba offline contra los mismos casos exportados de Genesis."""
from pathlib import Path
import os,sys,shutil,json,hashlib
from playwright.sync_api import sync_playwright
here=Path(__file__).resolve().parent
html=here.parent.parent/'REVERSE-15-Laboratorio.html'
with sync_playwright()as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),headless=True,args=['--disable-gpu','--no-sandbox'])
    p=browser.new_page(viewport=dict(width=390,height=844),offline=True)
    errors=[]; p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(html.as_uri());p.set_default_timeout(3000)
    assert not errors,errors
    assert '20' in p.inner_text('#out15')
    assert p.evaluate('document.body.scrollWidth<=innerWidth')
    p.click('#repair15');assert 'debía dar 20' in p.inner_text('#reason15')
    p.click('#modeIR')
    assert '3x²' in p.locator('#result14').inner_text(),p.locator('#result14').inner_text()
    assert p.evaluate("document.body.scrollWidth<=innerWidth")
    if len(sys.argv)>1:p.screenshot(path=sys.argv[1]+'/ir-tel.png',full_page=True)
    p.set_viewport_size(dict(width=1260,height=920))
    if len(sys.argv)>1:p.screenshot(path=sys.argv[1]+'/ir-web.png',full_page=True)
    p.fill('#future14','5')
    assert '121' in p.inner_text('#prediction14')
    for i,s in enumerate(['3x²','mín(','3x + 7','7 y 8','⊕','Volumen']):
        p.locator('#cases14 button').nth(i).click()
        assert s in p.inner_text('#resultCard14'),(i,p.inner_text('#resultCard14')[:200])
    f=html.parent/'Muestras14'
    p.set_input_files('#file14',f/'tono440.wav');p.click('#read14');p.wait_for_function("document.querySelector('#result14').textContent==='WAV'")
    assert '440' in p.inner_text('#resultCard14')
    p.set_input_files('#file14',f/'Escala.class');p.set_input_files('#other14',f/'escala.wasm');p.click('#read14');p.wait_for_function("document.querySelector('#result14').textContent==='Comparación binaria'")
    assert '3x + 7' in p.inner_text('#resultCard14')
    assert p.evaluate('Object.keys(curso14.familias).length')==48
    assert p.evaluate('Object.keys(curso14.habilidades).length')==440
    for k in ('R02','R25','R39','R48'):
        p.select_option('#family14',k);p.click('#solve14');assert 'Resultado' in p.inner_text('#worked14')
    p.click('#open14');assert 'IR-434' in p.inner_text('#code')
    p.set_viewport_size(dict(width=390,height=844))
    p.fill('#query','O06');p.locator('.item').first.click()
    assert 'Adoptar ciclo'in p.locator('#answer').inner_text(),p.locator('#answer').inner_text()
    if len(sys.argv)>1:p.screenshot(path=sys.argv[1]+'/tel.png',full_page=True)
    assert p.evaluate("document.body.scrollWidth<=innerWidth")
    p.click('#change')
    assert 'Reprogramar entrega'in p.locator('#answer').inner_text()
    p.click('#reset');p.set_viewport_size(dict(width=1260,height=910))
    if len(sys.argv)>1:p.screenshot(path=sys.argv[1]+'/web.png',full_page=True)
    p.fill('#query','O09');p.locator('.item').first.click()
    assert 'Interferencia destructiva'in p.locator('#answer').inner_text()
    p.fill('[data-field=beta]','2');p.click('#solve')
    assert 'constructiva'in p.locator('#answer').inner_text()
    p.fill('#query','plan:mover');p.locator('.item').first.click()
    assert 'Coste 7'in p.locator('#answer').inner_text()
    p.click('#change');assert 'Coste 10' in p.locator('#answer').inner_text()
    if len(sys.argv)>1:p.screenshot(path=sys.argv[1]+'/plan.png',full_page=True)
    p.click('#modeChat')
    for q,expected in [('/practica R02','46'),('/entrena alfa 0,2 1,5 2,8 3,11 4,14 | 5,17 6,20 7,23','Guardé'),('/predice alfa 12','38'),('Al hablar de REVERSE usé una metáfora','Qué imagen'),('Dije que era un puente','una conexión'),('/ejemplo plan:mover','Coste total · 7'),('¿Y si bloqueo abrir?','Coste total · 10'),('¿Y si también bloqueo rodear?','Sin ruta'),('/ejemplo O06','adoptar ciclo'),('¿Y si la rama b tarda 16?','reprogramar entrega'),('/bell','entrelazado'),('/reto eco 1 1 1; 2 2 2; 3 3 3','6 predicciones'),('/combina calor XI-04 u q w | XI-15 @1.final s t','Guardé'),('/aplica calor u=40 q=15 w=11 s=3 t=4','energia_libre'),('Explícame el principio de Landauer','Landauer')]:
        p.fill('#input',q);p.press('#input','Enter')
        assert expected in p.locator('.msg').last.inner_text(),p.locator('.msg').last.inner_text()
    if len(sys.argv)>1:p.screenshot(path=sys.argv[1]+'/chat.png',full_page=True)
    ref=json.loads((here/'referencia.json').read_bytes())
    results=p.evaluate("""references=>{
        const errors=[];let count=0,maximum=0,roundoff=0;
        const canonical=x=>JSON.stringify(x,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a.localeCompare(b))):v);
        for(const [k,cases]of Object.entries(references)){
            for(const [x,[status,value]] of cases){
                const r=genesis13.run(k,x);count++;const y=r.status==='answer'?r.value:r.missing??[];
                if(k.startsWith('q12:')&&r.status===status&&status==='answer'&&Number.isFinite(y)&&Number.isFinite(value)){
                    const d=Math.abs(y-value);maximum=Math.max(d,maximum);if(d>0)roundoff++;if(d<=1e-14)continue
                }
                if(r.status!==status||canonical(y)!==canonical(value))errors.push(k)
            }
        }
        return {count,errors,maximum,roundoff}
    }""",ref)
    assert not results['errors'] and results['count']==32010,results['errors'][:10]
    assert not errors,errors
    print(json.dumps(dict(browser=browser.version,sha256=hashlib.sha256(html.read_bytes()).hexdigest(),cases=results['count'],divergence=0,q12=dict(tolerance=1e-14,maximum=results['maximum'],roundoff=results['roundoff']),panel=True,demos=6,upload=True,offline=True,desk=True,viewport=['390x844','1260x910'],android=False),indent=2))
    browser.close()
