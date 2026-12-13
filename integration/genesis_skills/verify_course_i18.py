"""Independent synthetic instructors for 30 bounded reasoning tasks.

No paths, predicates, desired features or teacher functions are passed to fit.
Both reserved phases vary names and magnitudes. Inputs keep their original units.
"""
from dataclasses import dataclass
from itertools import product
from random import Random

@dataclass
class Lesson:
    code:str
    name:str
    domain:str
    design:str
    teacher:object
    example:list

    def groups(self):
        return [(part[0],part[2:].split(','))for part in self.design.split()]

    def schema(self):
        return {k:('marca'if op=='b'else'texto'if op in 'ep'else'numero')
                for op,group in self.groups()for k in group}

    def label(self,row):
        return self.teacher(*(row[k]for k in self.schema()))

    def demo(self):
        x=dict(zip(self.schema(),self.example,strict=True))
        return dict(x=x,y=self.label(x))

def lessons():
    L=Lesson
    return [
    L('III-18','insignia','Inducir dos categorías nuevas de fichas por proporción, color y marca.',
      'n:ancho,alto e:color,muestra b:perforada',
      lambda w,h,c,m,p:'lumen'if w==h and c==m else'brisa'if p and w<h else'comun',
      [3,9,'oro','plata',True]),
    L('V-40','invariante','Verificar la conservación de fichas al cerrar un paso simulado.',
      'z:inicio,entradas,final,salidas b:cerrado',
      lambda a,b,c,d,done:'paso_pendiente'if not done else'conservado'if a+b==c+d else'contraejemplo',
      [8,3,7,5,True]),
    L('VI-14','parentesco','Deducir si dos personas distintas tienen un progenitor declarado en común.',
      'e:persona_a,persona_b e:progenitor_a,progenitor_b b:confirmado',
      lambda a,b,p,q,ok:'misma_persona'if a==b else'verificar_datos'if not ok else'parentesco_derivado'if p==q else'no_demostrado',
      ['Ada','Ivo','Luz','Luz',True]),
    L('VI-15','consulta','Filtrar registros por categoría, publicación y cantidad mínima solicitada.',
      'e:categoria,filtro b:publicado n:unidades,minimo',
      lambda a,b,public,x,m:'omitir'if not public or a!=b else'incluir'if x>=m else'reponer',
      ['libro','libro',True,3,5]),
    L('VI-45','traza','Detectar cierres de más o llamadas que quedan abiertas en una traza simulada.',
      'n:llamadas,retornos b:terminado e:proceso,objetivo',
      lambda a,b,done,p,q:'otra_traza'if p!=q else'retorno_extra'if b>a else'equilibrada'if a==b else'cierre_ausente'if done else'en_ejecucion',
      [15,12,True,'visor','visor']),
    L('VIII-08','simbolos','Aprender cuándo dos relaciones dirigidas coinciden o invierten sus extremos.',
      'p:inicio_a,fin_a,inicio_b,fin_b',
      lambda a,b,c,d:'misma_relacion'if (a,b)==(c,d)else'invertida'if (a,b)==(d,c)else'otra_relacion',
      ['Luna','Sol','Sol','Luna']),
    L('VIII-34','atribucion','Medir el sentido de un cambio al retirar un rasgo bajo las mismas condiciones.',
      'n:con_rasgo,sin_rasgo e:caso_a,caso_b b:controlado',
      lambda a,b,x,y,ok:'no_comparable'if not ok or x!=y else'aporte_positivo'if a>b else'aporte_negativo'if a<b else'sin_cambio',
      [87,73,'prueba uno','prueba uno',True]),
    L('VIII-35','activaciones','Interpretar la separación de dos activaciones con margen de ruido.',
      'g:senal_a,senal_b,ruido b:calibrada',
      lambda a,b,m,ok:'calibrar'if not ok else'indistinguibles'if abs(a-b)<=m else'domina_a'if a>b else'domina_b',
      [48,45,4,True]),
    L('VIII-40','herramienta','Comprobar compatibilidad de entrada, salida y coste de una herramienta local.',
      'e:entrada,acepta e:salida,objetivo n:coste,tope',
      lambda a,b,o,r,c,t:'adaptar_entrada'if a!=b else'otra_salida'if o!=r else'fuera_de_presupuesto'if c>t else'apta',
      ['tabla','tabla','texto','texto',4,8]),
    L('VIII-48','verificar','Contrastar una cantidad con una referencia del mismo objeto dentro de un margen.',
      'e:objeto,referencia g:afirmado,medido,margen',
      lambda a,b,x,y,e:'sin_referencia'if a!=b else'compatible'if abs(x-y)<=e else'fuera_de_margen',
      ['sala azul','sala azul',102,99,2]),
    L('VIII-49','respaldo','Detectar un dato sin respaldo o incompatible con una fuente de valor único.',
      'e:tema,tema_fuente e:afirmacion,dato b:fuente_vigente',
      lambda a,b,x,y,v:'sin_respaldo'if a!=b or not v else'respaldada'if x==y else'contradicha',
      ['reunión','reunión','Puebla','Mérida',True]),
    L('X-05','hipotesis','Contrastar una predicción de intervalo cerrado con un ensayo controlado.',
      't:inferior,superior,medicion b:control',
      lambda l,h,x,c:'intervalo_invalido'if h<l else'falta_control'if not c else'por_debajo'if x<l else'por_encima'if x>h else'compatible',
      [10,15,16,True]),
    L('X-06','falsar','Identificar un contraejemplo a una regla universal dentro del ámbito declarado.',
      'e:clase,ambito b:antecedente b:consecuente b:valido',
      lambda a,b,p,q,v:'no_aplicable'if a!=b or not p else'repetir'if not v else'caso_compatible'if q else'contraejemplo',
      ['círculo','círculo',True,False,True]),
    L('X-08','medias','Comparar las medias de dos pares de mediciones tomadas en una misma escala.',
      'z:primera_a,segunda_a,primera_b,segunda_b e:unidad_a,unidad_b',
      lambda a,b,c,d,u,v:'unificar_unidades'if u!=v else'mayor_a'if (a+b)/2>(c+d)/2 else'mayor_b'if (a+b)/2<(c+d)/2 else'medias_iguales',
      [20,12,16,13,'puntos','puntos']),
    L('X-16','fuentes','Distinguir primera mano, cita rastreable y fuente retirada o sin origen.',
      'e:autor,origen b:rastreable b:retirada',
      lambda a,b,r,t:'descartar_retirada'if t else'buscar_origen'if not r else'primaria'if a==b else'secundaria',
      ['Luz','Archivo Norte',True,False]),
    L('X-19','revision','Señalar una carencia de método, control o muestra en un ensayo ficticio.',
      'b:metodo b:control n:muestra,minimo b:datos_disponibles',
      lambda m,c,x,k,d:'pedir_metodo'if not m else'pedir_control'if not c else'ampliar_muestra'if x<k else'pedir_datos'if not d else'criterios_cubiertos',
      [True,False,20,10,True]),
    L('X-29','sintesis','Combinar fuentes distintas a favor y en contra con un mínimo de corroboración.',
      't:favor,contra,minimo',
      lambda f,c,m:'conflicto'if f>=m and c>=m else'respaldada'if f>=m else'contradicha'if c>=m else'insuficiente',
      [2,2,2]),
    L('XV-06','preferencia','Derivar una preferencia transitiva o detectar un ciclo entre dos comparaciones.',
      'p:primero,segundo,tercero,cuarto',
      lambda a,b,c,d:'preferencia_invalida'if a==b or c==d else'sin_enlace'if b!=c else'ciclo'if a==d else'primero_sobre_cuarto',
      ['autonomía','tiempo','tiempo','comodidad']),
    L('XV-09','predicciones','Determinar si una observación distingue dos predicciones rivales.',
      'p:teoria_a,teoria_b,observado b:control',
      lambda a,b,o,c:'repetir_control'if not c else'ninguna_coincide'if o not in (a,b)else'no_discrimina'if a==b else'compatible_a'if a==o else'compatible_b',
      ['verde','azul','azul',True]),
    L('XV-11','principio','Aplicar un principio de obligación con excepción y verificar su cumplimiento.',
      'e:categoria,ambito b:excepcion b:cumplida',
      lambda a,b,e,v:'fuera_de_ambito'if a!=b else'exenta'if e else'cumplida'if v else'incumplida',
      ['préstamo','préstamo',True,False]),
    L('XV-12','concepto','Distinguir contraejemplos de necesidad y de suficiencia en una definición.',
      'e:universo,dominio b:miembro b:rasgo',
      lambda a,b,m,r:'fuera_de_dominio'if a!=b else'no_es_necesario'if m and not r else'no_es_suficiente'if r and not m else'compatible',
      ['figuras','figuras',True,False]),
    L('XV-16','sistemas','Comparar dos sistemas respecto de su supuesto y su conclusión explícita.',
      'e:supuesto_a,supuesto_b e:conclusion_a,conclusion_b',
      lambda a,b,c,d:'coinciden_ambos'if a==b and c==d else'divergen_conclusiones'if a==b else'convergencia'if c==d else'divergen_ambos',
      ['A','B','C','C']),
    L('XIX-10','inspeccion','Detectar recuentos incompletos o duplicados en un informe de pruebas.',
      's:aprobadas,fallidas,total b:cerrado',
      lambda a,b,t,c:'duplicacion'if a+b>t else'cuadra'if a+b==t else'informe_incompleto'if c else'aun_en_curso',
      [16,2,20,True]),
    L('XIX-11','consecuencias','Comprobar el saldo observado y el mínimo exigido después de una acción.',
      'c:inicial,consumo,observado,reserva',
      lambda i,c,o,r:'efecto_inesperado'if i-c!=o else'bajo_reserva'if o<r else'efecto_previsto',
      [45,17,28,30]),
    L('XIX-19','seguimiento','Revisar si el avance declarado respeta el total y el plazo previsto.',
      'n:hechas,total n:hoy,plazo',
      lambda x,t,d,p:'exceso_de_tareas'if x>t else'terminada'if x==t else'atrasada'if d>p else'en_plazo',
      [3,5,12,10]),
    L('XIX-27','independencia','Revisar el acuerdo entre dos evaluaciones y la independencia de su autoría.',
      'e:autor_a,autor_b e:dictamen_a,dictamen_b b:mismo_caso',
      lambda a,b,x,y,c:'casos_distintos'if not c else'pedir_otra_revision'if a==b else'acuerdo_independiente'if x==y else'desacuerdo_independiente',
      ['Ana','Paz','aceptar','revisar',True]),
    L('XIX-35','incertidumbre','Resolver si un intervalo de duración cabe íntegro en un presupuesto.',
      'u:duracion,error,limite b:estimacion_valida',
      lambda x,e,l,ok:'volver_a_estimar'if not ok else'cabe'if x+e<=l else'no_cabe'if x-e>l else'pedir_precision',
      [25,4,26,True]),
    L('XIX-36','competencia','Comparar el dominio y el tamaño de una petición con el máximo ensayado.',
      'e:solicitado,ensayado n:tamano,maximo b:prueba_vigente',
      lambda a,b,x,m,v:'renovar_prueba'if not v else'dominio_desconocido'if a!=b else'excede_lo_probado'if x>m else'dentro_de_lo_probado',
      ['tablas','tablas',120,100,True]),
    L('XIX-39','cambio','Decidir si aceptar una propuesta según aciertos, coste y pruebas pendientes.',
      'n:antes,ahora n:coste,tope b:pendientes',
      lambda a,b,c,t,p:'esperar_pruebas'if p else'regresion'if b<a else'coste_excesivo'if c>t else'mejora'if b>a else'sin_mejora',
      [54,52,7,10,False]),
    L('XX-10','novedad','Distinguir una novedad, una corrección posterior y dos versiones incompatibles.',
      'e:clave,clave_previa e:valor,valor_previo n:turno,turno_previo',
      lambda a,b,x,y,t,u:'hecho_nuevo'if a!=b else'ya_conocido'if x==y else'correccion_posterior'if t>u else'conflicto'if t==u else'version_antigua',
      ['sede','sede','sur','norte',5,4])]

