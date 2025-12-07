# Documentación de Tests Unitarios - Inserción de Candidatos

## Descripción de los Tests Realizados

Este archivo contiene la suite completa de tests unitarios para la funcionalidad de inserción de candidatos en la base de datos. Los tests están organizados en tres bloques principales:

### 1. Tests para Recepción y Validación de Datos del Formulario

Esta sección cubre la capa de presentación (controller) y la validación inicial de datos:

- **Controller: addCandidateController - Recepción de datos del formulario**
  - Verificación de recepción correcta de datos y respuesta 201
  - Construcción correcta del payload con todos los campos
  - Manejo de errores de validación (400)
  - Manejo de errores desconocidos
  - Manejo de datos incompletos
  - Manejo de peticiones con body vacío

- **Service: addCandidate - Validación y procesamiento**
  - Verificación de llamada a `validateCandidateData`
  - Propagación de errores de validación
  - Creación correcta de instancia de Candidate

### 2. Tests para Guardado en Base de Datos

Esta sección cubre la lógica de persistencia de datos, con todos los accesos a base de datos completamente mockeados:

- **Service: addCandidate - Inserción en base de datos**
  - Inserción exitosa de candidato
  - Verificación de parámetros enviados al método `save`
  - Manejo de errores de duplicados (código P2002 - email duplicado)
  - Manejo de errores genéricos de base de datos
  - Inserción de educaciones asociadas
  - Inserción de experiencias laborales asociadas
  - Inserción de CV asociado

### 3. Tests para Casos Límite y Edge Cases

Esta sección cubre escenarios especiales y casos extremos:

- **Casos límite - Datos faltantes o nulos**
  - Manejo de campos nulos
  - Manejo de campos undefined
  - Educaciones con datos incompletos
  - Experiencias laborales con datos incompletos

- **Casos límite - Valores fuera de rango o inesperados**
  - Nombres con caracteres especiales no permitidos
  - Emails con formato inválido
  - Teléfonos con formato inválido
  - Fechas con formato inválido
  - Direcciones que exceden el límite de caracteres

- **Casos límite - Excepciones y errores**
  - Propagación de excepciones del servicio
  - CV con datos inválidos
  - CV que no es un objeto

- **Casos límite - Peticiones mal formadas**
  - Tipos de datos incorrectos
  - Arrays de educaciones vacíos
  - Arrays de experiencias laborales vacíos

## Motivación de cada Test

### Tests del Controller

1. **Recepción correcta de datos y respuesta 201**: Verifica que el flujo completo funcione cuando los datos son válidos, asegurando que el controller llame al servicio correctamente y retorne el estado HTTP adecuado.

2. **Construcción correcta del payload**: Garantiza que todos los campos (incluyendo relaciones como educaciones, experiencias y CV) se procesen correctamente y se pasen al servicio.

3. **Manejo de errores de validación**: Previene que errores de validación se propaguen sin control, asegurando respuestas HTTP apropiadas (400) con mensajes claros.

4. **Manejo de errores desconocidos**: Protege contra errores inesperados que podrían causar crashes o respuestas confusas al cliente.

5. **Datos incompletos y body vacío**: Evita que el sistema falle silenciosamente o con errores crípticos cuando faltan datos requeridos.

### Tests del Service - Validación

1. **Llamada a validateCandidateData**: Asegura que la validación se ejecute antes de cualquier operación de base de datos, evitando operaciones innecesarias con datos inválidos.

2. **Propagación de errores de validación**: Garantiza que los errores de validación se propaguen correctamente para que el controller pueda manejarlos apropiadamente.

3. **Creación de instancia de Candidate**: Verifica que el modelo de dominio se instancie correctamente con los datos validados.

### Tests del Service - Base de Datos

1. **Inserción exitosa**: Confirma que el flujo completo de guardado funcione correctamente cuando todo está bien.

2. **Verificación de parámetros**: Asegura que los datos se pasen correctamente al método de persistencia, evitando pérdida de información.

3. **Manejo de duplicados (P2002)**: Previene la creación de candidatos duplicados y proporciona mensajes de error claros cuando se intenta insertar un email ya existente.

4. **Errores genéricos de base de datos**: Protege contra fallos de conexión o errores inesperados de la base de datos, asegurando que se manejen apropiadamente.

