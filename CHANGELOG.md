# Changelog (English)

## [0.9] - 2026-07-30

First functional version of TrainerForge, focused on the backend and its REST API. It allows the main trainer, Pokémon and team management features to be tested, but it does not yet include a graphical interface; the frontend is planned for version 1.0.

### Added (New Features)

- **Trainer authentication:** registration and login through the API, with JWT token issuance and a unique friend code generated for each account.
- **Trainer profiles:** viewing and managing basic profile data, with lookups by username, friend code, region, class, favorite game, favorite Pokémon and friendship. Trainers' associated videogames can also be queried.
- **Browsable Pokedex:** access to species and their main data — national number, generation, region, types, abilities, category, height, weight and base stats — with filters by name, number, type, generation, region, ability, class and stat ranges.
- **Pokémon management:** creation, retrieval, editing and deletion of registered Pokémon, including nickname, capture location, level, shiny variant, gender, ability, up to four moves, held item, nature and effort values (EVs). Filters are available by species, nickname, location, level, shiny status, gender, ability, move, item and EV ranges.
- **Team management:** creation, retrieval, updating and deletion of teams associated with a trainer and a videogame, with name, modality and visibility. Teams can organize their Pokémon by position for use in queries and simulations.
- **Initial battle simulator:** comparison of two teams containing between one and six Pokémon, provided that both teams have the same size. The estimate considers level, base stats, EVs and type effectiveness, and returns scores, a winner or draw, and a confidence percentage.
- **Initial data model and catalog:** versioned PostgreSQL schema with Flyway and reference data for generations, regions, videogames, types, abilities, moves, natures, items, species and type effectiveness. Demo trainers, achievements, Pokémon and teams are also included so the API can be tested from the first startup.
- **Validation and error responses:** validation of ranges, relationships, username and email uniqueness, friend codes and duplicate moves, together with structured HTTP responses for validation errors, authentication failures, missing resources and unexpected errors.
- **Development environment:** Docker Compose configuration for running PostgreSQL and pgAdmin with environment variables, along with Maven and Docker packaging for the backend.

### Security

- **Credential and session protection:** passwords are stored using BCrypt, are not exposed in public responses, and API resources require a valid JWT token, except for registration, login and the health endpoint.
- **Profile change authorization:** only the authenticated trainer can update or delete their own profile.

### Fixed (Bug Fixes)

- Fixed persistence for neutral natures, which do not raise or lower any stat.
- Synchronized identifier sequences after loading initial data to prevent collisions when creating new records.
- Corrected Meowscarada's recorded height and adjusted queries so that species without a second type or optional abilities are not lost.
- Standardized inherited table names, values and texts to keep the database catalog and API consistent.

## [0.9.5] - 2026-08-20

Backend stabilization release in preparation for frontend development. It expands automated coverage, makes validation easier to maintain, reduces avoidable database work and fixes API errors without changing the existing public contracts.

### Added (New Features)

- **JUnit 5 regression suite:** comprehensive unit tests for the dedicated validator layer, together with PostgreSQL Testcontainers integration tests for application startup, error responses, team visibility, trainer uniqueness, DTO query performance and Pokémon updates. This provides repeatable coverage for the backend areas most exposed to regressions.

### Changed (Improvements)

- **Maintainable validation architecture:** validation rules were extracted from services into dedicated validators, while shared ranges, size limits and accepted inputs were centralized in `ValidationLimits`. Services can now remain focused on orchestration, persistence, mapping and authorization.
- **More efficient DTO queries:** repository fetch strategies and Hibernate batch fetching reduce N+1 queries when related entities are converted into API responses.
- **Database-level visibility filtering:** team and Pokémon-team queries now return public resources and only the authenticated trainer's hidden resources, avoiding unnecessary in-memory filtering while preserving ownership and authorization rules.
- **Fewer redundant database reads:** direct repository lookups replace existence checks followed by a second read, and `existsBy...` queries validate duplicate trainer fields without loading complete entities.
- **Clearer application configuration:** production and test settings were separated, JWT configuration is bound through the type-safe `JwtProperties` record, and MapStruct uses constructor injection. Null-safety diagnostics were also resolved without changing runtime behaviour.

### Fixed (Bug Fixes)

- Unknown API routes now return a structured `404 Not Found` response instead of being handled as unexpected server errors.
- Pokémon updates preserve the identifier of the persisted entity, preventing a request DTO identifier, including a null value, from overwriting it.

