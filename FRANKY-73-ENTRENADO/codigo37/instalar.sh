#!/usr/bin/env bash
# FRANKY 73 · instalación autocontenida y privada. Repetir conserva la memoria.
set -euo pipefail
umask 077
# Resolver solo HOME. No seguir enlaces en REVERSE ni en las versiones instaladas.
if [[ -z "${HOME:-}" ]] || ! hogar=$(CDPATH= cd -P -- "$HOME" && pwd -P); then
  printf '%s\n' 'FRANKY · No puedo acceder a la carpeta HOME.' >&2
  exit 1
fi
hogar=${hogar/#\/\//\/}
if [[ ! "$HOME" -ef "$hogar" ]]; then
  printf '%s\n' 'FRANKY · La ruta física de HOME no coincide.' >&2
  exit 1
fi
export HOME="$hogar"
R="${HOME%/}/REVERSE"
SELF="$0"
where=auto
case "${1:-}" in
  --aqui|--termux) where=local;shift;;
  --ubuntu) where=ubuntu;shift;;
  --debian) where=debian;shift;;
esac
fail(){ printf '\nFRANKY · %s\n' "$*" >&2;exit 1; }
if [[ "${1:-}" == --fuentes ]];then
  command -v sha256sum >/dev/null && command -v base64 >/dev/null || fail 'Necesito base64 y sha256sum para extraer las fuentes.'
  destino=$(mktemp -d "$HOME/FRANKY-fuentes.XXXXXXXX")
  salida="$destino/FRANKY-73-ENTRENADO.zip"
  sed -n 's/^#@73 //p' "$SELF" | base64 -d > "$salida"
  digest=$(sha256sum < "$salida")
  [[ "${digest%% *}" == '__ZIP_HASH__' ]] || fail 'Las fuentes no pasaron la verificación.'
  printf 'Fuentes verificadas · %s\n' "$salida"
  exit 0
fi
printf '\nFRANKY 73 · Buscando el perfil de FRANKY y el entorno de OpenCode…\n'
probe='
mem="$HOME/REVERSE/memoria/aprendizaje.json"
if [[ -f "$mem" && ! -L "$mem" && -O "$mem" ]];then
  echo "FRANKY_MEM=$(stat -c %Y "$mem" 2>/dev/null || echo 1)"
