"""FRANKY's C/C++ terminal and runtime diagnostics, using local trusted fixtures only."""
from pathlib import Path
import hashlib
import json
import os
import subprocess
import tempfile

APP = Path(__file__).resolve().parents[1] / 'bin' / 'franky-mx'


def run(work, tasks, *, ok=True, allow=True, parse=True):
    plan = work.parent / 'plan.json'
    plan.write_text(json.dumps({'tasks': tasks}))
    command = [str(APP), 'run', str(work), str(plan)]
    if allow:
        command.append('--allow-exec')
    proc = subprocess.run(command, capture_output=True, text=True, timeout=65)
    assert (proc.returncode == 0) == ok, (proc.returncode, proc.stdout, proc.stderr)
    if not parse:
        return {}
    events = [json.loads(line) for line in proc.stdout.splitlines()]
    final = {e['task']: e for e in events if e['event'] in ('task_verified', 'task_failed')}
    assert len(final) == len(tasks), (proc.stdout, proc.stderr)
    for i in range(len(tasks)):
        assert final[i]['event'] == ('task_verified' if ok else 'task_failed'), final[i]
    return {i: event['result'] for i, event in final.items()}


def main():
    with tempfile.TemporaryDirectory() as td:
        work = Path(td) / 'project'
        work.mkdir()
        (work / 'suma.c').write_text('#include <stdio.h>\nint main(void){printf("%d\\n",6*7);return 0;}\n')
        (work / 'saludo.cpp').write_text('#include <iostream>\nint main(){std::cout<<"Franky!"<<std::endl;}\n')
        (work / 'mal.c').write_text('int main(void){\n return no_existe;\n}\n')
        (work / 'overflow.c').write_text(
            '#include <limits.h>\nint main(void){\n volatile int n=INT_MAX;\n return n+1;\n}\n')
        (work / 'memoria.c').write_text(
            '#include <stdlib.h>\nint main(void){\n volatile int *a=malloc(sizeof(int));\n'
            ' if(!a) return 9;\n free((void*)a);\n return *a;\n}\n')
        (work / 'nonzero.c').write_text('int main(void){return 3;}\n')
        (work / 'bucle.c').write_text('int main(void){for(;;){}return 0;}\n')
        (work / 'volumen.c').write_text('#include <stdio.h>\nint main(void){for(int i=0;i<90000;i++) putchar(65);return 0;}\n')
        (work / 'controles.c').write_text(
            '#include <stdio.h>\nint main(void){putchar(27);putchar(255);puts("Hola");return 0;}\n')
        (work / 'funciones.mx').write_text(
            'backend system;\nfn suma(a: u64, b: u64) -> u64 { return a+b; }\n'
            'fn maximo() -> u64 { return ~0; }\n')
        (work / 'error.mx').write_text(
            'backend system;\nfn roto() -> u64 {return 2 + ;}\n')

        build = dict(tool='terminal', action='build', source='suma.c', destination='suma.elf')
        run(work, [build], ok=False, allow=False, parse=False)
        assert not (work / 'suma.elf').exists()
        print('Devtools: permiso explícito de ejecución comprobado')
        mx = dict(tool='terminal', source='funciones.mx')
        addition = dict(mx, action='test', entry='suma', args=[40, 2], expected_value='42')
        maximum = dict(mx, action='test', entry='maximo', expected_value='18446744073709551615')
        results = run(work, [mx, addition, maximum])
        assert results[0]['action'] == 'check' and results[0]['check']['code'] == 0
        assert results[1]['value'] == '42' and results[1]['value_matches']
        assert results[2]['value'] == maximum['expected_value']
        error = run(work, [dict(addition, expected_value='43')], ok=False)[0]
        assert error['failed_stage'] == 'assert_value' and error['value'] == '42'
        error = run(work, [dict(mx, source='error.mx')], ok=False)[0]
        assert error['failed_stage'] == 'check' and error['diagnostics'][0]['line'] == 2
        run(work, [dict(addition, args=[-1])], ok=False, parse=False)
        run(work, [dict(addition, entry='--help')], ok=False, parse=False)
        print('Devtools: validación MX, pruebas de funciones u64 y errores comprobados')
        tasks = [build,
                 dict(tool='terminal', action='test', source='saludo.cpp', expected_stdout='Franky!\n'),
                 dict(tool='debug', source='suma.c', expected_stdout='42\n'),
                 dict(tool='terminal', action='test', source='suma.c', expected_stdout='42\n')]
        results = run(work, tasks)
        data = (work / 'suma.elf').read_bytes()
        assert data.startswith(b'\x7fELF\x02')
        assert not (os.stat(work / 'suma.elf').st_mode & 0o111)
        assert results[0]['elf_sha256'] == hashlib.sha256(data).hexdigest()
        assert 'test' not in results[0] and results[0]['compile']['code'] == 0
        for i in range(1, 4):
            assert results[i]['stdout_matches'] and results[i]['test']['code'] == 0
            assert results[i]['compile']['wall_us'] > 0
        assert results[2]['instrumentation'] == 'ASan+UBSan'
        print('Devtools: ELF64, C17, C++17, salida esperada y prueba instrumentada sanos')
        run(work, [build], ok=False, parse=False)
        assert (work / 'suma.elf').read_bytes() == data
        error = run(work, [dict(tool='terminal', source='mal.c')], ok=False)[0]
        assert error['failed_stage'] == 'compile' and error['compile']['code'] != 0
        assert any(d.get('file') == 'mal.c' and d.get('line') == 2 and d.get('column')
                   and d.get('severity') == 'error' for d in error['diagnostics']), error
        for file, origin, line in [('overflow.c', 'ubsan', 4), ('memoria.c', 'asan', 6)]:
            bad = run(work, [dict(tool='debug', source=file)], ok=False)[0]
            assert bad['failed_stage'] == 'test'
            assert any(d.get('origin') == origin for d in bad['diagnostics']), bad
            assert any(f.get('file') == file and f.get('line') == line
                       for f in bad['frames'] + bad['diagnostics']), bad
        print('Devtools: diagnóstico de compilador, desbordamiento firmado y uso tras liberar con líneas de fuente')
        error = run(work, [dict(tool='terminal', action='test', source='nonzero.c')], ok=False)[0]
        assert error['test']['code'] == 3 and error['failed_stage'] == 'test'
        error = run(work, [dict(tool='terminal', action='test', source='bucle.c',
                                timeout_ms=1500)], ok=False)[0]
        assert error['test']['timed_out'], error
        error = run(work, [dict(tool='terminal', action='test', source='suma.c',
                                destination='denegado.elf', expected_stdout='0\n')], ok=False)[0]
        assert not (work / 'denegado.elf').exists() and error['failed_stage'] == 'assert_stdout'
        assert error['test']['stdout'] == '42\n' and not error['stdout_matches']
        error = run(work, [dict(tool='terminal', action='test', source='volumen.c',
                                expected_stdout='A' * 1024)], ok=False)[0]
        assert error['test']['truncated'] and len(error['test']['stdout']) <= 32768
        r = run(work, [dict(tool='terminal', action='test', source='controles.c')])[0]
        assert 'Hola' in r['test']['stdout'] and '\x1b' not in r['test']['stdout']
        run(work, [dict(tool='terminal', action='test', source='../suma.c')], ok=False, parse=False)
        run(work, [dict(tool='terminal', action='test', source='suma.c', timeout_ms=-5)],
            ok=False, parse=False)
        print('Devtools: errores, tiempo límite, salida acotada, validación, controles y no sobrescritura comprobados')


if __name__ == '__main__':
    main()