## [1.0] - 2026-12-05

First version of TrainerForge with a web interface. It connects the Pokedex, Trainer Card, Team Editor and Battle Simulator to the REST API and adds achievements that trainers can unlock as they build teams and simulate battles.

### Added (New Features)

- **Web interface.** Responsive React, TypeScript and Vite application with a home page, navigation adapted to mobile and desktop, and pages for errors and unknown routes. The header displays the signed-in trainer's avatar. The footer provides project information, licensing, artwork credits and a theme control with light, dark and system modes. It follows the system preference by default and remembers manual changes.
- **Interactive Pokedex.** Paginated cards with official Pokémon artwork, filters by name, primary and secondary type, generation, region, ability and base stats, and sorting by multiple criteria with configurable priority. The list retains its filters, sorting and page during the browser session.
- **Pokémon detail pages.** Individual entries with artwork, description, national number, generation, types, category, height, weight, abilities and an animated base-stat chart that respects the reduced-motion preference. The detail page links to the previous and next Pokémon and back to the list.
- **Account access and Trainer Card.** Registration, login and logout through the web interface, with form validation, a password strength indicator and JWT session handling. Trainers can view their friend code and customise their display name, trainer class, portrait, favourite game and favourite Pokémon.
- **Team Editor.** Creation and editing of teams of up to six Pokémon, with a name, game, modality and visibility setting. Each Pokémon can have its own level, nature, ability, held item, moves and effort values (EVs). The editor includes searchable catalogues, move filtering and sorting, monotype validation and a chart showing the team's type coverage and weaknesses.
- **Team storage and transfer.** Saving, loading, updating and deleting teams from the trainer's account, with JSON import and export. The current draft is kept while navigating within the app and can be used in the simulator before saving.
- **Battle Simulator interface.** Comparisons between equally sized teams of one to six Pokémon using saved teams, the current draft or preloaded opponents such as Lance and Korrina. The interface displays both lineups and scores, the winner or draw, and the relative score difference.
- **Trainer achievements.** New challenges tied to team composition and simulator results, with progress saved to the trainer's account. The Trainer Card displays achievement badges. Hidden achievements reveal their details when unlocked, and notifications appear when a challenge is completed.

### Changed (Improvements)

- **API integration.** Added endpoints to retrieve and update the signed-in trainer's profile, retrieve and save complete teams with their Pokémon in one operation, check achievements and simulate battles with saved teams or draft lineups. The Pokedex API includes entry identifiers and returns the catalogue in ascending identifier order.
- **Catalogue updates.** Migrations switch Pokémon illustrations to official artwork, classify Mega Stones and add Z-Crystals. New API catalogues provide moves and equippable items for the team controls.
- **Accessibility.** Improved keyboard navigation, focus management in dialogs, form labels and error messages, screen reader announcements for dynamic updates, and textual descriptions of information shown in charts.
- **Asset loading.** Routes are loaded on demand, the home page uses images sized for different screens, and brand graphics, section icons and game logos use WebP.
- **Build and automated checks.** Updated the backend to Java 27 and Spring Boot 4.2.0. GitHub Actions runs backend tests and frontend lint and build checks. The backend test suite now covers public catalogue access, CORS configuration, authentication and Pokedex artwork.
- **Local startup and documentation.** A single `./quick_start.sh` command installs the frontend dependencies, starts PostgreSQL with Docker Compose, and launches Spring Boot and Vite locally. The script can reuse an API that is already running and accepts configured CORS origins when it starts the API. The README and startup guide cover this workflow, and the project documentation includes updated diagrams for the class model, database, application flow and use cases.

### Security

- **Public catalogue access.** Read-only access to the Pokedex, moves and equippable items is available without signing in. The trainer, team and battle endpoints require JWT authentication, and the backend accepts browser requests from a configurable list of origins.
- **Account and team authorisation.** Profile updates resolve the account from the authenticated identity before validating the request. Only team owners can update complete teams. The new simulator endpoint restricts saved team selection to the trainer's own teams and eligible demo opponents.
- **Repository security.** Added CodeQL scans for Java, JavaScript/TypeScript and GitHub Actions, together with Dependabot configuration. The security policy now covers the web interface and API.

### Fixed (Bug Fixes)

