"""Thirty independent, resettable classroom environments, never shipped in the zipapp.

The teacher alone reads this notation. In a guard a..h are required facts,
A..H are absent facts. In an effect lower case sets facts, upper case clears
them. The last field is the observed cost. No demonstrations of plans.
"""
from dataclasses import dataclass


@dataclass
class World:
    code: str
    name: str
    domain: str
    facts: list
    actions: list
    laws: list
    demo: dict

    def observe(self,k,state):
        present,absent,added,removed,price=self.laws[k]
        if not present<=state or absent&state:
            return None
        return (state-removed)|added,price


def make(code,name,domain,columns,initial,goal,actions):
    facts=columns.split()
    assert len(facts)==len(set(facts))==8
    def split(s):
        if s=='-':return frozenset(),frozenset()
        assert s and set(s.lower())<=set('abcdefgh') and len(s)==len(set(s.lower())),(name,s)
        return tuple(frozenset(facts[ord(k.lower())-97]for k in s if k.isupper()==negative)
                     for negative in (False,True))
    keys=[]
    rules=[]
    for entry in actions.split():
        key,guard,change,cost=entry.split(':')
        assert key not in keys and len(guard)<=3 and change!='-'
        keys.append(key)
        rules.append((*split(guard),*split(change),int(cost)))
    start,neg=split(initial)
    assert not neg
    finish,without=split(goal)
    demo=dict(inicio=sorted(start),meta=sorted(finish))
    if without:demo['sin']=sorted(without)
    return World(code,name,domain,facts,keys,rules,demo)


