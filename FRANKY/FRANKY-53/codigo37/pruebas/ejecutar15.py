from pathlib import Path
import sys,json,random,tempfile,subprocess as sp,hashlib,csv,collections
here=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(here))

ev=here.parent/'Evidencia15'
def run(*args,data='',cwd=here,timeout=90):
    r=sp.run(args,cwd=cwd,input=data,text=True,capture_output=True,timeout=timeout)
    if r.returncode:raise RuntimeError(str(args)[:180]+' '+r.stderr[:1200])
    return r.stdout
def sha(b):return hashlib.sha256(b).hexdigest()
def compact(x):return json.dumps(x,separators=(',',':'),ensure_ascii=False)
def generate(prompts):
    return json.loads(run('node','pruebas/generar15.mjs',data=compact(prompts)))
def body(i,s):
    return s.replace('resolver(',f'resolver_{i}(')
def ejecutar(sources,bench,log):
    rows=compact([[i,x] for i,x,y in bench])
    with tempfile.TemporaryDirectory()as folder:
        tmp=Path(folder)
        py='\n'.join(body(i,r['python'])for i,r in enumerate(sources))+'\n'
        py+='import json,sys\nf=['+','.join('resolver_'+str(i)for i in range(len(sources)))+']\nprint(json.dumps([f[i](v) for i,v in json.load(sys.stdin)]))\n'
        (tmp/'ensayo.py').write_text(py)
        js='\n'.join(body(i,r['js'])for i,r in enumerate(sources))+'\n'
        js+="import {readFileSync} from 'node:fs';\nconst f=["+','.join('resolver_'+str(i)for i in range(len(sources)))+"];\nconsole.log(JSON.stringify(JSON.parse(readFileSync(0,'utf8')).map(([i,v])=>f[i](v))));\n"
        (tmp/'ensayo.mjs').write_text(js)
        cc='\n'.join(body(i,r['c'])for i,r in enumerate(sources))+'\n'
        cc+='#include <stdio.h>\n#include <inttypes.h>\ntypedef int (*F)(const int64_t*,size_t,int64_t*,size_t,size_t*);\nF fun[]={'+','.join('resolver_'+str(i)for i in range(len(sources)))+'};\n'
        cc+='int main(void){int id;size_t n,m;int64_t a[4096],b[4096];while(scanf("%d %zu",&id,&n)==2){if(n>4096||id<0||(size_t)id>=sizeof(fun)/sizeof(fun[0]))return 1;for(size_t j=0;j<n;++j)if(scanf("%" SCNd64,a+j)!=1)return 2;if(!fun[id](a,n,b,4096,&m))return 3;putchar(91);for(size_t j=0;j<m;j++){if(j)putchar(44);printf("%" PRId64,b[j]);}puts("]");}return 0;}\n'
        (tmp/'ensayo.c').write_text(cc)
        run('cc','-Wall','-Wextra','-Werror','-std=c11','ensayo.c','-o','ensayo',cwd=tmp)
        cinput='\n'.join(' '.join(map(str,[i,len(x),*x]))for i,x,y in bench)+'\n'
        output={'python':json.loads(run('python3','-I','ensayo.py',data=rows,cwd=tmp)),'js':json.loads(run('node','ensayo.mjs',data=rows,cwd=tmp)),'c':[json.loads(s)for s in run('./ensayo',data=cinput,cwd=tmp).splitlines()]}
        errs=[];totals={}
        for lang,vals in output.items():
            hits=0
            for (i,x,y),got in zip(bench,vals,strict=True):
                if lang=='c'and type(y)is int and len(got)==1:got=got[0]
                hits+=int(y==got)
                if y!=got:errs.append(dict(id=i,lang=lang,entrada=x,esperado=y,real=got))
                log[i]['resultado'][lang]=log[i]['resultado'].get(lang,0)+int(got==y)
            totals[lang]=dict(correctas=hits,total=len(bench))
    return errs,totals