- Invalid or expired JWTs and tokens linked to missing accounts are handled without an unexpected server error. The web interface clears expired sessions and the associated team draft.
- Registration validates the BCrypt limit of 72 UTF-8 bytes before hashing, and the API returns structured errors for unreadable request bodies and conflicts in trainer account details.
- Corrected the default Pokedex order when no custom sort is applied, the casing of an icon import for case-sensitive builds and the colour thresholds in the base-stat chart.
- The startup script rebuilds the backend with Maven before starting it so local execution uses the current sources.

# Changelog (Spanish)

## [0.9] - 2026-07-30

Primera versión funcional de TrainerForge, centrada en el backend y en su API REST. Permite probar las funciones principales de gestión de entrenadores, Pokémon y equipos, pero todavía no incluye una interfaz gráfica; el frontend queda previsto para la versión 1.0.

### Added (Novedades)

- **Autenticación de entrenadores:** registro e inicio de sesión mediante la API, con emisión de tokens JWT y generación de un código de amigo único para cada cuenta.
- **Perfiles de entrenador:** consulta y gestión de los datos básicos del perfil, junto con búsquedas por nombre de usuario, código de amigo, región, clase, juego favorito, Pokémon favorito y amistad. También se pueden consultar los videojuegos asociados a cada entrenador.
- **Pokédex consultable:** acceso a las especies y sus datos principales —número nacional, generación, región, tipos, habilidades, categoría, altura, peso y estadísticas base— con filtros por nombre, número, tipo, generación, región, habilidad, clase y rangos de estadísticas.
- **Gestión de Pokémon:** alta, consulta, edición y eliminación de Pokémon registrados, incluyendo apodo, lugar de captura, nivel, variante shiny, género, habilidad, hasta cuatro movimientos, objeto equipado, naturaleza y valores de esfuerzo (EVs). Se incorporan filtros por especie, apodo, lugar, nivel, shiny, género, habilidad, movimiento, objeto y rangos de EVs.
- **Gestión de equipos:** creación, consulta, actualización y eliminación de equipos asociados a un entrenador y a un videojuego, con nombre, modalidad y visibilidad. Los equipos pueden organizar sus Pokémon por posición para usarlos en consultas y simulaciones.
- **Simulador inicial de combates:** comparación de dos equipos de entre uno y seis Pokémon, siempre que tengan el mismo tamaño. La estimación tiene en cuenta nivel, estadísticas base, EVs y efectividad de tipos, y devuelve puntuaciones, ganador o empate y un porcentaje de confianza.
- **Modelo de datos y catálogo inicial:** esquema PostgreSQL versionado con Flyway y datos de referencia para generaciones, regiones, videojuegos, tipos, habilidades, movimientos, naturalezas, objetos, especies y efectividad de tipos. También se incluyen entrenadores, logros, Pokémon y equipos de demostración para poder probar la API desde el primer arranque.
- **Validación y respuestas de error:** validación de rangos, relaciones, unicidad de usuarios y correos, códigos de amigo y movimientos repetidos, junto con respuestas HTTP estructuradas para errores de validación, autenticación, recursos inexistentes y errores inesperados.
- **Entorno de desarrollo:** configuración Docker Compose para levantar PostgreSQL y pgAdmin con variables de entorno, además de empaquetado del backend mediante Maven y Docker.

### Security (Seguridad)

- **Protección de credenciales y sesiones:** las contraseñas se almacenan mediante BCrypt, no se exponen en las respuestas públicas y los recursos de la API requieren un token JWT válido, salvo el registro, el inicio de sesión y el endpoint de salud.
- **Control de cambios de perfil:** solo el entrenador autenticado puede actualizar o eliminar su propio perfil.

### Fixed (Correcciones)

- Se corrigió la persistencia de las naturalezas neutrales, que no aumentan ni reducen ninguna estadística.
- Se sincronizaron las secuencias de identificadores después de cargar datos iniciales para evitar colisiones al crear nuevos registros.
- Se corrigió la altura registrada de Meowscarada y se ajustaron consultas para no perder especies que no tienen un segundo tipo o habilidades opcionales.
- Se normalizaron nombres de tablas, valores y textos heredados para mantener un catálogo coherente entre la base de datos y la API.

## [0.9.5] - 2026-08-20

Versión de estabilización del backend como preparación para el desarrollo del frontend. Amplía la cobertura automatizada, facilita el mantenimiento de las validaciones, reduce trabajo evitable en la base de datos y corrige errores de la API sin cambiar los contratos públicos existentes.

### Added (Novedades)