def lessons():
    return [
    make('III-04','recarga','Aprender por ensayo el coste y el consumo de energía de un recorrido simulado y minimizar la penalización acumulada.',
         'bateria tarjeta anden puente bateria_extra sensor destino entrega','-','h',
         'cargar:-:a:2 pedir_tarjeta:-:b:1 avanzar:ab:cA:1 reserva:a:e:2 cruzar:ce:dE:2 validar:bd:f:1 '
         'llegar:df:g:1 entregar:g:h:1 transporte:bc:g:10 recargar:ca:e:1 lanzadera:aC:dA:9'),
    make('III-21','digitalizar','Aprender el orden para convertir una hoja en un documento consultable, con corrección de errores antes de su archivo.',
         'hoja imagen contraste texto errores indice revisado archivo','a','hE',
         'escanear:a:b:2 limpiar:b:cD:2 leer:bC:de:2 reconocer:bc:dE:2 corregir:de:Eg:4 '
         'indexar:dE:f:1 revisar:dE:g:2 archivar:fgE:h:1 transcribir:a:dgE:12'),
    make('IV-10','discurso','Organizar la preparación de un discurso que incluya un argumento, un ejemplo y un cierre ensayado.',
         'audiencia tesis ejemplo orden apertura cierre borrador ensayo','-','h',
         'definir_publico:-:a:1 idear:a:b:2 ilustrar:b:c:2 ordenar:bc:d:1 abrir:ad:e:1 '
         'cerrar:bd:f:1 integrar:ef:g:2 practicar:g:h:2 bosquejar:abc:def:9 cambiar_ejemplo:bc:DEFGH:1'),
    make('IV-23','manual','Preparar una guía técnica y comprobar su ejemplo después de la última edición.',
         'alcance requisitos pasos ejemplo comprobado revision cambio listo','-','hG',
         'delimitar:-:a:1 enumerar:a:b:1 redactar:b:c:3 incluir:c:d:1 probar:d:eG:2 '
         'editar:c:gEFH:1 revisar:ceG:f:2 aprobar:efG:h:1 importar:a:bcdg:6 validar_plantilla:dg:efG:6'),
    make('IV-24','articulo','Planificar las secciones de un informe científico y comprobar las referencias antes del cierre.',
         'objetivo protocolo datos resultados discusion citas resumen manuscrito','a','h',
         'describir:a:b:2 organizar:b:c:1 calcular:bc:d:2 interpretar:ad:e:2 '
         'citar:b:f:2 sintetizar:de:g:1 cerrar:bfg:h:1 integrar:cd:eg:5 revisar_datos:c:DEGH:1 preparar_anexo:a:bf:5'),
    make('V-25','reparto','Encontrar una ruta económica para dos entregas con recogidas, transbordos y retorno al origen.',
         'zona_norte zona_sur paquete_a paquete_b entrega_a entrega_b retorno recibo','-','hAB',
         'cargar_a:ABE:c:1 cargar_b:ABF:d:1 norte:AB:aG:2 sur:AB:bG:3 transbordo:a:bA:2 regreso_norte:b:aB:3 '
         'dejar_a:ac:eC:1 dejar_b:bd:fD:1 volver_norte:a:gA:2 volver_sur:b:gB:2 confirmar:efg:h:1 mensajeria:cd:efCD:13'),
    make('VI-05','refactor','Ordenar una refactorización simulada preservando una referencia y repitiendo la verificación tras cada cambio.',
         'referencia pruebas extraido nombres compilado equivalente limpio listo','-','h',
         'medir:-:a:2 cubrir:a:b:3 extraer:b:cEFGH:2 renombrar:c:dEFH:1 compilar:cd:e:2 '
         'contrastar:abe:f:1 limpiar:f:g:1 aceptar:fg:h:1 transformar:b:cdEFGH:5 comprobar_todo:bd:efg:7'),
    make('VI-06','depurar','Elegir pasos de depuración para reproducir un fallo, aislar la causa y contrastar la corrección.',
         'fallo registro caso_minimo causa parche compilado verificado cerrado','a','hA',
         'observar:a:b:1 reducir:ab:c:2 localizar:bc:d:1 corregir:d:eFG:2 reconstruir:e:f:1 '
         'verificar_caso:cf:gA:2 cerrar:gA:h:1 rastreo:a:bcd:7 repetir_completo:bf:gA:5 deshacer:e:aEFGH:2'),
    make('VI-07','compilar','Planificar una compilación incremental con dos unidades y una dependencia compartida.',
         'fuentes cabecera objeto_a objeto_b biblioteca enlace prueba binario','a','h',
         'generar:a:b:1 compilar_a:ab:c:3 compilar_b:ab:d:2 recuperar_cache:ab:cd:4 biblioteca:a:e:2 '
         'enlazar:cde:f:2 comprobar:f:g:1 empaquetar:fg:h:1 regenerar:a:bCDFGH:1 construir:a:bcdef:14'),
    make('VI-16','concurrencia','Planificar el acceso exclusivo de dos tareas a un recurso, liberándolo antes de terminar.',
         'turno_a turno_b hecho_a hecho_b verificado_a verificado_b integrado terminado','-','hAB',
         'tomar_a:ABC:a:1 tomar_b:ABD:b:2 tarea_a:aB:c:2 tarea_b:bA:d:2 soltar_a:ac:Ae:1 soltar_b:bd:Bf:1 '
         'unir:ef:g:1 terminar:gAB:h:1 serie:AB:cdef:12 cancelar_a:a:A:1 cancelar_b:b:B:1'),
    make('VI-17','paralelo','Coordinar dos ramas de cálculo y una barrera de reunión con costes de ejecución alternativos.',
         'particion izquierda derecha cola_a cola_b resultado_a resultado_b reunido','-','hDE',
         'dividir:-:abc:2 lanzar_a:bF:d:1 lanzar_b:cG:e:1 finalizar_a:d:fD:2 finalizar_b:e:gE:3 '
         'conjunto:ade:fgDE:4 reunir:afg:h:1 secuencial:abc:fg:9 recuperar:a:f:6'),
    make('VI-38','cobertura','Formar una batería de pruebas que cubra valores límite, entradas vacías y casos ordinarios con el menor coste.',
         'contrato normal vacio limite oraculo ejecutado completo informe','a','h',
         'ejemplo:a:bFH:1 borde:a:dFH:3 sin_datos:a:cFH:2 parametrizar:a:bcdFH:5 '
         'esperado:a:e:2 ejecutar:e:f:1 comprobar:bcd:g:1 informar:efg:h:1 combinar:ac:bdFH:2'),
    make('VI-50','migracion','Ordenar el traslado simulado de una función entre lenguajes con comparación de salidas y reversión.',
         'contrato referencia convertido adaptador compilado equivalente conmutado respaldo','-','gh',
         'contrato:-:a:1 capturar:a:b:2 respaldar:b:h:1 portar:ab:cEFG:3 interfaz:c:d:1 '
         'compilar:cd:e:3 comparar:be:f:2 cambiar:fh:g:1 volver:gh:G:1 importar:ab:cde:8'),
    make('VII-12','paquetes','Resolver requisitos y conflictos de instalación en un registro de paquetes completamente simulado.',
         'indice legado base puente motor complemento verificado listo','b','hB',
         'actualizar:-:a:1 quitar_legado:b:B:2 base:aB:c:2 compatibilidad:c:d:1 '
         'instalar_motor:cd:e:2 extension:e:f:2 verificar:efB:g:1 terminar:g:h:1 conjunto:aB:cdef:8 migrar:ab:Bcd:6'),
    make('VII-16','versionado','Planificar la incorporación de cambios locales y corregir un conflicto antes de registrar una revisión simulada.',
         'cambios remoto conflicto integrado probado preparado revision historial','a','hC',
         'consultar:-:b:1 integrar:ab:cdEF:2 resolver:cd:C:2 rehacer:ab:dCEF:6 probar:dC:e:2 '
         'preparar:aeC:f:1 registrar:efC:gA:1 anotar:g:h:1 editar:d:aEFG:1'),
    make('VII-19','despliegue','Simular la promoción de una versión tras pruebas, ensayo limitado y observación, con opción de retroceso.',
         'paquete pruebas respaldo ensayo medido incidente activo estable','a','hF',
         'probar:a:b:2 guardar:a:c:1 piloto:bc:d:3 medir:d:e:2 resolver:f:FEG:2 '
         'promover:deF:g:1 confirmar:egF:h:1 retroceder:cg:GDHE:1 ensayo_extenso:abc:deF:8'),
    make('VII-29','rescate','Ordenar la recuperación hipotética de un documento sobre una copia y verificar su contenido.',
         'origen copia catalogo fragmentos reconstruido verificado destino recuperado','a','h',
         'duplicar:a:b:3 inventariar:b:c:2 buscar:bc:d:2 reconstruir:d:e:3 '
         'comprobar:be:f:1 preparar:-:g:2 guardar:fg:h:1 localizar:b:cd:5 leer_copia:bc:e:6'),
    make('VII-31','entorno','Resolver los requisitos de un entorno de desarrollo simulado y verificar el aislamiento antes de su uso.',
         'proyecto interprete aislado dependencias ajustes prueba conflicto preparado','ag','hG',
         'elegir:a:b:1 aislar:b:cG:2 resolver:acG:d:3 configurar:c:e:1 probar:deG:f:1 '
         'aceptar:cf:h:1 plantilla:a:bcdeG:8 reparar:bg:GcDFH:4 reinstalar:b:cGDEFH:2'),
    make('VII-32','cruzada','Planear una compilación cruzada abstracta comprobando el destino, las bibliotecas y la prueba del artefacto.',
         'destino compilador entorno fuentes objetos enlace validado entrega','d','h',
         'destino:-:a:1 cadena:a:b:3 bibliotecas:a:c:2 traducir:abd:e:2 enlazar:ce:f:3 '
         'validar:af:g:1 entregar:fg:h:1 kit:a:bc:4 reconstruir:bcd:efG:6 cambiar:a:BCEFGH:1'),
    make('VIII-02','entrenamiento','Ordenar la preparación, el ajuste y la evaluación de un modelo simulado sin reutilizar una validación obsoleta.',
         'datos particion normalizado pesos entrenado validado registrado exportado','a','h',
         'separar:a:b:1 escalar:b:c:2 iniciar:-:d:1 ajustar:bcd:eFGH:4 evaluar:be:f:2 '
         'registrar:ef:g:1 exportar:fg:h:1 reanudar:bc:deFGH:6 reajustar:e:FGH:2'),
    make('VIII-38','agente','Planificar una consulta con información incompleta, herramientas intercambiables y una condición de verificación.',
         'objetivo contexto aclarado fuente herramienta respuesta contrastado completo','a','h',
         'leer:a:b:1 aclarar:ab:c:2 buscar:c:d:2 seleccionar:bd:e:1 consultar:de:f:2 '
         'contrastar:cf:g:2 responder:fg:h:1 resolver_local:bc:f:7 preguntar:a:bc:4 fuente_directa:cd:ef:4'),
    make('VIII-45','componer','Componer transformaciones compatibles para pasar de una tabla de registros a un informe comprobado.',
         'entrada filas grupos totales contraste grafico texto informe','a','h',
         'separar:a:b:1 agrupar:b:c:2 sumar:c:d:2 cotejar:ad:e:1 dibujar:d:f:1 narrar:de:g:2 '
         'unir:efg:h:1 resumir:b:cd:5 informe_texto:eg:h:4 rehacer:b:CDEFGH:1'),
    make('X-01','investigar','Organizar una investigación simulada que requiere una predicción previa, observaciones y una conclusión contrastada.',
         'pregunta hipotesis prediccion protocolo observaciones contraste replica conclusion','-','h',
         'preguntar:-:a:1 proponer:a:b:1 predecir:bE:c:2 preparar:c:d:2 observar:d:e:3 '
         'contrastar:ce:f:1 repetir:df:g:3 concluir:fg:h:1 diseno:abE:cd:5 reiniciar:e:CDEFGH:1'),
    make('X-10','variables','Preparar un contraste aislando dos fuentes de variación y repitiendo la medición si cambia una condición.',
         'referencia luz temperatura calibrado variable medicion_a medicion_b contraste','-','h',
         'referencia:-:a:1 luz:a:b:1 temperatura:a:c:2 calibrar:bc:d:1 base:adE:f:2 variar:f:e:1 '
         'segunda:de:g:2 comparar:fg:h:1 camara:a:bcd:5 restablecer:e:EGH:1'),
    make('X-13','replicar','Planificar una réplica con protocolo fijado, muestra independiente y comparación de resultados.',
         'protocolo original nueva_muestra entorno replica diferencia tolerancia dictamen','ab','h',
         'muestrear:a:c:2 configurar:a:d:2 fijar_umbral:aE:g:1 repetir:cdg:e:3 '
         'comparar:be:f:1 dictaminar:fg:h:1 repetir_fuera:acg:e:6 limpiar:e:EFH:1 preparar:a:cdg:6'),
    make('X-30','validar','Construir un plan de validación independiente separando los datos usados para ajustar de la muestra reservada.',
         'muestra reserva ajuste congelado solapamiento prueba comprobacion dictamen','ae','hE',
         'reservar:a:b:1 separar:ab:E:2 entrenar:abE:cDFGH:2 ajustar:bcE:DFGH:3 congelar:c:d:1 '
         'probar:bdE:f:2 verificar:df:g:2 emitir:gE:h:1 reevaluar:f:DFGH:1 auditoria:bdE:fg:5'),
    make('XIV-18','pedidos','Ordenar operaciones de preparación de un pedido con reserva, comprobación y lotes alternativos.',
         'pedido reserva lote_a lote_b completo etiqueta control listo','a','h',
         'reservar:a:b:1 recoger_a:b:c:2 recoger_b:b:d:3 lote:ab:cd:4 agrupar:cd:e:1 '
         'rotular:ae:f:2 comprobar:be:g:2 finalizar:fg:h:1 corregir:f:FGH:1'),
    make('XVI-04','colaborar','Coordinar dos aportes a un documento compartido y volver a revisarlo tras una discrepancia.',
         'acuerdo parte_a parte_b discrepancia integrado revisado consenso aprobado','-','hD',
         'acordar:-:a:1 redactar_a:a:b:3 redactar_b:a:c:2 integrar:bc:ed:2 resolver:de:Dg:2 '
         'revisar:eD:f:1 aprobar:fgD:h:1 coeditar:abc:egD:5 cambiar:e:dFGH:1'),
    make('XVIII-07','mover','Planificar movimientos en un tablero de fichas con un paso estrecho y un desvío, sin conexión con dispositivos.',
         'inicio centro norte sur llave paso meta depositada','a','h',
         'avanzar:a:bA:1 subir:b:cB:1 desviar:b:dB:2 tomar:c:e:1 volver:c:bC:1 abrir:be:f:1 '
         'pasar:bf:gB:1 rodear:d:gD:6 dejar:g:h:1 regresar:d:bD:2'),
    make('XIX-33','restaurar','Recuperar el avance de una sesión de práctica tras una interrupción sin aceptar una copia sin verificar.',
         'copia sello fallo aislado restaurado historial verificado reanudado','ac','hC',
         'comprobar:a:b:1 aislar:c:d:1 restaurar:bd:eC:2 recuperar:ae:f:2 verificar:ef:g:1 '
         'reanudar:gC:h:1 respaldo_remoto:d:abeC:6 reconstruir:bd:efC:5 interrumpir:h:cGH:1'),
    ]
