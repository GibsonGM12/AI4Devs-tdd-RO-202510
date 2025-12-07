## Prompt 0 ###
Ayudame a perfeccionar el siguiente prompt para Cursor:
Eres un experto en testing typescript con habilidades muy avanzadas en Jest. Dado el siguiente proyecto requerimos una serie de test unitarios en la parte de backend para la funcionalidad de insertar candidatos en base de datos. 
El objetivo seria el siguiente:
hay 2 familias principales de tests, recepción de los datos del formulario, y guardado en la base de datos. Queremos ver tests que cubran ambos procesos con al menos un test. El test que guardaría en la BBDD,  tendría que ser mockeado, ya que no queremos una interacción directa con la BBDD, es decir, que no inserte datos.
De preferencia escribe una guía paso a paso de como ejecutar los Test, y un en un documento en el folder (backend/src/tests/) coloca un archivo llamado TEST.md, en el cual coloques la información necesaria de cada test y el motivo del por que lo hiciste.

Quiero que utilices la practica de test de colocarlos en un archivo llamado "tests-ggm.test.ts" que estará en backend/src/tests/

Contempla escenarios de casos limite que puedan ocurrir para la funcionalidad de insertar candidatos en la base de datos.

Si tienes preguntas que consideres necesarias para obtener un mejor resultado puedes hacerlas antes de continuar.

## Prompt 1 ###

IA: Cursor
LLM: Sonet 4.5

Eres un experto en testing TypeScript con habilidades muy avanzadas en Jest. Dado el siguiente proyecto, requerimos una serie de tests unitarios en la parte de backend para la funcionalidad de insertar candidatos en la base de datos.

## Objetivo general

Debes cubrir 2 familias principales de tests, con al menos un test por cada una:

1. **Recepción de los datos del formulario (backend)**
   - Validación y procesamiento de los datos enviados desde el formulario.
   - Verificar que el payload construido sea el esperado.
   - Confirmar que la capa correspondiente llame a los servicios internos adecuados.
   - Manejo de errores comunes cuando los datos son inválidos o incompletos.

2. **Guardado en base de datos**
   - Pruebas sobre la lógica que inserta candidatos en la BBDD.
   - **El acceso a la base de datos debe estar completamente mockeado**; no debe insertarse nada realmente.
   - Validar:
     - Inserción exitosa.
     - Errores provocados por la capa de acceso a datos.
     - Parámetros enviados correctamente al método de inserción.

## Casos límite

Contempla escenarios especiales y edge cases, por ejemplo:
- Datos faltantes o nulos.
- Campos con valores inesperados o fuera de rango.
- Excepciones lanzadas por el servicio o repositorio.
- Peticiones mal formadas.
- Comportamiento ante duplicados si aplica.

## Requisitos técnicos

- Usa **TypeScript** y **Jest** para todos los tests.
- Todos los tests deben colocarse en un solo archivo:
  - `backend/src/tests/tests-ggm.test.ts`
- Debes mockear todas las dependencias que no deban ejecutarse realmente (especialmente la base de datos).

## Documentación requerida (TEST.md)

En el folder `backend/src/tests/`, crea un archivo **TEST.md** que incluya:

1. **Descripción de los tests realizados**  
   - Qué cubre cada sección o bloque del archivo de tests.

2. **Motivación de cada test**  
   - Por qué existe, qué riesgo cubre o qué problema evitaría.

3. **Guía paso a paso de cómo ejecutar los tests**  
   - Identificar los comandos desde el `package.json` (por ejemplo: `npm test`, `npm run test:backend`, `pnpm test`, etc.).

## Flujo de trabajo esperado

1. Identificar la lógica del backend para:
   - Recepción y validación de datos enviados desde el formulario.
   - Inserción de candidatos en base de datos.
2. Plantear un listado breve de escenarios de prueba (incluyendo edge cases).
3. Implementar los tests en `backend/src/tests/tests-ggm.test.ts`.
4. Crear o actualizar `backend/src/tests/TEST.md` con:
   - Explicaciones claras.
   - Motivación de cada test.
   - Pasos para ejecutarlos.

Si tienes preguntas que consideres necesarias para obtener un mejor resultado, puedes hacerlas antes de continuar.

Justificación: Con la tecnica utilizada anteriormente, se desarrollo un prompt que cubre mas casos en general, y es mas especifico en los casos para Cursor.


Resultado: 
jest.config.js
tests-ggm.test.ts
TEST.md



### Errores y solución###

### Prompt 3 ###
Me marco un error al ejecutar npm test dentro del folder @backend:
[Coloque los errores de consola como Property 'candidateId' does not exist on type '{ save: Mock<any, any, any>; }'.]

Resultado: Corrigio los errores ejecutando 


### Tuve como 10 errores en muchos prompts en los cuales lo que hice mejor fue compartirle a ChatGPT mi clase y me dio un prompt para pedirselo a Cursor y corrigiera todo desde fondo ###

### Prompt definitivo para corregir errores ###
Necesito que corrijas mis tests en Jest porque están fallando debido a un problema con spies no restaurados entre bloques de pruebas.
Los test estan en @test-ggm-test.ts

En los tests del controller uso:

```ts
jest.spyOn(candidateService, 'addCandidate').mockRejectedValue(...)


Pero estos spies no se restauran nunca, así que cuando comienzan los tests del service, la función real candidateService.addCandidate sigue mockeada y siempre devuelve "Invalid name". Esto causa que fallen todos los tests del service y edge cases, porque no se ejecuta la lógica real.

Lo que quiero que hagas

Agregar afterEach(() => jest.restoreAllMocks()); justo después de los jest.mock(...) del archivo de tests.
Esto debe restaurar todas las implementaciones originales después de cada test.

Alternativa si lo consideras necesario:

Agregar jest.restoreAllMocks() dentro de los beforeEach de los bloques del service.

No elimines ningún mock existente. Solo asegúrate de que:

Los spies del controller no afecten al service.

validateCandidateData vuelva a ejecutarse realmente.

Candidate, Education, WorkExperience y Resume se instancien como corresponde.

Objetivo final

Que todos los tests del service se ejecuten contra la implementación real, sin arrastrar mocks del controller.

Por favor, revisa el archivo completo y aplica los cambios mínimos necesarios.