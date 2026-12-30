import {writeFileSync} from 'node:fs'
import {entrenamiento} from './ejemplos.mjs'
import {ajustar} from './ajustar.mjs'

const {pesos,perdida}=ajustar(entrenamiento)
const destino=new URL('../../../codigo37/app/datos/despedir73.json',import.meta.url)
writeFileSync(destino,JSON.stringify(pesos)+'\n')
console.log({muestras:entrenamiento.length,coeficientes:Object.keys(pesos).length,perdida})
