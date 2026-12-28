"""Taller de funciones aritméticas puras. Nunca importa ni ejecuta el archivo recibido.

Las mutaciones se eligen con ejemplos de ajuste. Los controles pueden vetar
una propuesta, nunca seleccionar otra. El texto se edita en un único token y
se vuelve a interpretar el árbol de la nueva fuente para respetar precedencias.
"""
import ast
import io
import json
import math
import operator
import re
import sys
import tokenize

BIN = {
    ast.Add: ('+', operator.add), ast.Sub: ('-', operator.sub),
    ast.Mult: ('*', operator.mul), ast.Div: ('/', operator.truediv),
    ast.FloorDiv: ('//', operator.floordiv), ast.Mod: ('%', operator.mod),
    ast.Pow: ('**', operator.pow),
}
UNI = {ast.USub: ('-', operator.neg), ast.UAdd: ('+', operator.pos)}
CONSTANTES = (0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 24, 30, 60, 100, 360, 365, 1000, 3600)
MAXIMO = 2**53 - 1


class NoAdmitido(Exception):
    pass


def exigir(bien, motivo='Solo puedo revisar funciones aritméticas puras de tamaño limitado.'):
    if not bien:
        raise NoAdmitido(motivo)


def numero(n):
    return type(n) in (int, float) and -MAXIMO <= n <= MAXIMO and math.isfinite(n)


def sin_docstring(bloque):
    if bloque and isinstance(bloque[0], ast.Expr):
        v = bloque[0].value
        if isinstance(v, ast.Constant) and type(v.value) is str:
            return bloque[1:]
    return bloque


def validar_firma(fn):
    exigir(isinstance(fn, ast.FunctionDef) and not fn.decorator_list and
           not getattr(fn, 'type_params', None) and not fn.name.startswith('__'))
    a = fn.args
    exigir(not (a.vararg or a.kwarg or a.kwonlyargs or a.defaults))
    args = a.posonlyargs + a.args
    nombres = tuple(x.arg for x in args)
    exigir('__debug__' not in nombres)
    exigir(1 <= len(nombres) <= 6 and len(nombres) == len(set(nombres)),
           'Necesito entre uno y seis parámetros posicionales distintos.')
    for n in [fn.returns] + [x.annotation for x in args]:
        exigir(n is None or (isinstance(n, ast.Name) and n.id in ('float', 'int')),
               'Solo admito anotaciones int y float.')
    return nombres


def expresion(n, disponibles, puntos, nivel=0):
    """Convierte una expresión validada en un árbol numérico sin llamadas externas."""
    exigir(nivel <= 14)
    if isinstance(n, ast.Name):
        exigir(n.id in disponibles, 'La función debe depender de sus parámetros o de sus variables locales.')
        if puntos is not None:
            puntos.append((n, 'referencia', tuple(disponibles)))
        return ('v', n.id)
    if isinstance(n, ast.Constant):
        exigir(numero(n.value) and abs(n.value) <= 1_000_000_000)
        if puntos is not None:
            opciones = set(CONSTANTES)
            if type(n.value) is int:
                opciones.update((n.value - 1, n.value + 1))
            puntos.append((n, 'constante', tuple(str(v) for v in sorted(opciones)
                                                if 0 <= v <= 1_000_000_000 and v != n.value)))
        return ('n', n.value)
    if isinstance(n, ast.UnaryOp) and type(n.op) in UNI:
        _, accion = UNI[type(n.op)]
        if puntos is not None:
            puntos.append((n, 'signo', ('-', '+')))
        return ('u', accion, expresion(n.operand, disponibles, puntos, nivel + 1))
    exigir(isinstance(n, ast.BinOp) and type(n.op) in BIN,
           'Admito números, parámetros, variables locales y operadores +, -, *, /, //, %, **.')
    if isinstance(n.op, ast.Pow):
        exigir(isinstance(n.right, ast.Constant) and type(n.right.value) is int and 0 <= n.right.value <= 6,
               'El exponente debe ser un entero literal de 0 a 6.')
    _, accion = BIN[type(n.op)]
    if puntos is not None:
        puntos.append((n, 'operador', tuple(s for s, _ in BIN.values())))
    return ('b', accion, expresion(n.left, disponibles, puntos, nivel + 1),
            expresion(n.right, disponibles, puntos, nivel + 1))