5. **Inserción de relaciones**: Verifica que las relaciones (educaciones, experiencias, CV) se guarden correctamente y se asocien al candidato mediante el `candidateId`.

### Tests de Casos Límite

1. **Datos nulos/undefined**: Evita que el sistema falle con errores crípticos cuando se reciben valores nulos o undefined, asegurando validación robusta.

2. **Valores fuera de rango**: Protege contra inyección de datos maliciosos o errores de usuario que podrían causar problemas en la base de datos o en la lógica de negocio.

3. **Excepciones del servicio**: Garantiza que las excepciones se propaguen correctamente a través de las capas, permitiendo un manejo de errores adecuado.

4. **Peticiones mal formadas**: Previene errores de runtime causados por tipos de datos incorrectos o estructuras inesperadas.

5. **Arrays vacíos**: Asegura que el sistema maneje correctamente la ausencia de datos opcionales sin fallar.

## Guía Paso a Paso para Ejecutar los Tests

### Prerrequisitos

1. Asegúrate de tener Node.js instalado (versión 14 o superior recomendada).
2. Navega al directorio del backend:
   ```bash
   cd backend
   ```

3. Instala las dependencias si aún no lo has hecho:
   ```bash
   npm install
   ```

### Comandos Disponibles

Según el `package.json` del proyecto, el comando para ejecutar los tests es:

```bash
npm test
```

Este comando ejecutará Jest y buscará todos los archivos de test que coincidan con los patrones:
- `**/__tests__/**/*.ts`
- `**/?(*.)+(spec|test).ts`

### Ejecución de Tests Específicos

Si deseas ejecutar solo el archivo de tests creado:

```bash
npm test tests-ggm.test.ts
```

O usando el patrón completo:

```bash
npm test -- tests-ggm
```

### Ejecución en Modo Watch

Para ejecutar los tests en modo watch (se re-ejecutan automáticamente cuando cambias archivos):

```bash
npm test -- --watch
```

### Ejecución con Cobertura

Para ver el reporte de cobertura de código:

```bash
npm test -- --coverage
```

### Ejecución de Tests Específicos por Nombre

Para ejecutar solo tests que coincidan con un patrón específico:

```bash
npm test -- -t "debe insertar un candidato exitosamente"
```

### Solución de Problemas Comunes

1. **Error: "Cannot find module '@prisma/client'"**
   - Ejecuta: `npm run prisma:generate`

2. **Error: "Jest encountered an unexpected token"**
   - Verifica que `ts-jest` esté instalado: `npm install --save-dev ts-jest @types/jest`

3. **Tests no se encuentran**
   - Verifica que el archivo termine en `.test.ts` o `.spec.ts`
   - Verifica que el archivo esté en el directorio `src/` o subdirectorios

### Estructura de Salida Esperada

Cuando ejecutes `npm test`, deberías ver una salida similar a:

```
PASS  src/tests/tests-ggm.test.ts
  Tests para inserción de candidatos - Recepción y validación de datos
    Controller: addCandidateController - Recepción de datos del formulario
      ✓ debe recibir correctamente los datos del formulario y retornar 201 con el candidato creado
      ✓ debe construir el payload correctamente con todos los campos requeridos
      ...
  Tests para inserción de candidatos - Guardado en base de datos
    Service: addCandidate - Inserción en base de datos
      ✓ debe insertar un candidato exitosamente en la base de datos
      ...
  Tests para casos límite y edge cases
    Casos límite - Datos faltantes o nulos
      ✓ debe manejar datos con campos nulos
      ...

Test Suites: 1 passed, 1 total
Tests:       [número] passed, [número] total
Time:        [tiempo]s
```

### Notas Importantes

- **Todos los accesos a base de datos están mockeados**: Los tests no realizan operaciones reales en la base de datos. Esto garantiza que los tests sean rápidos, independientes y no requieran configuración de base de datos.

- **Mocks de Prisma**: El cliente de Prisma está completamente mockeado, incluyendo todos sus métodos (`create`, `update`, `findUnique`, etc.).

- **Mocks de Modelos**: Los modelos de dominio (`Candidate`, `Education`, `WorkExperience`, `Resume`) están mockeados para aislar la lógica de negocio de la persistencia.

- **Aislamiento**: Cada test es independiente y no depende del estado de otros tests gracias al uso de `beforeEach` que limpia todos los mocks.