- **Suite de regresión con JUnit 5:** pruebas unitarias completas para la capa de validadores dedicada, junto con pruebas de integración sobre PostgreSQL mediante Testcontainers para el arranque de la aplicación, las respuestas de error, la visibilidad de los equipos, la unicidad de los entrenadores, el rendimiento de las consultas de DTO y las actualizaciones de Pokémon. Esto proporciona una cobertura repetible para las áreas del backend más expuestas a regresiones.

### Changed (Mejoras)

- **Arquitectura de validación más mantenible:** las reglas de validación se extrajeron de los servicios a validadores específicos, mientras que los rangos, límites de tamaño y entradas aceptadas compartidos se centralizaron en `ValidationLimits`. De este modo, los servicios pueden centrarse en la orquestación, persistencia, mapeo y autorización.
- **Consultas de DTO más eficientes:** las estrategias de carga de los repositorios y la carga por lotes de Hibernate reducen las consultas N+1 al convertir entidades relacionadas en respuestas de la API.
- **Filtrado de visibilidad en la base de datos:** las consultas de equipos y asociaciones entre Pokémon y equipos devuelven ahora los recursos públicos y solo los recursos ocultos del entrenador autenticado, evitando filtros innecesarios en memoria y conservando las reglas de propiedad y autorización.
- **Menos lecturas redundantes de la base de datos:** las consultas directas al repositorio sustituyen a las comprobaciones de existencia seguidas de una segunda lectura, y las consultas `existsBy...` validan los campos duplicados de los entrenadores sin cargar entidades completas.
- **Configuración de la aplicación más clara:** se separaron los ajustes de producción y pruebas, la configuración JWT se enlaza mediante el record tipado `JwtProperties` y MapStruct utiliza inyección por constructor. También se resolvieron los diagnósticos de seguridad frente a valores nulos sin cambiar el comportamiento en ejecución.

### Fixed (Correcciones)

- Las rutas desconocidas de la API devuelven ahora una respuesta estructurada `404 Not Found` en lugar de tratarse como errores inesperados del servidor.
- Las actualizaciones de Pokémon conservan el identificador de la entidad persistida, lo que impide que el identificador del DTO de la petición, incluido un valor nulo, lo sobrescriba.

## [1.0] - 2026-12-05

Primera versión de TrainerForge con interfaz web. Conecta la Pokédex, la tarjeta de entrenador, el editor de equipos y el simulador de combates con la API REST e incorpora logros que se desbloquean al crear equipos y simular combates.

### Added (Novedades)

- **Interfaz web.** Aplicación adaptable a móviles y ordenadores, desarrollada con React, TypeScript y Vite, con página de inicio, navegación y páginas para errores y rutas desconocidas. La cabecera muestra el avatar del entrenador al iniciar sesión. El pie de página reúne información del proyecto, la licencia, los créditos de las imágenes y un selector con modos claro, oscuro y del sistema. El tema sigue por defecto la preferencia del sistema y recuerda los cambios manuales.
- **Pokédex interactiva.** Fichas paginadas con ilustraciones oficiales, filtros por nombre, tipo principal y secundario, generación, región, habilidad y estadísticas base, y ordenación por varios criterios con prioridad configurable. El listado conserva los filtros, el orden y la página durante la sesión del navegador.
- **Detalle de Pokémon.** Ficha individual con ilustración, descripción, número nacional, generación, tipos, categoría, altura, peso, habilidades y una gráfica animada de estadísticas base que respeta la preferencia de movimiento reducido. Incluye enlaces al Pokémon anterior y al siguiente y permite volver al listado.
- **Acceso y tarjeta de entrenador.** Registro, inicio y cierre de sesión desde la interfaz web, con validación de formularios, indicador de fortaleza de la contraseña y gestión de sesión mediante JWT. Cada entrenador puede consultar su código de amigo y personalizar su nombre visible, clase, retrato, juego favorito y Pokémon favorito.
- **Editor de equipos.** Creación y edición de equipos de hasta seis Pokémon con nombre, juego, modalidad y visibilidad. Para cada Pokémon se pueden configurar el nivel, la naturaleza, la habilidad, el objeto equipado, los movimientos y los valores de esfuerzo (EVs). Incluye catálogos con búsqueda, filtros y ordenación de movimientos, validación de equipos monotipo y una gráfica de cobertura y debilidades por tipo.
- **Guardado e intercambio de equipos.** Los equipos se pueden guardar, cargar, actualizar y eliminar desde la cuenta del entrenador, además de importar y exportar en JSON. El borrador se conserva al navegar dentro de la aplicación y se puede usar en el simulador antes de guardarlo.
- **Interfaz del simulador de combates.** Comparación de equipos del mismo tamaño, de uno a seis Pokémon, con equipos guardados, el borrador actual u oponentes predefinidos como Lance y Korrina. La interfaz muestra las dos alineaciones, sus puntuaciones, el ganador o empate y la diferencia relativa entre las puntuaciones.
- **Logros de entrenador.** Nuevos retos ligados a la composición de los equipos y al resultado de las simulaciones, con el progreso guardado en la cuenta. La tarjeta de entrenador muestra las insignias, los logros ocultos revelan sus detalles al desbloquearse y se muestran avisos al completar un reto.