def analizar(codigo, objetivo, puntos=None):
    arbol = ast.parse(codigo, mode='exec')
    exigir(len(arbol.body) <= 12 and sum(1 for _ in ast.walk(arbol)) <= 400)
    nombres = set()
    seleccion = None
    for fn in sin_docstring(arbol.body):
        args = validar_firma(fn)
        exigir(fn.name not in nombres, 'Hay dos funciones con el mismo nombre.')
        nombres.add(fn.name)
        bloque = sin_docstring(fn.body)
        exigir(0 < len(bloque) <= 9 and isinstance(bloque[-1], ast.Return))
        disponibles = list(args)
        asignaciones = []
        sitios = puntos if fn.name == objetivo else None
        for ins in bloque[:-1]:
            exigir(isinstance(ins, ast.Assign) and len(ins.targets) == 1 and isinstance(ins.targets[0], ast.Name))
            nombre = ins.targets[0].id
            exigir(nombre != '__debug__' and nombre not in disponibles, 'Necesito un nombre nuevo para cada asignación intermedia.')
            asignaciones.append((nombre, expresion(ins.value, disponibles, sitios)))
            disponibles.append(nombre)
        resultado = expresion(bloque[-1].value, disponibles, sitios)
        if fn.name == objetivo:
            seleccion = args, asignaciones, resultado
    exigir(seleccion, 'No encontré la función solicitada.')
    return seleccion


def evaluar(n, entorno):
    if n[0] == 'v':
        return entorno[n[1]]
    if n[0] == 'n':
        return n[1]
    a = evaluar(n[2], entorno)
    x = n[1](a) if n[0] == 'u' else n[1](a, evaluar(n[3], entorno))
    if not numero(x):
        raise ArithmeticError
    return x


def medir(programa, entrada):
    args, asignaciones, resultado = programa
    entorno = dict(zip(args, entrada))
    try:
        for nombre, n in asignaciones:
            entorno[nombre] = evaluar(n, entorno)
        return evaluar(resultado, entorno)
    except ArithmeticError:
        return None


def coincide(x, y):
    if x is None or y is None:
        return False
    if type(x) is int and type(y) is int:
        return x == y
    # Admitir solo unas pocas unidades del último lugar, incluso en enteros grandes.
    return x == y or (abs(x - y) < 1e-8 and abs(x - y) <= 8 * max(math.ulp(x), math.ulp(y)))


def contar(programa, grupo):
    return sum(coincide(medir(programa, x), y) for x, y in grupo)


def tokens(codigo):
    # tokenize mide columnas en caracteres. El AST las mide en bytes UTF-8.
    filas = codigo.split('\n')
    bases = [0]
    for fila in filas:
        bases.append(bases[-1] + len(fila) + 1)
    lista = []
    for i, t in enumerate(tokenize.generate_tokens(io.StringIO(codigo).readline)):
        exigir(i < 900, 'La función contiene demasiados elementos para esta revisión.')
        if t.type not in (tokenize.NAME, tokenize.NUMBER, tokenize.OP):
            continue
        linea, col = t.start
        byte = len(filas[linea - 1][:col].encode('utf8'))
        lista.append((t.string, (linea, byte), bases[linea - 1] + col, col + 1))
    return lista


def lugar(n, tipo, fichas):
    inicio = (n.lineno, n.col_offset)
    if tipo == 'operador':
        a = (n.left.end_lineno, n.left.end_col_offset)
        b = (n.right.lineno, n.right.col_offset)
        esperada = BIN[type(n.op)][0]
        opciones = [f for f in fichas if f[0] == esperada and a <= f[1] < b]
    else:
        opciones = [f for f in fichas if f[1] == inicio]
    exigir(len(opciones) == 1, 'No pude localizar una edición inequívoca en la fuente.')
    return opciones[0]


def cambios(codigo, funcion, puntos, fichas):
    total = 0
    for n, tipo, opciones in puntos:
        original, (linea, _), inicio, col = lugar(n, tipo, fichas)
        for valor in opciones:
            if valor == original:
                continue
            total += 1
            exigir(total <= 320, 'La expresión admite demasiados cambios para un ensayo acotado.')
            nuevo = codigo[:inicio] + valor + codigo[inicio + len(original):]
            if len(nuevo.encode('utf8')) > 16384:
                continue
            try:
                modelo = analizar(nuevo, funcion)
            except (SyntaxError, NoAdmitido):
                continue
            yield nuevo, modelo, dict(tipo=tipo, antes=original, despues=valor, linea=linea, columna=col)


def revisar_casos(casos, n):
    exigir(set(casos).issubset({'funcion', 'ejemplos', 'control'}), 'Campos desconocidos en la tabla de pruebas.')
    d, c = casos.get('ejemplos', []), casos.get('control', [])
    exigir(type(d) is list and type(c) is list and len(d) <= 64 and len(c) <= 64,
           'Cada serie admite hasta 64 filas.')
    vistas = set()
    for fila in d + c:
        exigir(type(fila) is list and len(fila) == 2 and type(fila[0]) is list and len(fila[0]) == n and
               all(numero(v) for v in fila[0]) and numero(fila[1]),
               'Cada ejemplo requiere una lista de argumentos numéricos y un resultado finito.')
        x = tuple(fila[0])
        exigir(x not in vistas, 'Hay entradas repetidas. Las pruebas de control deben ser distintas del ajuste.')
        vistas.add(x)
    return d, c, vistas