fi
base="${XDG_DATA_HOME:-$HOME/.local/share}/opencode"
db="${OPENCODE_DB:-$base/opencode.db}"
case "$db" in /*) ;; *) db="$base/$db";; esac
if [[ -f "$db" ]]; then
  a=$(stat -c %Y "$db" 2>/dev/null || echo 1)
  b=$(stat -c %Y "$db-wal" 2>/dev/null || echo 0)
  if ((a>b));then echo "REVERSE_DB=$a";else echo "REVERSE_DB=$b";fi
elif command -v opencode >/dev/null || [[ -x "$HOME/.opencode/bin/opencode" ]];then echo REVERSE_DB=0
fi'
names=(); dates=(); perfiles=(); usos=()
if [[ "$where" == auto ]];then
  for d in local ubuntu debian; do
    if [[ "$d" == local ]];then
      value=$(bash -c "$probe" 2>/dev/null || true)
    elif command -v proot-distro >/dev/null && [[ -z "${REVERSE_DISTRO:-}" ]];then
      value=$(proot-distro login "$d" -- bash -lc "$probe" </dev/null 2>/dev/null || true)
    else continue;fi
    if [[ "$value" =~ FRANKY_MEM=([0-9]+) ]];then
       perfiles+=("$d"); usos+=("${BASH_REMATCH[1]}")
    fi
    if [[ "$value" =~ REVERSE_DB=([0-9]+) ]];then
       names+=("$d"); dates+=("${BASH_REMATCH[1]}")
    fi
  done
  if (( ${#perfiles[@]} ));then
     names=("${perfiles[@]}"); dates=("${usos[@]}")
  fi
  where=local
  high=-1; available=0
  for i in "${!names[@]}";do
    if (( dates[i] > high ));then high=${dates[i]};where=${names[i]};fi
    if (( dates[i] > 0 ));then available=$((available+1));fi
  done
  if ((available>1));then
    printf 'Hay varios entornos. El más reciente está en %s. Para elegir otra usa --ubuntu, --debian o --aqui antes de --chat.\n' "$where"
    if [[ -t 0 ]];then
      read -rp "Elige local, ubuntu o debian. Intro para $where · " option || exit 1
      if [[ -n "$option" ]]; then case " ${names[*]} " in *" $option "*) where="$option";;*) fail 'Entorno desconocido.';;esac;fi
    fi
  fi
fi
if (( ${#perfiles[@]} ));then printf 'Memoria existente · %s. Mantengo ese perfil.\n' "$where";fi
if [[ "$where" != local ]];then
  command -v proot-distro >/dev/null || fail "No encuentro proot-distro. Ejecuta el instalador desde Termux."
  printf 'Entorno seleccionado · %s\n' "$where"
  # La copia de tránsito solo existe durante la extracción, en la carpeta privada.
  exec proot-distro login "$where" -- bash -lc '
  set -eu; umask 077
  R="$HOME/REVERSE"
  [[ ! -L "$R" ]] || exit 1
  mkdir -p "$R"
  f=$(mktemp "$R/.instalador.XXXXXXXX")
  trap "rm -f -- \"\$f\"" EXIT
  cat >"$f"
  export REVERSE_DISTRO="$1"; shift
  if ( : </dev/tty ) 2>/dev/null;then
    bash "$f" --aqui "$@" </dev/tty
  else
    bash "$f" --aqui "$@"
  fi
  ' reverse "$where" "$@" <"$SELF"
fi
[[ ! -L "$R" ]] || fail 'La carpeta REVERSE apunta a un enlace. Se dejó intacta.'
mkdir -p "$R"
[[ -d "$R" && -O "$R" ]] || fail 'Se necesita una carpeta propia en ~/REVERSE.'
[[ ! -L "$R/iniciar" ]] || fail 'El lanzador no es un archivo regular.'
if [[ -e "$R/iniciar" && ! -f "$R/iniciar" ]];then fail 'No se puede actualizar el lanzador.';fi
if [[ -e "$R/iniciar" ]] && ! grep -Eq '^# (REVERSE · Arranque privado de la edición (1[2-9]|2[0-9]|3[0-5])|FRANKY · Arranque privado de la edición (3[5-9]|4[0-9]|5[0-9]|60|61|62|63|64|65|66|67|68|69|70|71|72|73))$' "$R/iniciar";then
  fail 'Ya hay otro programa en ~/REVERSE/iniciar. No se reemplazó.'
fi
if [[ "$(stat -c %a "$R")" != 700 ]];then
  fail 'Tu carpeta ~/REVERSE ya existía sin permisos privados. Revisa su contenido y usa chmod 700 ~/REVERSE si es tu carpeta personal.'
fi
export PATH="$R/motor/bin:$HOME/.local/bin:$PATH"
for bin in "$HOME"/.nvm/versions/node/v*/bin/node;do
  if [[ -x "$bin" ]] && ! command -v node >/dev/null;then export PATH="$(dirname "$bin"):$PATH";fi
done
if ! command -v node >/dev/null || ! node -e 'process.exit(Number(process.versions.node.split(".")[0])>=18?0:1)' 2>/dev/null;then
  if [[ "${PREFIX:-}" == */com.termux/files/usr && -z "${REVERSE_DISTRO:-}" ]] || [[ ! -e /etc/debian_version ]];then
    fail 'Falta Node en este entorno. Si usas Termux directo, instala la dependencia con pkg install nodejs-lts y repite el comando. No se instaló nada globalmente.'
  fi
  case "$(uname -m)" in
    aarch64|arm64) arch=arm64; sha=1d72b6c0f94bed300f455af7a57c373b1b899cf6768c51176b336a200db5de31;;
    x86_64|amd64) arch=x64; sha=e18f625c59096773a08eabc889e41a9b44a265478ca3ad36441b66f8216dde17;;
    *) fail 'Se necesita Node.js en esta arquitectura.';;
  esac
  [[ ! -e "$R/motor" && ! -L "$R/motor" ]] || fail 'Hay un motor anterior. Se mantuvo intacto.'
  echo "Falta Node.js. Puedo descargar Node.js 24.24.0 de nodejs.org para Linux $arch dentro de ~/REVERSE/motor."
  read -rp '¿Descargar el motor privado y comprobar su SHA-256? [s/N] ' answer || exit 1
  case "$answer" in s|S|si|sí|Si|Sí) ;;*) fail 'Descarga cancelada.';;esac
  tmp=$(mktemp -d "$R/.motor.XXXXXXXX");trap 'rm -rf -- "$tmp"' EXIT
  url="https://nodejs.org/dist/v24.24.0/node-v24.24.0-linux-$arch.tar.xz"
  if command -v curl >/dev/null;then curl -fL --proto '=https' --proto-redir '=https' --max-time 300 -o "$tmp/node.tar.xz" "$url"
  elif command -v wget >/dev/null;then wget -O "$tmp/node.tar.xz" "$url"
  elif command -v python3 >/dev/null;then python3 -I -c 'import sys,urllib.request;urllib.request.urlretrieve(sys.argv[1],sys.argv[2])' "$url" "$tmp/node.tar.xz"
  else fail 'Se necesita curl, wget o Python 3 para la descarga.';fi
  printf '%s  %s\n' "$sha" "$tmp/node.tar.xz" | sha256sum -c -
  mkdir "$tmp/node"
  if command -v xz >/dev/null;then
    tar xJf "$tmp/node.tar.xz" --strip-components=1 -C "$tmp/node" "node-v24.24.0-linux-$arch/bin/node" "node-v24.24.0-linux-$arch/LICENSE"
  else
    command -v python3 >/dev/null || fail 'Se necesita xz o Python 3 para descomprimir.'
    python3 -I -c 'import lzma,sys,shutil;shutil.copyfileobj(lzma.open(sys.argv[1]),sys.stdout.buffer)' "$tmp/node.tar.xz" | tar xf - --strip-components=1 -C "$tmp/node" "node-v24.24.0-linux-$arch/bin/node" "node-v24.24.0-linux-$arch/LICENSE"
  fi
  "$tmp/node/bin/node" --version;mv "$tmp/node" "$R/motor"
  rm -rf -- "$tmp";trap - EXIT;hash -r