### Changed (Mejoras)

- **Integración con la API.** Se añadieron endpoints para consultar y actualizar el perfil del entrenador autenticado, consultar y guardar equipos completos con sus Pokémon en una sola operación, comprobar logros y simular combates con equipos guardados o borradores. La API de la Pokédex incluye los identificadores de las fichas y devuelve el catálogo ordenado por identificador ascendente.
- **Actualización de catálogos.** Las migraciones sustituyen las imágenes de Pokémon por las ilustraciones oficiales, clasifican las megapiedras y añaden los cristales Z. Los nuevos catálogos de la API suministran movimientos y objetos equipables al editor.
- **Accesibilidad.** Se mejoraron la navegación por teclado, la gestión del foco en los diálogos, las etiquetas y los errores de formulario, los avisos de cambios para lectores de pantalla y las descripciones textuales de los datos de las gráficas.
- **Carga de recursos.** Las rutas se cargan bajo demanda, la página de inicio utiliza imágenes adaptadas a distintos tamaños de pantalla y las imágenes de marca, los iconos de sección y los logotipos de los juegos utilizan WebP.
- **Compilación y comprobaciones automatizadas.** El backend se actualizó a Java 27 y Spring Boot 4.2.0. GitHub Actions ejecuta las pruebas del backend y las comprobaciones de lint y compilación del frontend. Las pruebas del backend cubren ahora el acceso público a los catálogos, la configuración CORS, la autenticación y las ilustraciones de la Pokédex.
- **Arranque local y documentación.** Un solo comando, `./quick_start.sh`, instala las dependencias del frontend, inicia PostgreSQL con Docker Compose y arranca Spring Boot y Vite en local. El script puede reutilizar una API que ya está en ejecución y admite la configuración de orígenes CORS cuando la inicia. El README y la guía de inicio explican este proceso, y la documentación incorpora diagramas actualizados de clases, base de datos, flujo de la aplicación y casos de uso.

### Security (Seguridad)

- **Acceso público a los catálogos.** La Pokédex, los movimientos y los objetos equipables se pueden consultar sin iniciar sesión. Los endpoints de entrenadores, equipos y combates requieren autenticación mediante JWT y el backend acepta peticiones del navegador desde una lista configurable de orígenes.
- **Autorización de cuentas y equipos.** Las actualizaciones del perfil identifican la cuenta a partir de la sesión autenticada antes de validar la petición. Solo el propietario puede guardar cambios en sus equipos completos y el nuevo endpoint del simulador limita los equipos guardados a los del entrenador y a los oponentes de demostración habilitados.
- **Seguridad del repositorio.** Se añadieron análisis de CodeQL para Java, JavaScript/TypeScript y GitHub Actions, además de la configuración de Dependabot. La política de seguridad incluye ahora la interfaz web y la API.

### Fixed (Correcciones)

- Los JWT inválidos, caducados o vinculados a cuentas inexistentes se gestionan sin provocar un error inesperado del servidor. La interfaz cierra las sesiones caducadas y elimina el borrador de equipo asociado.
- El registro comprueba el límite de BCrypt de 72 bytes en UTF-8 antes de generar el hash y la API devuelve errores estructurados para peticiones con cuerpos ilegibles y conflictos en los datos de la cuenta.
- Se corrigieron el orden predeterminado de la Pokédex cuando no hay criterios de ordenación activos, las mayúsculas de la importación de un icono para entornos que distinguen entre mayúsculas y minúsculas y los umbrales de color de la gráfica de estadísticas base.
- El script de arranque recompila el backend con Maven antes de iniciarlo para que la ejecución local utilice el código actualizado.
