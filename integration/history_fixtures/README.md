# Contratos de prueba anteriores a Genesis

El único ejecutable público de Linux es Genesis. Los tres archivos de texto de esta carpeta conservan las entradas y el contrato de CI que usaba el árbol `251851db7d404c586a37a71eb7ad7495eb55adaa` en la PR 120. Son datos de prueba y quedan fuera del árbol de distribución.

Los ensayos históricos de X09, X10, C1 y U02 que abrían rutas relativas al directorio raíz requieren los archivos originales en su posición original. En sus ejecutores desechables se preparan esas tres rutas y se verifican sus hashes. Así siguen midiendo la implementación de su época. Esos resultados no califican las entradas de Genesis. La prueba de Genesis arranca los dos ejecutables nuevos desde un árbol independiente que no tiene esta carpeta ni los motores anteriores.

Para reproducir una entrega histórica localmente se recomienda un checkout independiente de la revisión anterior. La prueba no importa bases personales, no actualiza la interfaz actual y no escribe datos de producción.