fi
reponer=0
if [[ "${1:-}" = --reparar ]];then reponer=1;shift;fi
node - "$SELF" "$R" "$reponer" <<'JS13'
const fs=require('fs'),path=require('path'),crypto=require('crypto'),gzip=require('zlib');
const [self,root,reponer]=process.argv.slice(2),file=fs.readFileSync(self,'utf8');
const bytes=Buffer.from(file.slice(file.lastIndexOf('\n__REVERSE_PAYLOAD__\n')+21).trim(),'base64');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const sum=sha(bytes);
if(sum!=='__CHECK__')throw Error('Descarga incompleta de FRANKY.');
const files=JSON.parse(gzip.gunzipSync(bytes)),dir=path.join(root,'versiones'),v='73-'+sum.slice(0,12)+(reponer==='1'?'-r'+crypto.randomBytes(6).toString('hex'):''),to=path.join(dir,v);
function check(p){if(!fs.lstatSync(p).isDirectory()||(fs.lstatSync(p).mode&0o077))throw Error('Carpeta insegura en '+p)}
if(!fs.existsSync(dir))fs.mkdirSync(dir,{mode:0o700});
check(dir);
if(!fs.existsSync(to)){
 const temp=fs.mkdtempSync(path.join(dir,'.nueva-'));
 try{
    for(const [k,b] of Object.entries(files)){
      if(!/^[A-Za-z0-9_./-]+$/.test(k)||k.startsWith('/')||k.includes('..'))throw Error('Contenido incompatible');
      const p=path.join(temp,k);fs.mkdirSync(path.dirname(p),{recursive:true,mode:0o700});
      fs.writeFileSync(p,b,{flag:'wx',mode:0o600})
    }
    fs.renameSync(temp,to)
 }finally{fs.rmSync(temp,{force:true,recursive:true})}
}
check(to);
const runner=files['inicio.sh'].replace('__REV__',v).replace('__REF32__',sha(files['inventario32.json']));
const guardia=files['guardia32.cjs'];
const cp=require('node:child_process');
const result=cp.spawnSync(process.execPath,['-',to,sha(files['inventario32.json'])],{
 input:guardia+'\nconst control=comprobar32(process.argv[2],process.argv[3]);if(control.estado!=="coincide"){console.error(veredicto32(control));process.exitCode=32}',encoding:'utf8',timeout:30000});
if(result.status!==0)throw Error('No se activó la edición. Revisión pendiente. '+(result.stderr||'').slice(0,300));
const f=path.join(root,'.inicio-'+crypto.randomBytes(6).toString('hex'));
fs.writeFileSync(f,runner,{flag:'wx',mode:0o700});fs.renameSync(f,path.join(root,'iniciar'));
console.log('FRANKY listo · '+root+' · versión '+v);
JS13
if [[ "$reponer" = 1 ]] && (( $# == 0 ));then exec bash "$R/iniciar" --integridad;fi
if (( $# == 0 ));then set -- --chat;fi
exec bash "$R/iniciar" "$@"
exit 1
# __FUENTES73__
__REVERSE_PAYLOAD__