def structure(op,n):
    if op=='b':return [False,True]
    if op=='e':return [0,1]
    if op=='p':
        return [r for r in product(range(n),repeat=n)if r[0]==0 and all(r[i]<=max(r[:i])+1 for i in range(1,n))]
    if op=='t':
        return [r for r in product(range(n),repeat=n)if len(set(r))==max(r)+1]
    if op=='g':return list(product((-1,1),(-1,0,1)))
    if op in ('c','u'):return list(product((-1,0,1),(-1,0,1)))
    return [-1,0,1]

def values(op,mode,keys,part,rng,serial,offset):
    if op=='b':return [mode]
    if op in ('e','p'):
        order=[0,mode]if op=='e'else mode
        names=['Taller','Patio','Río','Jardín','Lago','Monte','Barrio','Plaza']
        prefix=['dato','ejemplo','área del','registro de'][part]
        return [f'{prefix} {names[i+offset]} {serial}'for i in order]
    start,width=[(2,125),(310,570),(4200,24600),(60000,110000)][part]
    val=lambda:rng.randrange(start,start+width)
    a,b,c,d=sorted(rng.sample(range(start,start+width),4))
    if op=='t':return [[a,b,c][i] for i in mode]
    if op=='n':
        return [a,a]if mode==0 else [a,b]if mode==-1 else[b,a]
    if op=='g':
        sign,relation=mode
        h,q,j=sorted([a,b,d])
        tol=[j,q,h][relation+1]
        low=val()
        return [low,low+q,tol] if sign>0 else [low+q,low,tol]
    if op=='s':return [a,b,a+b+mode*rng.randint(1,a)]
    if op=='z':
        # Include cases on both sides of the sum equality and vary all operands.
        z1,z2,z3=val(),val(),val()
        return [z1+z3,z2,z3,z1+z2+mode*min(z1,z2)] if rng.randrange(2)else [z3,z1+z2+mode*min(z1,z2),z1+z3,z2]
    if op=='c':
        direction,threshold=mode
        return [c+d+direction*a,d,c,c+threshold*b]
    if op=='u':
        side,eq=mode
        # Both large and small uncertainties, with equality at each endpoint.
        if side==0:
            return [a,c,b if eq==0 else a]
        return [c+d,c,c+d+side*(c+a*eq)]
    raise ValueError('Patrón del instructor desconocido')

def course(lesson,part,seed):
    rng=Random(seed)
    groups=lesson.groups()
    patterns=list(product(*(structure(op,len(k))for op,k in groups)))
    rng.shuffle(patterns)
    rows=[]
    seen=set()
    cap=[144,48,96,96][part]
    tries=0
    while len(rows)<cap:
        tries+=1
        if tries>10000:raise RuntimeError(lesson.name)
        mode=patterns[tries%len(patterns)]
        row={}
        for idx,((op,keys),v) in enumerate(zip(groups,mode,strict=True)):
            row.update(zip(keys,values(op,v,keys,part,rng,tries,idx*2),strict=True))
        if part>=2:row=dict(reversed(row.items()))
        sig=tuple(sorted(row.items()))
        if sig in seen:continue
        seen.add(sig)
        rows.append([row,lesson.label(row)])
    return rows

def series(i,lesson):
    return {k:course(lesson,p,180133+1009*i+100003*p)for p,k in enumerate(('train','exam','transfer'))}
