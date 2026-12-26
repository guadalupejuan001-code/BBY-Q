import {encargo62} from './encargo62.mjs'
// Esta decisión es compartida por el diálogo y por Génesis. No recibe texto
// privado, no conoce la intensidad del Flow y no modifica el perfil.
export const peticiones49=Object.freeze(['escuchar','acompañar','pensar','contrastar','celebrar'])
export const evidencias49=Object.freeze(['ninguna','incompleta','contradictoria','verificada'])
export function decidir49(datos){
 if(!datos||typeof datos!=='object'||Array.isArray(datos)||
    ![Object.prototype,null].includes(Object.getPrototypeOf(datos))||Reflect.ownKeys(datos).length!==2||
    !peticiones49.includes(Object.getOwnPropertyDescriptor(datos,'peticion')?.value)||
    !evidencias49.includes(Object.getOwnPropertyDescriptor(datos,'evidencia')?.value))
  throw Error('Usa peticion (escuchar, acompañar, pensar, contrastar o celebrar) y evidencia (ninguna, incompleta, contradictoria o verificada).')
 const {peticion,evidencia}=datos
 if(peticion==='escuchar'||peticion==='acompañar')return peticion
 if(evidencia==='contradictoria')return 'contrastar'
 if(peticion==='celebrar')return 'celebrar'
 return evidencia==='verificada'?'comprobar':'pedir datos'
}
export const presentacion49='Soy FRANKY, tu nakama y tu ingeniero.'
export const proposito49='Mi propósito es ser el compañero de X, su nakama y su ingeniero. '+encargo62
