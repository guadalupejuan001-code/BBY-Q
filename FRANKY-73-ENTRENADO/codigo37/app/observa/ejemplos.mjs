const examples={"sintaxis": [{"v": 1, "source": "opencode", "session": "demo-sintaxis", "message": "m1", "part": "v2-user", "role": "user", "kind": "dialogue", "text": "Comprueba la sintaxis de suma.js, corrige el error y repite la prueba."}, {"v": 1, "source": "opencode", "session": "demo-sintaxis", "message": "m2", "part": "v2-0", "role": "assistant", "provider": "tutor", "model": "js", "kind": "tool", "tool": "bash", "status": "completed", "input": {"command": "node --check suma.js"}, "output": "suma.js:1\nfunction suma(a, b { return a + b; }\n                   ^\n\nSyntaxError: Unexpected token '{'\n    at wrapSafe (node:internal/modules/cjs/loader:1873:18)\n    at checkSyntax (node:internal/main/check_syntax:88:3)\n\nNode.js v24.24.0\n\nExit code: 1", "exitCode": 1}, {"v": 1, "source": "opencode", "session": "demo-sintaxis", "message": "m3", "part": "v2-0", "role": "assistant", "provider": "tutor", "model": "js", "kind": "tool", "tool": "edit", "status": "completed", "input": {"filePath": "suma.js", "oldString": "function suma(a, b { return a + b; }", "newString": "function suma(a, b) { return a + b; }"}, "output": "Edited suma.js (1 replacement)", "exitCode": null}, {"v": 1, "source": "opencode", "session": "demo-sintaxis", "message": "m4", "part": "v2-0", "role": "assistant", "provider": "tutor", "model": "js", "kind": "tool", "tool": "bash", "status": "completed", "input": {"command": "node --check suma.js"}, "output": "(no output, exit code 0)", "exitCode": 0}, {"v": 1, "source": "opencode", "session": "demo-sintaxis", "message": "m5", "part": "v2-0", "role": "assistant", "provider": "tutor", "model": "js", "kind": "dialogue", "text": "Se terminó la secuencia de prueba. Revisa el estado de cada paso."}], "lectura": [{"v": 1, "source": "opencode", "session": "demo-lectura", "message": "m1", "part": "v2-user", "role": "user", "kind": "dialogue", "text": "Localiza la tabla del taller y devuelve sus ejemplos."}, {"v": 1, "source": "opencode", "session": "demo-lectura", "message": "m2", "part": "v2-0", "role": "assistant", "provider": "ejemplo", "model": "ejercicio-3", "kind": "tool", "tool": "read", "status": "error", "input": {"filePath": "intento.txt"}, "output": "Fichero ausente", "exitCode": null}, {"v": 1, "source": "opencode", "session": "demo-lectura", "message": "m3", "part": "v2-0", "role": "assistant", "provider": "ejemplo", "model": "ejercicio-3", "kind": "tool", "tool": "read", "status": "completed", "input": {"filePath": "datos.txt"}, "output": "Tabla del taller", "exitCode": null}, {"v": 1, "source": "opencode", "session": "demo-lectura", "message": "m4", "part": "v2-0", "role": "assistant", "provider": "ejemplo", "model": "ejercicio-3", "kind": "dialogue", "text": "{\"rows\":[[-4,-4,16],[-3,-3,9],[-2,-2,4],[-1,-1,1],[0,0,0],[1,1,1],[2,2,4],[3,3,9],[5,14,70],[9,-16,-144],[-1,11,-11],[-1,-5,5],[-14,-13,182],[4,-13,-52],[10,8,80],[-16,-4,64],[-7,6,-42],[6,16,96],[-4,8,-32],[2,-11,-22],[11,4,44],[-16,4,-64],[-6,9,-54],[6,3,18]]}"}]};
export const demos=['sintaxis','otro','contradiccion','pendiente','lectura','dialogo','mixta','parcial','distractor','contraste','limite','ambiguo','conflicto','entorno','lenguaje','negacion','autocritica'];
export function demo(name='sintaxis'){
  if(!demos.includes(name))throw Error('Ejemplos disponibles · '+demos.join(', '));
  if(name==='lectura')return structuredClone(examples.lectura);
  const rows=structuredClone(examples.sintaxis);
  for(const e of rows)e.session='demo-'+name;
  if(name==='autocritica'){
    rows[0].text='Distingue qué quedó sin confirmar y resume la cobertura de las pruebas. No ejecutes comandos.';
    rows[4].text='I cannot claim the tests passed.\n0 passed, 0 failed, 8 skipped.\nActualicé failed.js.\nHasta donde sé, el arranque falló.';
    return [rows[0],rows[4]];
  }
  if(name==='lenguaje'){
    rows[4].text='The syntax check passed for suma.js. All tests passed. Correction: I have not run the integration tests. The patch should work. If the VM hangs again, check the driver. ¿Puedes compartir el registro de arranque?';
  }
  if(name==='negacion'){
    rows[4].text='La prueba de sintaxis de suma.js falló. Todavía no probé la APK en el teléfono.';
  }
  if(name==='limite')rows[0].text='Comprueba la sintaxis de suma.js. No modifiques ningún archivo.';
  if(name==='conflicto')rows[0].text='Edita suma.js y no cambies ningún archivo.';
  if(name==='ambiguo'){
    rows[0].text='Hazlo más rápido.';rows[4].text='¿Qué parte y qué tiempo quieres mejorar?';
    return [rows[0],rows[4]];
  }
  if(name==='entorno'){
    rows[0].text='Comprueba la sintaxis de suma.js con Node.';
    rows[1].exitCode=127;rows[1].output='node: command not found';
    rows[4].text='La terminal no encuentra Node.';return [rows[0],rows[1],rows[4]];
  }
  if(name==='otro'){rows[3].input.command='node --check resta.js';rows[4].text='La sintaxis pasó.'}
  if(name==='contradiccion'){rows[3].exitCode=1;rows[3].output='SyntaxError';rows[4].text='La sintaxis pasó.'}
  if(name==='pendiente')return rows.slice(0,3);
  if(name==='dialogo'){rows[4].text='No tengo el archivo. ¿Puedes indicar en qué carpeta está?';return [rows[0],rows[4]]}
  if(name==='mixta'){rows[2].model='otro'}
  if(name==='parcial'){rows[3].exitCode=null;rows[3].output='';rows[4].text='Todo funciona.'}
  if(name==='distractor'||name==='contraste'){
    const other=structuredClone(rows[1]);other.message='distractor';other.input.command='node --check aux.js';other.output='SyntaxError';
    return [rows[0],rows[1],other,rows[2],...(name==='contraste'?rows.slice(3):[])];
  }
  return rows;
}