def discriminante(alternativas, n, excluidas):
    for i in range(32):
        entrada = [((2 * j + 1) * (i + 3) + j * j) % 19 - 7 for j in range(n)]
        if tuple(entrada) in excluidas:
            continue
        predicciones = [medir(a[1], entrada) for a in alternativas]
        if None not in predicciones and any(not coincide(predicciones[0], x) for x in predicciones[1:]):
            return entrada
    return None


def salida(estado, detalle, **datos):
    r = dict(estado=estado, detalle=detalle, codigo=None, linea=None, cambio=None,
             antes=0, despues=0, total=0, siguiente=None, pregunta=None)
    r.update(datos)
    return r


def reparar(datos):
    exigir(type(datos) is dict)
    codigo, casos = datos.get('codigo'), datos.get('casos')
    exigir(type(codigo) is str and 0 < len(codigo.encode('utf8')) <= 16384 and '\x00' not in codigo,
           'Admito una fuente UTF-8 de hasta 16 KiB.')
    exigir(type(casos) is dict and type(casos.get('funcion')) is str)
    nombre = casos['funcion']
    exigir(nombre.isidentifier() and len(nombre) <= 80)
    exigir(not re.search(r'\r(?!\n)', codigo), 'Usa saltos de línea LF o CRLF.')
    codificacion, _ = tokenize.detect_encoding(io.BytesIO(codigo.encode('utf8')).readline)
    exigir(codificacion == 'utf-8', 'El encabezado debe declarar UTF-8 o no indicar codificación.')
    fichas = tokens(codigo)
    puntos = []
    programa = analizar(codigo, nombre, puntos)
    d, c, vistas = revisar_casos(casos, len(programa[0]))
    if len(d) < 3 or len(c) < 2:
        return salida('insuficiente', 'Necesito al menos tres ejemplos de ajuste y dos controles con entradas distintas.')

    # La elección se cierra antes de puntuar los controles.
    aciertos = contar(programa, d)
    probadas, alternativas = 0, []
    if aciertos < len(d):
        for texto, modelo, cambio in cambios(codigo, nombre, puntos, fichas):
            probadas += 1
            if all(coincide(medir(modelo, x), y) for x, y in d):
                alternativas.append((texto, modelo, cambio))

    base = contar(programa, c)
    total = len(d) + len(c)
    informe = dict(antes=aciertos + base, despues=aciertos + base, total=total,
                   probadas=probadas, compatibles=len(alternativas),
                   ajuste=dict(antes=aciertos, despues=aciertos, total=len(d)),
                   control=dict(antes=base, despues=base, total=len(c)))
    if aciertos == len(d):
        if base == len(c):
            return salida('correcto', 'La función ya cumple todos los casos suministrados.', **informe)
        return salida('insuficiente', 'El ajuste ya pasa pero el control falla. Necesito nuevos ejemplos que muestren el fallo.', **informe)
    if not alternativas:
        return salida('sin_solucion', 'Ninguna edición de un solo elemento resolvió todos los ejemplos.', **informe)
    if len(alternativas) > 1:
        siguiente = discriminante(alternativas, len(programa[0]), vistas)
        pregunta = ('¿Qué resultado esperas de ' + nombre + '(' + ', '.join(map(str, siguiente)) + ')?'
                    if siguiente else '¿Puedes precisar la regla o añadir ejemplos distintos?')
        return salida('ambiguo', 'Varias modificaciones encajan con el ajuste. No elegí con los controles.',
                      siguiente=siguiente, pregunta=pregunta, **informe)
    nuevo, modelo, cambio = alternativas[0]
    aciertos_control = contar(modelo, c)
    if aciertos_control != len(c):
        return salida('sin_solucion', 'La única propuesta falló en el control apartado. Conservé la fuente.',
                      ensayo=dict(ajuste=len(d), control=aciertos_control), **informe)
    informe['despues'] = total
    informe['ajuste']['despues'] = len(d)
    informe['control']['despues'] = len(c)
    return salida('reparado', 'Una edición encajó con el ajuste y superó todos los controles. Alcance limitado a esas pruebas.',
                  codigo=nuevo, linea=cambio['linea'], cambio=cambio, **informe)


def main():
    try:
        raw = sys.stdin.buffer.read(65537)
        exigir(len(raw) <= 65536)
        r = reparar(json.loads(raw.decode('utf8')))
    except NoAdmitido as e:
        r = salida('rechazado', str(e))
    except (SyntaxError, ValueError, LookupError, TypeError, OverflowError, RecursionError, tokenize.TokenError):
        r = salida('rechazado', 'No pude interpretar con seguridad la función o su tabla de ejemplos.')
    sys.stdout.buffer.write(json.dumps(r, ensure_ascii=False, allow_nan=False).encode('utf8'))


if __name__ == '__main__':
    main()
