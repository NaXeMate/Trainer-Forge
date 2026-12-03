# Plan de accesibilidad de TrainerForge con la interfaz actual

El objetivo es que VoiceOver pueda identificar, describir y operar los elementos que ya existen en TrainerForge. El trabajo se realizará en el marcado, el árbol de accesibilidad y el comportamiento del teclado, conservando la presentación de la aplicación. Los niveles A, AA y AAA de WCAG 2.2 organizan las iteraciones y sirven para registrar el avance de cada criterio.

## Alcance y condiciones

- **La interfaz visible se conserva.** Se mantienen textos, iconos, colores, contraste, tipografía, tamaños, áreas pulsables, distribución, indicadores visuales de foco y estados de la interfaz. Los cambios de teclado deben permitir usar los controles y estados que ya existen.
- **Se prioriza el HTML semántico.** Reutilizar etiquetas, botones, enlaces y encabezados existentes. Usar ARIA para completar nombres, descripciones, relaciones, valores y estados cuando el HTML por sí solo sea insuficiente. Un atributo ARIA describe el comportamiento del control. El código debe implementar y mantener ese comportamiento.
- **Las ayudas nuevas se exponen a tecnologías de asistencia.** Cuando el texto existente no sea suficiente, reutilizar la clase `.visually-hidden` para una descripción que permanezca en el árbol de accesibilidad. Evitar `hidden`, `display: none` o `aria-hidden` para texto que deba leerse directamente. Los elementos decorativos sí pueden quedar fuera del árbol. Evitar controles invisibles en el orden de Tab.
- **Se conserva el formato de los títulos de pestaña.** El `<title>` es metadato del documento. Se actualiza en la pestaña del navegador y mantiene intactos los encabezados visibles de la aplicación.
- **Se evalúan páginas y procesos completos.** El alcance incluye Inicio, PokéDex y sus fichas, Teams, Simulator, Trainer Card, acceso, registro, errores y las variantes de estas vistas. La auditoría del 19 de noviembre de 2026 constató barreras visuales que pueden seguir presentes al aplicar este plan. Si permanece un incumplimiento de A, como una distinción que depende solo del color, el sitio seguirá por debajo de A aunque mejore en criterios de niveles superiores. [Conformidad WCAG 2.2](https://www.w3.org/TR/WCAG22/#conformance-reqs) · [Uso del color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color) · [Uso de ARIA](https://www.w3.org/WAI/ARIA/apg/practices/read-me-first/)

| Iteración | Nivel de referencia | Resultado esperado |
| --- | --- | --- |
| 0 | Preparación | Capturas de referencia, datos de ensayo y recorridos reproducibles. |
| 1 | A | Títulos, regiones, nombres y relaciones disponibles para VoiceOver. |
| 2 | A | Controles y formularios operables mediante VoiceOver y teclado. |
| 3 | AA | Comprobación visual de la interfaz existente y verificación del foco. |
| 4 | AA | Validación accesible, estados anunciados y acceso asistido. |
| 5 | AAA | Mejor orientación semántica y verificación de requisitos de presentación. |
| 6 | AAA | Ayuda para VoiceOver, continuidad de tareas y entrada accesible. |
| 7 | Evaluación | Resultados por criterio y pruebas de que la interfaz conserva su aspecto. |

## Iteración 0. Preparar la evaluación

### Establecer la referencia visual y las pruebas

- **Idea.** Verificar que cada mejora del árbol de accesibilidad conserva lo que se ve en la aplicación.
- **Cómo.** Capturar las vistas actuales en Safari para escritorio y móvil, incluidas las variantes de foco, selección, diálogos, carga y error. Usar los mismos datos, estado, viewport, navegador y preferencias al comparar. Preparar cuentas y datos de ensayo para Teams, Simulator y Trainer Card. Registrar los resultados con Safari y VoiceOver en macOS e iOS, y con teclado por separado. Usar axe-core y el inspector de Safari como apoyo.
- **Compatibilidad.** Tomar como referencia el objetivo de compilación actual de Vite (Chrome y Edge 111, Firefox 114, Safari e iOS 16.4) al validar APIs nuevas. El comando `pnpm dlx modern-web-guidance@1.0.1 legacy-scan frontend --json`, ejecutado desde la raíz, señaló dos posibles sustituciones por `toSorted()`. Conservar ambas llamadas actuales porque Firefox incorpora `toSorted()` en la versión 115. Una está en la función que comparten PokéDex y el selector de movimientos de Teams. Usar los avisos del escáner para orientar la revisión del código y verificar los criterios WCAG mediante los recorridos del plan. [Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance/modernization-workflow) · [Objetivo de Vite](https://vite.dev/config/build-options.html#build-target) · [Compatibilidad de `toSorted()`](https://web-platform-dx.github.io/web-features-explorer/features/array-by-copy/)
- **Completada cuando.** Se pueden repetir las capturas y recorridos de la matriz final. Existe una referencia para cada estado examinado y queda registrado qué se ve, qué anuncia VoiceOver y cómo se opera cada control relevante. [Evaluación de accesibilidad de W3C](https://www.w3.org/WAI/test-evaluate/)

## Parte 1. Criterios de nivel A

### Iteración 1. Títulos, estructura y nombres

#### Dar a cada vista un título descriptivo · 2.4.2

- **Idea.** Identificar la página desde la pestaña y las tecnologías de asistencia.
- **Cómo.** Centralizar los títulos con el formato exacto **`TrainerForge | [Nombre de página]`**. En PokéDexDetail usar **el nombre real del Pokémon**, por ejemplo `TrainerForge | Chikorita`. Durante la carga se puede usar `TrainerForge | PokéDex` y, si la ficha falla, un título que describa el estado. Asociar la respuesta de la ficha al ID actual para impedir que una carga anterior sobrescriba el título. [Router](../../frontend/src/routes/index.tsx) · [Ficha de PokéDex](../../frontend/src/pages/pokedexDetail/pokedexDetail.tsx)
- **Valores previstos.**
  - Inicio · `TrainerForge | Home`
  - PokéDex · `TrainerForge | PokéDex`
  - PokéDexDetail · `TrainerForge | Chikorita`, o el nombre del Pokémon que se esté consultando.
  - Teams · `TrainerForge | Team Editor`
  - Simulator · `TrainerForge | Battle Simulator`
  - Trainer Card · `TrainerForge | Trainer Card`
  - Acceso y registro · `TrainerForge | Log in` y `TrainerForge | Sign up`
  - Ruta inexistente y ficha inexistente · `TrainerForge | Page not found` y `TrainerForge | Pokémon not found`
- **Completada cuando.** El título exacto se verifica en accesos directos, navegación entre especies, Atrás y Adelante, redirecciones y errores. El texto visible de cada vista coincide con la referencia.

#### Exponer la información que comunica la interfaz · 1.1.1, 1.3.1–1.3.3, 1.4.1, 3.1.1

- **Idea.** Comunicar a VoiceOver la información que hoy se infiere del color, los iconos o la posición.
- **Cómo.** Añadir una descripción accesible que identifique la habilidad oculta. Exponer en `Type Viability` los valores de cobertura y debilidad para cada tipo, reutilizando los datos de la gráfica. Si el nombre del botón de elegir equipo oculta en el árbol los sprites del simulador, colocar la lista de integrantes en una descripción accesible relacionada. Revisar `alt`, grupos y relaciones, orden de lectura y `lang`. Asociar las instrucciones mediante `aria-describedby` cuando expliquen una acción o un indicador visual. Registrar **1.4.1** por separado si sigue faltando una distinción visual equivalente. [Gráfica de Teams](../../frontend/src/pages/teams/typeAnalyzer.tsx) · [Panel del simulador](../../frontend/src/pages/simulator/teamPanel.tsx)
- **Completada cuando.** VoiceOver identifica qué Pokémon componen cada equipo, cuál es la habilidad oculta y qué significa cada valor de viabilidad. El orden de lectura es comprensible en móvil y escritorio, y se omiten los gráficos decorativos. Cualquier distinción visual que siga dependiendo del color queda registrada como incumplimiento si se confirma.

#### Facilitar los saltos y orientar el foco · 2.4.1, 2.4.3, 2.4.4, 3.2.6

- **Idea.** Llegar al contenido principal mediante el rotor y continuar desde un punto lógico al cambiar de vista.
- **Cómo.** Revisar `main`, `nav`, encabezados y nombres de las regiones existentes. Gestionar el foco programático tras la navegación y devolverlo a la tarjeta de origen al volver de una ficha si sigue presente. Mantener el foco en acciones dentro de una vista cuando permita seguir operando. Usar el texto visible del enlace como base de su nombre accesible. Verificar las vías para saltar la cabecera, los destinos reales de los enlaces y el orden de la ayuda repetida. Registrar cualquier destino pendiente o barrera sin solución en este alcance.
- **Completada cuando.** El rotor permite saltar a la región principal, VoiceOver anuncia dónde se encuentra el usuario tras navegar y el regreso a los resultados conserva el punto de trabajo. Se registra de forma independiente qué mecanismos de salto están disponibles con teclado sin lector. [Salto de bloques en WCAG](https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html)

### Iteración 2. Controles y formularios

#### Dar a los controles nombres, estados y acciones coherentes · 2.1.1, 2.1.2, 2.1.4, 2.5.1–2.5.4, 3.2.1, 3.2.2, 4.1.2

- **Idea.** Que VoiceOver identifique un control y permita completar la acción que ofrece.
- **Cómo.** Priorizar `label` o `aria-labelledby` a partir de texto existente. Reservar `aria-label` para controles sin etiqueta útil y `aria-describedby` para instrucciones complementarias. Conservar la etiqueta visible en el nombre accesible cuando exista. Revisar búsqueda, ordenación, paginación, filtros de estadísticas, diálogos y selectores. En controles personalizados sincronizar, según corresponda, `aria-expanded`, `aria-controls`, `aria-activedescendant`, selección y valores. Mantener un orden lógico de Tab y devolver el foco al cerrar diálogos. Comprobar activación y cancelación con puntero, atajos y gestos, según sean aplicables. Evitar cambios de contexto al recibir foco o ajustar un campo salvo cuando estén permitidos por el criterio.
- **Piloto en el panel de orden de PokéDex.** Probar `popover="auto"` y `popovertarget` mediante detección de soporte, con la lógica actual como alternativa compatible y sin añadir dependencias. Comprobar el anuncio del estado abierto o cerrado, el orden de Tab, el cierre al pulsar Escape o fuera del panel y el retorno del foco al botón con Escape. Adoptar el cambio si conserva los criterios seleccionados, el aspecto y la posición del panel en móvil y escritorio. En Teams, Trainer Card y Simulator, verificar el nombre accesible, el foco inicial y su retorno en los `<dialog>` que ya existen. [Panel de orden](../../frontend/src/pages/pokedex/pokedex.tsx) · [Control declarativo y alternativas compatibles](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/declarative-dialog-popover-control)
- **Completada cuando.** Un usuario de VoiceOver y otro de teclado recorren y usan los controles actuales. Cada uno se anuncia con nombre, tipo, estado y valor esperados. Los diálogos pueden cerrarse y el foco regresa a un elemento útil. Los controles mantienen su apariencia en todos los estados comparables. [Patrones de interacción de W3C](https://www.w3.org/WAI/ARIA/apg/patterns/)

#### Relacionar instrucciones y errores con sus campos · 3.3.1, 3.3.2, 3.3.7

- **Idea.** Entender qué información pide el formulario y qué campo se debe corregir.
- **Cómo.** Asociar los mensajes existentes con los campos mediante IDs y `aria-describedby`, y usar `aria-invalid` solo mientras el valor sea inválido. Exponer a VoiceOver los límites y formatos que correspondan. Llevar el foco tras un error al campo afectado o a un resumen existente cuando sea útil. Mantener los valores recuperables y comprobar qué datos se vuelven a pedir en el mismo proceso. Reutilizar el autocompletado y los mecanismos disponibles. Verificar por separado si las instrucciones existentes cubren a las personas que usan la interfaz visual.
- **Completada cuando.** En acceso, registro, Teams e importación, VoiceOver identifica el campo, la causa y la forma de continuar cuando se conoce. Se comprueban las entradas repetidas y las excepciones. Las instrucciones disponibles solo para el lector quedan identificadas para la evaluación de conformidad. [Formulario compartido](../../frontend/src/components/layout/authForm/authForm.tsx)

#### Evaluar tiempos, movimiento y medios existentes · 1.2.1–1.2.3, 1.4.2, 2.2.1, 2.2.2, 2.3.1

- **Idea.** Determinar si las condiciones temporales o audiovisuales impiden completar un proceso.
- **Cómo.** Inventariar límites del frontend y del servidor, animaciones, actualizaciones automáticas y medios. Probar la caducidad en un entorno de ensayo y comprobar mecanismos y excepciones ya disponibles. Hacer accesibles los estados o controles que existan. Registrar como pendientes las soluciones que necesiten controles nuevos, avisos visibles o cambios en la presentación.
- **Completada cuando.** Cada criterio tiene evidencia de cumplimiento, una justificación de que no aplica, o un incumplimiento identificado con su escenario de reproducción.

**Cierre de la parte A.** Se verifican los 31 criterios A. Se distinguen las mejoras de semántica ya probadas de los incumplimientos que persistan en la experiencia visual.

## Parte 2. Criterios de nivel AA

### Iteración 3. Foco y verificación de la presentación actual

#### Comprobar contraste y foco sin modificar los estilos · 1.4.3, 1.4.11, 2.4.7, 2.4.11

- **Idea.** Aprovechar el foco existente y documentar su visibilidad junto al contraste.
- **Cómo.** Corregir errores de gestión del foco que se puedan resolver con los controles actuales y verificar su indicador existente. Medir contraste en texto, iconos, bordes, estados y fondos efectivos. Usar como punto de partida las mediciones de la auditoría, con 3,95:1 en enlaces del pie, 3,15:1 en el copyright y 4,25:1 en los botones del registro con texto pequeño. Verificar si el foco queda oculto detrás de un panel en los estados existentes.
- **Completada cuando.** Quedan registrados los resultados de contraste y de foco por vista y estado. Los fallos que requieran modificar colores, indicadores o distribución permanecen documentados. [Estilos globales](../../frontend/src/index.css)

#### Evaluar reflujo, orientación e interacción por puntero · 1.3.4, 1.4.4, 1.4.5, 1.4.10, 1.4.12, 2.5.7, 2.5.8

- **Idea.** Conocer qué variantes actuales conservan el contenido y permiten interactuar.
- **Cómo.** Probar ambas orientaciones, texto al 200 %, reflujo a 320 px CSS cuando corresponda y los ajustes de espaciado de WCAG. Medir las áreas pulsables existentes con las excepciones de **24 × 24 px CSS**. Comprobar si las acciones de arrastre ya tienen una alternativa de puntero simple y si las imágenes de texto tienen una excepción aplicable. Registrar desbordamientos, recortes, objetivos pequeños y gestos sin alternativa. Las medidas se toman sobre la interfaz existente.
- **Completada cuando.** Los resultados se pueden reproducir y cada fallo identifica el elemento y la condición afectada. Los problemas que exijan rediseñar un control o cambiar su tamaño quedan pendientes.

### Iteración 4. Formularios, avisos y coherencia

#### Identificar navegación, encabezados, idiomas y propósitos · 1.3.5, 2.4.5, 2.4.6, 3.1.2, 3.2.3, 3.2.4

- **Idea.** Hacer predecible la navegación con el rotor y comunicar el propósito de los campos al navegador.
- **Cómo.** Mejorar la estructura de encabezados y etiquetas utilizando los textos visibles y conservando los estilos. Completar `autocomplete` donde corresponda y marcar cambios de idioma con `lang`. Comprobar las vías existentes para encontrar cada página, el orden de la navegación y la identificación de controles equivalentes.
- **Completada cuando.** VoiceOver permite reconocer encabezados, nombres e idiomas. El navegador identifica los campos personales, y las vías de acceso y patrones repetidos están comprobados o tienen un hallazgo registrado.

#### Anunciar cambios y apoyar la corrección de errores · 3.3.3, 3.3.4, 3.3.8, 4.1.3

- **Idea.** Poder enterarse de qué cambió después de buscar, guardar o iniciar una batalla.
- **Cómo.** Aplicar `role="status"` a mensajes ordinarios ya disponibles y reservar `role="alert"` para errores o avisos relevantes que requieran atención inmediata. Usar una región viva visualmente oculta si un estado existente necesita anunciarse y carece de un nodo adecuado. Evitar anuncios duplicados o continuos. Asociar las sugerencias de corrección a su campo, comprobar las salvaguardas ya presentes para cambios de datos y probar gestor de contraseñas y pegado.
- **Completada cuando.** Se anuncia cada estado significativo una vez sin desplazar innecesariamente el foco. Las confirmaciones existentes se entienden con VoiceOver y las credenciales se pueden autocompletar o pegar. Las carencias que afecten a la interfaz visible siguen en la matriz.

#### Evaluar tooltips y alternativas multimedia · 1.4.13, 1.2.4, 1.2.5

- **Idea.** Dar acceso al contenido de los tooltips existentes y conocer los casos en los que se necesitan alternativas adicionales.
- **Cómo.** Asociar la descripción de cada logro a su insignia y verificar que VoiceOver la anuncia aunque el tooltip esté cerrado. Comprobar si el contenido que aparece al pasar el puntero o recibir foco se puede descartar cuando corresponda, mantener visible y consultar con el puntero conforme a 1.4.13. Reutilizar los mecanismos de cierre presentes. Inventariar medios en directo y pregrabados para determinar si requieren subtítulos o audiodescripción.
- **Completada cuando.** Los requisitos de los logros se pueden leer con VoiceOver. La operación visual del tooltip se verifica por separado y se documentan las condiciones que siga sin cumplir. Los criterios multimedia tienen evidencia o una justificación de aplicabilidad. [Logros](../../frontend/src/pages/trainer/trainerAchievements.tsx)

**Cierre de la parte AA.** Se comprueban los 24 criterios AA y se repiten las pruebas de A. Un resultado favorable en VoiceOver se registra en los criterios que corresponda.

## Parte 3. Criterios de nivel AAA

### Iteración 5. Orientación semántica y verificación visual

#### Identificar la ubicación, las secciones y los destinos · 1.3.6, 2.4.8–2.4.10

- **Idea.** Reconocer la vista actual y entender los enlaces fuera de contexto con VoiceOver.
- **Cómo.** Usar `aria-current` en la navegación existente cuando corresponda. En una ficha, exponer su relación con PokéDex mediante los encabezados o regiones existentes. Describir el destino de enlaces ambiguos en su nombre accesible cuando se conozca, conservando el texto visible como parte del nombre. Usar roles, estructuras y niveles de encabezado adecuados, con nombres programáticos para iconos funcionales y regiones donde aporten información.
- **Completada cuando.** Desde un acceso directo se puede reconocer la ubicación con VoiceOver. El rotor distingue destinos y permite recorrer las secciones. Queda constancia de las necesidades de orientación o comprensión visual que aún persistan.

#### Medir contraste reforzado, área de foco y objetivos · 1.4.6, 1.4.8, 1.4.9, 2.4.12, 2.4.13, 2.5.5

- **Idea.** Establecer qué criterios de presentación cumple el diseño existente.
- **Cómo.** Medir **7:1** en texto normal y **4,5:1** en texto grande, según las excepciones. Comprobar qué ajustes de lectura ya permite Safari y cómo se comportan los bloques de texto. Revisar imágenes de texto, que todo el control enfocado quede visible y que el indicador existente alcance el área y cambio de contraste exigidos. Medir objetivos de **44 × 44 px CSS** y documentar las excepciones aplicables.
- **Completada cuando.** Hay evidencia por componente y variante. En la matriz se conservan los fallos que requieran ajustar contraste, espaciado, tamaños, áreas pulsables, presentación o indicadores de foco. [Presentación visual](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html) · [Apariencia del foco](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html)

### Iteración 6. Ayuda, continuidad e interacción

#### Exponer vocabulario y ayuda a VoiceOver · 3.1.3–3.1.6, 3.3.5

- **Idea.** Comprender términos como `Monotype`, `Type Viability` y `SP. ATK.` sin tener que deducirlos.
- **Cómo.** Reutilizar explicaciones existentes y asociar descripciones accesibles concisas al control o sección que las necesita. Ampliar abreviaturas en el árbol de accesibilidad cuando sea necesario. Verificar por separado el nivel de lectura del texto mostrado, la pronunciación cuando afecte al significado y la ayuda contextual disponible para el conjunto de usuarios.
- **Completada cuando.** VoiceOver puede consultar la explicación al llegar al elemento, sin repetición innecesaria. Se documenta si cada criterio se satisface para toda la experiencia o si falta ayuda disponible desde la interfaz actual.

#### Probar continuidad, autenticación y salvaguardas · 2.2.3–2.2.6, 3.2.5, 3.3.6, 3.3.9

- **Idea.** Verificar que el usuario puede avanzar a su ritmo, evitar errores y recuperar una tarea interrumpida.
- **Cómo.** Simular caducidad y un error de sesión durante la edición. Comprobar si se puede restaurar el trabajo de la misma cuenta a través del flujo de acceso existente. Si hace falta preservar el borrador y se puede resolver en código con los estados actuales, vincular la restauración a la cuenta y probar el aislamiento con otra cuenta. Revisar por separado los límites de inactividad con riesgo de pérdida. Evaluar los envíos existentes para comprobar reversión, corrección o confirmación, así como la autenticación con gestor de contraseñas y pegado. Registrar qué avisos o confirmaciones exigirían una vista nueva.
- **Completada cuando.** La evidencia cubre caducidad, reentrada, aislamiento de cuentas, corrección o confirmación de envíos y acceso asistido. Los fallos que requieran cambiar el flujo visible quedan pendientes. [Gestión de sesión](../../frontend/src/context/AuthContext.tsx) · [Límites de inactividad](https://www.w3.org/WAI/WCAG22/Understanding/timeouts.html)

#### Validar entradas, movimiento y medios existentes · 1.2.6–1.2.9, 1.4.7, 2.1.3, 2.3.2, 2.3.3, 2.5.6

- **Idea.** Asegurar que la funcionalidad existente se puede operar sin depender de un único dispositivo de entrada.
- **Cómo.** Completar los procesos por teclado, incluida la importación JSON, y alternar teclado, puntero y toque. Verificar el comportamiento actual con la preferencia de movimiento reducido, medir destellos y revisar las alternativas de medios aplicables. Aplicar mejoras de interacción en código si preservan los controles y estados de presentación existentes.
- **Completada cuando.** Los procesos se ejercitan con las modalidades indicadas. El informe documenta el comportamiento de movimiento reducido y destellos. Cada criterio multimedia tiene evidencia o una justificación de que no aplica.

### Iteración 7. Validar el resultado y registrar los límites

#### Probar los recorridos con VoiceOver y comparar la interfaz

- **Idea.** Verificar las mejoras de uso y el cumplimiento de la condición de conservar la interfaz.
- **Cómo.** Repetir los recorridos de la tabla con Safari y VoiceOver. Comparar las capturas con la referencia de la iteración 0 tomando el mismo estado, incluso con un control enfocado o un diálogo abierto. Inspeccionar el árbol de accesibilidad y comprobar manualmente sus anuncios. Revisar navegaciones por rotor, teclado y toque. Si se aplica el piloto, repetir el recorrido del panel con teclado en Chromium y Firefox y comprobar también la alternativa en un navegador sin soporte de Popover.
- **Completada cuando.** Las diferencias esperadas se verifican en metadatos, semántica, anuncios o acceso a las interacciones existentes. Cualquier diferencia en la presentación de la página bloquea la aceptación del cambio hasta que se ajuste. Los resultados se reproducen con los datos de ensayo.

| Recorrido | Qué comprobar |
| --- | --- |
| Inicio, navegación y errores | Título, regiones, encabezados, enlaces, foco, ubicación y regreso. |
| PokéDex y detalle | Filtros, ordenar, limpiar, paginar, resultados y errores, título por especie, identificación de habilidad oculta y regreso al último resultado. En el panel de orden, comprobar apertura, cierre, foco y conservación de los criterios. |
| Acceso y registro | Etiquetas, instrucciones, errores, autocompletado, pegado y redirección. |
| Teams | Selectores, puntos, viabilidad, guardar, cargar, importar, exportar, estados y recuperación de trabajo. |
| Simulator | Identificación de los equipos P1 y P2 y sus integrantes, selección, restricciones y resultado de batalla. |
| Trainer Card | Identificación de campos e imágenes, edición, guardado, errores y requisitos de logros. |

#### Registrar la evidencia y el nivel alcanzable

- **Idea.** Comunicar el avance de accesibilidad y los requisitos que todavía limitan la conformidad.
- **Cómo.** Registrar criterio, ruta, estado, entorno, pasos y evidencia. Usar «Cumple», «Incumple», «No aplica» con justificación o «Pendiente». En cada incumplimiento indicar si su corrección requiere cambiar la interfaz visible y queda fuera del alcance. Usar los resultados acumulados al valorar el nivel A, AA o AAA.
- **Completada cuando.** Los 86 criterios están inventariados. Existe evidencia de las mejoras aplicadas, de la comparación visual y de los incumplimientos que permanecen. Solo se declara un nivel si todos los criterios aplicables de ese nivel y de los inferiores se cumplen. [Evaluación de conformidad de W3C](https://www.w3.org/WAI/test-evaluate/conformance/wcag-em/)

## Criterios con barreras visuales conocidas o pendientes de comprobar

| Nivel | Criterio | Resultado que se debe reflejar en la matriz |
| --- | --- | --- |
| A | 1.4.1 · Uso del color | La auditoría detectó que la habilidad oculta de la ficha se distingue por color. Exponer esa información a VoiceOver mejora la alternativa programática. Si sigue faltando un equivalente visual, 1.4.1 permanece incumplido. Revisar también la gráfica de viabilidad. |
| AA | 1.4.3 y 1.4.11 · Contraste | Los valores de texto y el indicador de foco medidos en la auditoría se deben contrastar con la versión evaluada. Un contraste insuficiente se registra como incumplimiento aunque el elemento tenga un nombre accesible. |
| AA | 1.4.10, 1.4.12 y 2.5.8 · Reflujo, espaciado y tamaño mínimo | Verificar los estilos, áreas activas y excepciones actuales. Un fallo confirmado que exija un cambio visible queda pendiente. |
| AAA | 1.4.6, 1.4.8, 2.4.12, 2.4.13 y 2.5.5 · Contraste, lectura, foco y tamaño mejorados | Se mide la versión actual y se documentan los mecanismos del navegador que apliquen. Los objetivos del pie, la paginación y los desplegables medidos en la auditoría estaban por debajo de 44 × 44 px en al menos una dimensión. Confirmar por control si aplica una excepción. |

## Índice de cobertura por criterio

Cada número identifica la iteración que debe aportar la primera evidencia. Los intervalos incluyen todos los criterios entre sus extremos.

| Nivel | Iteración | Criterios |
| --- | --- | --- |
| A | 1 | 1.1.1, 1.3.1–1.3.3, 1.4.1, 2.4.1–2.4.4, 3.1.1, 3.2.6 |
| A | 2 | 1.2.1–1.2.3, 1.4.2, 2.1.1, 2.1.2, 2.1.4, 2.2.1, 2.2.2, 2.3.1, 2.5.1–2.5.4, 3.2.1, 3.2.2, 3.3.1, 3.3.2, 3.3.7, 4.1.2 |
| AA | 3 | 1.3.4, 1.4.3–1.4.5, 1.4.10–1.4.12, 2.4.7, 2.4.11, 2.5.7, 2.5.8 |
| AA | 4 | 1.2.4, 1.2.5, 1.3.5, 1.4.13, 2.4.5, 2.4.6, 3.1.2, 3.2.3, 3.2.4, 3.3.3, 3.3.4, 3.3.8, 4.1.3 |
| AAA | 5 | 1.3.6, 1.4.6, 1.4.8, 1.4.9, 2.4.8–2.4.10, 2.4.12, 2.4.13, 2.5.5 |
| AAA | 6 | 1.2.6–1.2.9, 1.4.7, 2.1.3, 2.2.3–2.2.6, 2.3.2, 2.3.3, 2.5.6, 3.1.3–3.1.6, 3.2.5, 3.3.5, 3.3.6, 3.3.9 |

[Índice oficial de criterios WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/)

## Resultados de las iteraciones de nivel A

Evaluación del 23 de noviembre de 2026. Se comparó la compilación anterior a los cambios con la implementación de las iteraciones 1 y 2. Las pruebas de navegador usaron datos de ensayo para el catálogo, la cuenta, los equipos, los logros y el resultado de batalla. Los estados «Cumple» se refieren a los recorridos y condiciones indicados. «Pendiente» identifica aspectos que todavía requieren evidencia.

**Resultado de conformidad.** La ficha sigue distinguiendo la habilidad oculta mediante el color. El texto que la identifica en el árbol de accesibilidad mejora el acceso con lector de pantalla. Para cumplir 1.4.1 en la interfaz visual hace falta una distinción perceptible adicional. [Uso del color en WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)

### Recorridos comprobados

- **Navegación.** Abrir Inicio, entrar en PokéDex desde una tarjeta y comprobar el título y el foco en la región principal. Abrir una ficha con habilidad oculta, avanzar a la especie siguiente, usar Atrás para recuperar la tarjeta de origen y usar Adelante para recuperar la ficha. Probar una URL inexistente, una ficha que devuelve 404 y otra que devuelve un error de servicio.
- **PokéDex.** Abrir SORT con Space, entrar con Tab, seleccionar un criterio y pulsar Escape. Verificar que el foco vuelve a SORT y que el criterio sigue seleccionado al reabrir. Comprobar el cierre pulsando fuera, la posición del panel con ventanas de 1440 × 1000 y 390 × 844 píxeles y la variante compatible con el panel integrado en la página.
- **Acceso y registro.** Enviar credenciales incorrectas y comprobar el foco del mensaje general. Registrar con contraseñas distintas y comprobar el foco y la descripción de Confirm password. Corregir ese valor, provocar un rechazo por correo duplicado y comprobar que el foco pasa a Email y que los otros valores siguen disponibles.
- **Teams.** Añadir un Pokémon y comprobar el foco en la tarjeta resultante. Intentar guardar sin nombre, comprobar el foco y la asociación del error, y operar el selector de movimientos. Abrir Load team, usar Escape para cerrar la lista y pulsarlo de nuevo para cerrar el diálogo. Probar un archivo JSON malformado y comprobar el mensaje asociado a Load team.
- **Simulator.** Abrir el selector de P2, comprobar su nombre accesible, cerrarlo con Escape y reabrirlo. Seleccionar el equipo de ensayo, iniciar una batalla y verificar el resultado y el retorno del foco. Revisar en el árbol de accesibilidad los integrantes asociados al botón de P1.
- **Trainer Card.** Entrar desde una URL autenticada, recuperar los logros después de un error de servicio, avanzar la lista de insignias y abrir el selector de juego favorito desde el modo de edición. Verificar el foco de búsqueda y el retorno al botón de origen con Escape.
- **Sesión.** Entregar al frontend un token de ensayo con una vida de tres segundos y verificar el retorno al estado de invitado. El servidor configura 24 horas en el entorno local y por defecto. El cierre de sesión limpia el borrador en curso de Teams. La prueba abreviada verifica el comportamiento del frontend al caducar el token.

Axe-core 4.11.1 no detectó infracciones en las reglas automáticas de nivel A ejecutadas en Inicio, PokéDex, una ficha, la página 404, registro, acceso, Teams, Simulator y Trainer Card en Brave. Las capturas de referencia y de la versión actual mostraron la misma presentación en los estados comparados. El panel de orden conservó posición y dimensiones en Brave, Firefox 159 y WebKit 27.2 a 1440 × 1000 y 390 × 844 píxeles. Se probó el retorno del foco, el cierre pulsando fuera y la persistencia de la selección. Firefox también pasó con la alternativa forzada mediante detección de capacidades. WebKit usó Opción + Tab para la navegación completa y una pulsación táctil emulada para el cierre en móvil.

Queda pendiente la validación con Safari y VoiceOver en macOS e iOS. Safari solicitó habilitar la automatización remota al intentar iniciar una sesión WebDriver. La sesión local de WebKit cubrió la geometría y la operación del panel. El comando de compilación y `pnpm lint` terminaron correctamente. `pnpm test` devolvió TS18003 porque el repositorio carece de archivos en `frontend/tests/`.

### Matriz de los 31 criterios A

| Criterio | Resultado | Evidencia o condición pendiente |
| --- | --- | --- |
| 1.1.1 Contenido no textual | Pendiente | Verificadas alternativas programáticas para fichas, viabilidad, equipos e iconos decorativos. Falta escuchar sus anuncios con VoiceOver en las variantes autenticadas. |
| 1.2.1 Solo audio o solo vídeo pregrabado | No aplica | El frontend revisado no presenta medios de estos tipos. |
| 1.2.2 Subtítulos pregrabados | No aplica | No se identificó contenido audiovisual pregrabado. |
| 1.2.3 Audiodescripción o alternativa multimedia | No aplica | No se identificó contenido audiovisual pregrabado. |
| 1.3.1 Información y relaciones | Pendiente | Regiones, encabezados, etiquetas, grupos y errores presentes en DOM y árbol de accesibilidad. Falta validar su lectura mediante rotor. |
| 1.3.2 Secuencia significativa | Pendiente | Los recorridos de escritorio siguen el orden del DOM. Falta revisar de extremo a extremo la lectura en móvil y con rotor. |
| 1.3.3 Características sensoriales | Pendiente | Se asociaron instrucciones textuales a los filtros y a los campos. Queda por recorrer el uso visual de las instrucciones y ayudas de controles personalizados. |
| 1.4.1 Uso del color | Incumple | En una ficha con habilidad oculta, el color del nombre constituye la única distinción visible. La gráfica y el medidor de contraseña requieren comprobar sus equivalencias visuales. |
| 1.4.2 Control del audio | No aplica | No se identificó reproducción automática de audio. |
| 2.1.1 Teclado | Pendiente | Probados navegación, panel de orden, diálogos y acciones de los equipos de ensayo. Queda el recorrido íntegro por teclado del selector de archivos del sistema, el guardado real y todas las variantes de los selectores. |
| 2.1.2 Sin trampas para el foco | Cumple | Escape cierra lista, panel interno o diálogo según el nivel activo. El foco vuelve al botón de origen o al control que sustituye a la ranura. |
| 2.1.4 Atajos de teclas de caracteres | No aplica | No se identificaron atajos con caracteres que actúen fuera del control enfocado. |
| 2.2.1 Tiempo ajustable | Cumple | La sesión local dura 24 horas, por encima de la excepción de 20 horas. No se encontraron otros límites para completar los flujos. Si el despliegue reduce la duración a 20 horas o menos, debe evaluarse de nuevo. |
| 2.2.2 Pausar, detener, ocultar | Cumple | El gráfico de estadísticas y la selección tienen animaciones breves. Los estados de carga terminan con una respuesta y no se observaron flujos de información que se actualicen continuamente junto al contenido. |
| 2.3.1 Tres destellos o por debajo del umbral | Pendiente | La inspección encontró una secuencia breve de selección y un brillo puntual en las estadísticas. Falta medir posibles destellos si se repiten acciones rápidas. |
| 2.4.1 Evitar bloques | Pendiente | La región principal está disponible programáticamente. El Tab de un navegador sin lector recorre la cabecera y la interfaz actual carece de enlace de salto visible al enfocar. Falta la prueba con el rotor de VoiceOver. |
| 2.4.2 Titulado de páginas | Cumple | Títulos de ruta, nombre por especie, redirección y errores comprobados con datos de ensayo en Brave. |
| 2.4.3 Orden del foco | Pendiente | Hay evidencia de orientación al navegar, recuperación de la tarjeta, diálogo y errores de campos. Queda revisar las variantes con toque, VoiceOver y el selector de archivos nativo. |
| 2.4.4 Propósito de los enlaces en contexto | Pendiente | Las entradas de Inicio y acceso son enlaces con nombre y destino. Contact and Contributions, Terms and Conditions y AI usage siguen llevando a la página 404 porque esas rutas carecen de contenido. |
| 2.5.1 Gestos del puntero | Cumple | Las acciones revisadas usan pulsación simple. El rango admite un clic en la pista y las opciones de los selectores se eligen individualmente. |
| 2.5.2 Cancelación del puntero | Pendiente | Los botones y las opciones actúan con clic. Falta verificar la cancelación táctil del rango nativo y del pulso sobre cada diálogo. |
| 2.5.3 Etiqueta en el nombre | Pendiente | Se conservó la etiqueta visible en los nombres revisados, incluidos LOGIN, PokeDex y la dirección de orden. Falta el recorrido completo con control por voz. |
| 2.5.4 Activación mediante movimiento | No aplica | No se detectaron funciones que se activen moviendo el dispositivo o al usuario. |
| 3.1.1 Idioma de la página | Cumple | El documento declara inglés mediante `lang="en"`, que coincide con el idioma principal de la interfaz. |
| 3.2.1 Al recibir el foco | Cumple | En los recorridos comprobados, recibir foco no envía datos ni cambia de página. Los campos desplegables pueden mostrar sus opciones al enfocarlos. |
| 3.2.2 Al introducir datos | Cumple | Se conservan las acciones explícitas para buscar, continuar, guardar, cargar o simular. Abrir un equipo desde su lista se realiza por selección explícita. |
| 3.2.6 Ayuda coherente | Cumple | Los enlaces técnicos del pie conservan la misma posición relativa en las páginas que los incluyen. La disponibilidad de sus destinos se recoge en 2.4.4. |
| 3.3.1 Identificación de errores | Pendiente | Verificados errores de acceso y registro, el nombre obligatorio de un equipo y el rechazo de JSON. Falta verificar los restantes rechazos del servidor con VoiceOver. |
| 3.3.2 Etiquetas o instrucciones | Pendiente | Etiquetas e instrucciones asociadas para los campos y controles revisados. El límite en bytes de la contraseña y el formato de importación se explican mediante texto visualmente oculto. Falta validar las instrucciones visibles durante esos procesos. |
| 3.3.7 Entrada redundante | Cumple | Corregir un error de registro conserva los otros valores. La confirmación de una contraseña nueva y enmascarada se acoge a la excepción descrita por WCAG. [Entrada redundante](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html) |
| 4.1.2 Nombre, función, valor | Pendiente | Axe y el árbol de Brave comprobaron los estados, nombres y descripciones de los controles ensayados. Falta verificar el anuncio de todos sus estados con VoiceOver. |

## Resultados de las iteraciones de nivel AA

Evaluación del 23 de noviembre de 2026. Se usó el commit `faca0f7` como referencia. Las pruebas se hicieron con datos de ensayo en Brave, Firefox y WebKit, y las comparaciones de presentación usaron los mismos datos, estados y tamaños de ventana. La evaluación con Safari y VoiceOver en macOS e iOS queda pendiente.

**Resultado de conformidad.** Además del incumplimiento de nivel A ya registrado para 1.4.1, se confirmaron fallos de contraste y tamaño mínimo de objetivos. Las iteraciones 3 y 4 conservan la presentación. Los cambios de color, tamaño o distribución que resolverían esos casos quedan fuera del alcance de esta implementación. [Requisitos de conformidad WCAG 2.2](https://www.w3.org/TR/WCAG22/#conformance-reqs)

### Recorridos comprobados

- **Foco y contenido superpuesto.** En PokéDex, abrir SORT, activar un criterio y usar Tab hasta el primer resultado. El panel se cierra al salir del grupo y el resultado enfocado queda visible. En Trainer Card, pasar el puntero de la insignia a su tooltip, cerrarlo con Escape y volver a abrirlo. Repetir con teclado y comprobar que Escape conserva el foco. Al alcanzar el extremo de la paginación de logros, el foco pasa a una insignia de una columna que sigue visible durante el desplazamiento. WebKit usó Opción + Tab para la navegación completa.
- **Avisos y formularios.** Buscar una especie y comprobar que la región de estado comunica el nuevo recuento. En un selector, escribir varios términos seguidos y verificar que el recuento visual se actualiza de inmediato y el aviso espera una pausa. En registro, enviar contraseñas distintas pulsando Enter desde Confirm password, corregirlas y provocar un correo duplicado. Comprobar el destino del foco, la causa y la sugerencia asociada. Probar el portapapeles en los dos campos de acceso.
- **Operaciones de cuenta.** Cancelar una edición de Trainer Card y comprobar que se conserva el nombre previo. Guardar el nuevo nombre y comprobar el aviso. Importar y guardar un equipo de ensayo, abrir la confirmación de borrado, verificar el foco inicial en Cancel y salir con Escape. Iniciar una batalla y comprobar que el resultado actualiza una región viva sin llevar el foco al mensaje.
- **Presentación.** Comparar las vistas a 1440 × 1000. Medir el ancho desplazable a 320 × 800 y en horizontal a 568 × 320. Examinar 720 × 500 como el espacio disponible al aplicar zoom de página del 200 % a una ventana de 1440 × 1000. A 390 × 844, aplicar interlineado 1,5, separación tras párrafos de 2 em, espaciado entre letras de 0,12 em y entre palabras de 0,16 em. Medir los objetivos por su rectángulo pulsable y comprobar las separaciones. Las vistas principales probadas conservaron el ancho de ventana en estos escenarios. Los elementos ornamentales de las tarjetas PokéDex pueden sobresalir de su caja y el contenedor los recorta.
- **Contraste.** Axe encontró infracciones de contraste de texto en las pantallas con pie de página, la ficha PokéDex y la página 404. Las mediciones manuales de los colores efectivos confirmaron aproximadamente 3,97:1 para los enlaces del pie, 3,19:1 para el copyright y 4,23:1 para los botones del registro a 320 px con texto de 14 px. En escritorio, el tamaño de esos botones cambia y el umbral para texto grande es distinto. [Contraste mínimo](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

La compilación y `pnpm lint` terminaron correctamente. Los recorridos de nivel A se volvieron a ejecutar con la nueva compilación, incluido el retorno a la ficha, los errores de acceso, la selección de equipos y la caducidad de una sesión de ensayo. Axe no detectó infracciones automáticas de nivel A en las nueve vistas probadas. `pnpm test` sigue devolviendo TS18003 porque `frontend/tests/` carece de archivos.

### Matriz de los 24 criterios AA

| Criterio | Resultado | Evidencia o condición pendiente |
| --- | --- | --- |
| 1.2.4 Subtítulos en directo | No aplica | No se identificaron transmisiones audiovisuales en directo en las rutas revisadas. |
| 1.2.5 Audiodescripción pregrabada | No aplica | No se identificaron vídeos pregrabados que necesiten audiodescripción. |
| 1.3.4 Orientación | Cumple | Las vistas probadas funcionan en tamaños de ventana vertical y horizontal. El frontend no bloquea una orientación. |
| 1.3.5 Identificar el propósito de la entrada | Cumple | Acceso y registro declaran los propósitos de usuario, contraseña, correo y nombre. Trainer Card declara el nombre real mediante `autocomplete="name"`. |
| 1.4.3 Contraste mínimo | Incumple | Enlaces del pie y copyright por debajo de 4,5:1. Los botones de registro con texto de 14 px también quedan por debajo del umbral. |
| 1.4.4 Cambio de tamaño del texto | Pendiente | Las vistas principales se adaptaron al espacio equivalente a zoom de página del 200 %. Queda la ampliación exclusiva de texto y la comprobación de todos los cuadros y estados. |
| 1.4.5 Imágenes de texto | Incumple | Trainer Card muestra Favorite Game y Favorite Pokémon como imágenes de texto cuando hay arte seleccionado. Sus nombres accesibles transmiten la información. Las cubiertas y los logotipos se evalúan según su función propia. |
| 1.4.10 Reflujo | Pendiente | Las nueve vistas probadas tuvieron un ancho desplazable de 320 px en la ventana de 320 px. Falta comprobar todos los estados de catálogos y diálogos con contenido extenso. |
| 1.4.11 Contraste no textual | Incumple | El anillo global de foco usa un color con transparencia. Al componer el anillo al 35 % sobre el fondo del pie, el contraste es aproximadamente 1,55:1, por debajo de 3:1. |
| 1.4.12 Espaciado del texto | Pendiente | Las vistas principales se revisaron con los cuatro ajustes de espaciado. Falta revisar controles con valores extensos y variantes completas de los diálogos. |
| 1.4.13 Contenido en hover o foco | Pendiente | Los tooltips de logros admiten Escape, permanencia y desplazamiento del puntero sobre el contenido. Falta comprobar más tamaños y requisitos de longitud variable. Los tooltips nativos de `title` se valoran según la excepción del navegador. |
| 2.4.5 Múltiples vías | Pendiente | La navegación principal y las tarjetas de Inicio dan acceso a las secciones. Las fichas se localizan por listado, filtros y navegación entre especies. Los destinos técnicos del pie siguen sin páginas propias. |
| 2.4.6 Encabezados y etiquetas | Cumple | Trainer Card conserva un encabezado descriptivo durante la edición y en estados de sesión. La navegación técnica toma el nombre del encabezado visible. |
| 2.4.7 Foco visible | Pendiente | El indicador existente se verificó en controles de orden, sus resultados y los logros. Queda comprobar otros controles, estados y motores en toda la aplicación. El contraste se registra en 1.4.11. |
| 2.4.11 Foco no oculto, mínimo | Pendiente | El panel SORT se cierra al continuar con Tab. La paginación de logros lleva el foco a una columna que queda visible durante la animación. Quedan los diálogos con contenidos largos y todas las variantes móviles. |
| 2.5.7 Movimientos de arrastre | Pendiente | Los rangos admiten selección con un clic en la pista. Falta verificar la precisión disponible con toque en todos los rangos. La paginación de logros se acciona con botones. |
| 2.5.8 Tamaño del objetivo, mínimo | Incumple | En la cabecera autenticada, el enlace del usuario y Log out miden 21 px de alto. Sus centros están separados 21 px en vertical y el círculo de 24 px alrededor de cada centro invade el objetivo vecino. El tamaño menor de otros objetivos se debe valorar junto con su separación y las excepciones. |
| 3.1.2 Idioma de las partes | Cumple | La interfaz y los mensajes estáticos revisados están en inglés. Los nombres propios y el texto introducido por el usuario carecen de un idioma adicional verificable en el modelo de datos. |
| 3.2.3 Navegación coherente | Cumple | La cabecera y el pie mantienen el orden relativo en las páginas que los comparten. |
| 3.2.4 Identificación coherente | Cumple | Las acciones repetidas y sus destinos conservan la identificación en las vistas probadas. Se verificaron navegación, acceso y acciones de reintento. |
| 3.3.3 Sugerencias ante errores | Cumple | Se asociaron sugerencias a los errores de credenciales, confirmación, correo duplicado, importación y modalidad. Las sugerencias se prueban con datos de ensayo y quedan disponibles con el campo o control afectado. |
| 3.3.4 Prevención de errores sobre datos | Cumple | Se comprobó la confirmación de borrado, su cancelación con Escape y la posibilidad de revisar, modificar y cancelar el perfil antes de guardarlo. Teams también confirma el reemplazo de un borrador modificado. [Prevención de errores sobre datos](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html) |
| 3.3.8 Autenticación accesible, mínimo | Pendiente | Pegado de usuario y contraseña comprobado en Brave. Los campos tienen tokens de autocompletado y no hay pruebas cognitivas adicionales en el acceso. Queda por probar el gestor de contraseñas nativo en Safari. |
| 4.1.3 Mensajes de estado | Pendiente | Se comprobaron las actualizaciones de regiones persistentes para PokéDex, Teams, Trainer Card y Simulator, y el recuento diferido de los selectores. Falta verificar los anuncios y su orden con VoiceOver. |
