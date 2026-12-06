# TrainerForge Start Sequence (English)

## Current project scope

TrainerForge 1.0 has a React web interface and a Spring Boot REST API backed by PostgreSQL. Run [`quick_start.sh`](../quick_start.sh) from the repository root to start the application in one terminal. The script runs PostgreSQL with Docker Compose and launches Spring Boot and Vite as local processes.

## Requirements

Before starting TrainerForge, make sure the following tools are available:

* **Java 27**, which is the version configured in the Maven project.
* **Docker** with Docker Compose support. On macOS, Docker Desktop is supported directly by the script; on other systems, the Docker service must already be running.
* **OpenSSL**, used to validate the JWT signing secret.
* **Bash**, required to run the start script.
* **curl**, used to check that the API and web interface respond.
* **Node.js 24 and pnpm 12**, used to install dependencies and run the frontend.

A separate Maven installation is not required because the repository includes the Maven Wrapper (`backend/mvnw`). The first run may need an internet connection to download the PostgreSQL image and the backend and frontend dependencies.

You can check the main requirements with:

```bash
java -version
docker --version
docker compose version
openssl version
curl --version
node --version
pnpm --version
```

## Environment configuration

From the repository root, create the local environment file from the provided template:

```bash
cp .env.example .env
```

Then complete `.env` with local development values. For example:

```dotenv
DB_URL=jdbc:postgresql://localhost:5432/trainerforge
DB_USERNAME=trainerforge
DB_PASSWORD=replace_with_a_secure_database_password
PGADMIN_DEFAULT_EMAIL=admin@example.com
PGADMIN_DEFAULT_PASSWORD=replace_with_a_secure_pgadmin_password
JWT_SECRET=replace_with_the_generated_base64_value
JWT_EXPIRATION_MS=86400000
```

Generate a suitable JWT secret and copy its output into `JWT_SECRET`:

```bash
openssl rand -base64 32
```

`DB_URL`, `DB_USERNAME`, `DB_PASSWORD` and `JWT_SECRET` are required when `quick_start.sh` starts the API. The database username and password must match the credentials used by the PostgreSQL container. `JWT_SECRET` must be valid Base64 that represents at least 32 bytes. `JWT_EXPIRATION_MS` is optional and defaults to `86400000` milliseconds (24 hours).

The pgAdmin values are only needed when the optional `pgadmin` Docker Compose service is used. The `.env` file contains credentials and is excluded from Git; the script also restricts its permissions before reading it. Never commit this file.

## PokeDex access and frontend origins

The Pokédex list and detail pages are available to guests. The API also exposes the health endpoint, sign-up and login, and the move and item catalogues used by the simulator. The API requires authentication for trainer profiles, saved teams, and battle simulations.

CORS permits `http://localhost` and `http://127.0.0.1` on ports `3000`, `5173`, and `5174` by default, including the address used by the script. To customise the allowed origins, set `CORS_ALLOWED_ORIGINS` in the root `.env`. Use a comma-separated list of exact origins, including the scheme and port. The list replaces the defaults. A non-empty value passed in the shell takes precedence over `.env` when the script starts the API. A running API keeps its current settings until it is restarted.

```bash
CORS_ALLOWED_ORIGINS="http://127.0.0.1:5173" ./quick_start.sh
```

## Demo accounts and credentials

After the first startup, Flyway loads five trainer profiles for API demonstrations. The following usernames, email addresses and passwords are deliberately public demo credentials. They are intended for local demonstrations only and must not be reused in production or for any real account.

The login endpoint uses the `username` field rather than the email address:

```http
POST http://localhost:8080/api/auth/login
Content-Type: application/json

{
  "username": "red",
  "password": "RedDemo2026!"
}
```

| ID | Username | Email | Demo password | Name | Region | Favorite game | Favorite Pokémon | Best friend | Friend code | Trainer class |
|---:|---|---|---|---|---|---|---|---|---|---|
| 1 | `red` | `red@trainerforge.test` | `RedDemo2026!` | Red | Kanto | Pokémon FireRed | Charizard | — | `TF-0000-0001` | Champion |
| 2 | `leaf` | `leaf@trainerforge.test` | `LeafDemo2026!` | Leaf | Kanto | Pokémon LeafGreen | Venusaur | Red | `TF-0000-0002` | Champion |
| 3 | `liko` | `liko@trainerforge.test` | `LikoDemo2026!` | Liko | Paldea | Pokémon Scarlet | Meowscarada | Rod | `TF-0000-0003` | Adventurer |
| 4 | `may` | `may@trainerforge.test` | `MayDemo2026!` | May | Hoenn | Pokémon Alpha Sapphire | Bulbasaur | Leaf | `TF-0000-0004` | Coordinator |
| 5 | `rod` | `rod@trainerforge.test` | `RodDemo2026!` | Rod | Paldea | Pokémon Scarlet | Skeledirge | Liko | `TF-0000-0005` | Adventurer |

The passwords above are provided so the profiles can be used during demonstrations. The database does not store them in plain text: migration `V10__hash_demo_trainer_passwords.sql` stores only their BCrypt hashes. Do not confuse these API credentials with the local database and pgAdmin credentials defined in `.env`.

## Recommended start

Run the script from the repository root:

```bash
./quick_start.sh
```

If the file is not executable in your environment, grant it permission once and run it again:

```bash
chmod +x quick_start.sh
./quick_start.sh
```

The script performs the following sequence:

1. Checks that Node.js and pnpm are available and that port `5173` is free.
2. Checks the API on port `8080`. If its health endpoint responds successfully, the script reuses the running API. Otherwise, it checks that the port is free, selects JDK 27, checks Docker and Maven Wrapper, and validates the backend configuration, including the JWT secret.
3. Installs the frontend dependencies from the lockfile with `pnpm install --frozen-lockfile`.
4. If the script needs to start the API, it checks Docker, starts PostgreSQL and waits up to 90 seconds for the database health check. It then runs Spring Boot with the `dev` profile using `./mvnw clean spring-boot:run` and waits for the API to respond.
5. Starts Vite at `http://127.0.0.1:5173` and prints the address once the web interface responds.

Compilation must use Maven's `javac`: the installed Eclipse compiler and Lombok combination can generate invalid Java 27 constructors (`VerifyError: Constructor must call super() or this() before return`). The local VS Code workspace disables automatic Eclipse builds (`java.autobuild.enabled` and `java.debug.settings.forceBuildBeforeLaunch` are `false`) and its Java launch configuration runs the `backend: compile (Maven)` task (`./mvnw clean compile`) before starting. These `.vscode` files are local and ignored by Git; other workstations need the equivalent configuration for their JDK path. No Java source changes are required.

During backend startup, Flyway applies the pending database migrations and Hibernate validates the resulting schema. When startup finishes, the API is available at:

```text
http://localhost:8080
```

## Start the frontend

Open `http://127.0.0.1:5173` when the script reports that TrainerForge is ready. The app uses `http://localhost:8080/api` by default. To point the frontend at another API, set `VITE_API_BASE_URL` in `frontend/.env.local` to the full base URL, including `/api`, before starting Vite. This setting changes the destination of browser requests. The script's check for the local Spring Boot API still uses port `8080`. Values prefixed with `VITE_` are visible to the browser. Keep database credentials and the JWT signing secret in the backend configuration.

## Verification

The public health endpoint can be used to confirm that the backend is ready:

```bash
curl http://localhost:8080/actuator/health
```

A successful response reports an `UP` status. Open the Pokédex in the web interface to check that it loads data from the API.

## Optional pgAdmin service

The automatic script does not start pgAdmin. To launch it separately, keep the backend running and execute from the repository root:

```bash
docker compose up -d pgadmin
```

pgAdmin is then available at `http://localhost:5050`. Sign in with `PGADMIN_DEFAULT_EMAIL` and `PGADMIN_DEFAULT_PASSWORD`. When registering the local database in pgAdmin, use `db` as the host, `5432` as the port, `trainerforge` as the database and the `DB_USERNAME`/`DB_PASSWORD` credentials from `.env`.

## Stopping and starting again

Press `Ctrl+C` in the terminal running `quick_start.sh` to stop Vite and any Spring Boot process started by the script. A reused API keeps running. PostgreSQL remains running and its data is preserved in the `postgres-data` Docker volume.

To stop the database without deleting its data, run:

```bash
docker compose stop db
```

If pgAdmin is also running, all project containers can be stopped without deleting their volumes with:

```bash
docker compose down
```

Run `./quick_start.sh` again to start TrainerForge. Avoid adding the `--volumes` option to `docker compose down` unless you intentionally want to delete the local database and pgAdmin data.

## Common startup problems

* **`.env` is missing or a required value is empty:** create it from `.env.example` and complete the required variables.
* **`JWT_SECRET` is invalid or too short:** generate it again with `openssl rand -base64 32` and copy the full output without extra spaces.
* **Docker is unavailable:** start Docker Desktop or the Docker service, then run the script again.
* **PostgreSQL does not become healthy:** inspect its recent output with `docker compose logs --tail=30 db` and verify that port `5432` is available.
* **Port `8080` is occupied:** stop the other process using that port before starting TrainerForge.
* **Port `5173` is occupied.** Free the port before running the script again so Vite can bind to it.
* **The Java version is incorrect:** install or select Java 27 and confirm the active version with `java -version`.

# Secuencia de inicio de TrainerForge (Español)

## Alcance actual del proyecto

TrainerForge 1.0 incluye una interfaz web en React y una API REST en Spring Boot con PostgreSQL. Ejecuta [`quick_start.sh`](../quick_start.sh) desde la raíz del repositorio para iniciar la aplicación en una sola terminal. El script ejecuta PostgreSQL con Docker Compose y arranca Spring Boot y Vite como procesos locales.

## Requisitos

Antes de iniciar TrainerForge, asegúrate de que estén disponibles las siguientes herramientas:

* **Java 27**, que es la versión configurada en el proyecto Maven.
* **Docker** con compatibilidad con Docker Compose. En macOS, el script permite utilizar directamente Docker Desktop; en otros sistemas, el servicio de Docker debe estar ya iniciado.
* **OpenSSL**, utilizado para validar el secreto de firma de los JWT.
* **Bash**, necesario para ejecutar el script de inicio.
* **curl**, utilizado para comprobar que la API y la interfaz web responden.
* **Node.js 24 y pnpm 12**, necesarios para instalar las dependencias e iniciar el frontend.

No es necesario instalar Maven por separado, ya que el repositorio incluye Maven Wrapper (`backend/mvnw`). Durante la primera ejecución puede hacer falta conexión a Internet para descargar la imagen de PostgreSQL y las dependencias del backend y del frontend.

Puedes comprobar los requisitos principales mediante:

```bash
java -version
docker --version
docker compose version
openssl version
curl --version
node --version
pnpm --version
```

## Configuración del entorno

Desde la raíz del repositorio, crea el archivo de entorno local a partir de la plantilla incluida:

```bash
cp .env.example .env
```

A continuación, completa `.env` con valores de desarrollo local. Por ejemplo:

```dotenv
DB_URL=jdbc:postgresql://localhost:5432/trainerforge
DB_USERNAME=trainerforge
DB_PASSWORD=sustituir_por_una_contrasena_segura_para_la_base_de_datos
PGADMIN_DEFAULT_EMAIL=admin@example.com
PGADMIN_DEFAULT_PASSWORD=sustituir_por_una_contrasena_segura_para_pgadmin
JWT_SECRET=sustituir_por_el_valor_base64_generado
JWT_EXPIRATION_MS=86400000
```

Genera un secreto JWT adecuado y copia el resultado en `JWT_SECRET`:

```bash
openssl rand -base64 32
```

`DB_URL`, `DB_USERNAME`, `DB_PASSWORD` y `JWT_SECRET` son obligatorios cuando `quick_start.sh` inicia la API. El usuario y la contraseña de la base de datos deben coincidir con las credenciales utilizadas por el contenedor de PostgreSQL. `JWT_SECRET` debe ser un valor Base64 válido que represente al menos 32 bytes. `JWT_EXPIRATION_MS` es opcional y utiliza de forma predeterminada `86400000` milisegundos (24 horas).

Los valores de pgAdmin solo son necesarios cuando se utiliza el servicio opcional `pgadmin` de Docker Compose. El archivo `.env` contiene credenciales y está excluido de Git; el script también restringe sus permisos antes de leerlo. No subas nunca este archivo al repositorio.

## Acceso a la PokeDex y orígenes del frontend

La Pokédex y sus fichas se pueden consultar sin iniciar sesión. La API también ofrece acceso público al endpoint de estado, al registro e inicio de sesión y a los catálogos de movimientos y objetos que utiliza el simulador. Los perfiles de entrenador, los equipos guardados y las simulaciones de combate requieren autenticación.

CORS permite por defecto `http://localhost` y `http://127.0.0.1` en los puertos `3000`, `5173` y `5174`, incluida la dirección que usa el script. Para personalizar los orígenes permitidos, configura `CORS_ALLOWED_ORIGINS` en el `.env` de la raíz. Indica los orígenes exactos separados por comas, con el protocolo y el puerto. La lista sustituye a los valores predeterminados. Un valor no vacío pasado desde la terminal tiene prioridad sobre el de `.env` cuando el script inicia la API. Una API que ya está en ejecución conserva su configuración hasta que se reinicia.

```bash
CORS_ALLOWED_ORIGINS="http://127.0.0.1:5173" ./quick_start.sh
```

## Cuentas demo y credenciales

Después del primer arranque, Flyway carga cinco perfiles de entrenador para realizar demostraciones de la API. Los siguientes nombres de usuario, correos electrónicos y contraseñas son credenciales demo deliberadamente públicas. Están destinadas únicamente a demostraciones locales y no deben reutilizarse en producción ni en cuentas reales.

El endpoint de inicio de sesión utiliza el campo `username`, no la dirección de correo electrónico:

```http
POST http://localhost:8080/api/auth/login
Content-Type: application/json

{
  "username": "red",
  "password": "RedDemo2026!"
}
```

| ID | Usuario | Correo electrónico | Contraseña demo | Nombre | Región | Juego favorito | Pokémon favorito | Mejor amigo | Código de amigo | Clase de entrenador |
|---:|---|---|---|---|---|---|---|---|---|---|
| 1 | `red` | `red@trainerforge.test` | `RedDemo2026!` | Red | Kanto | Pokémon FireRed | Charizard | — | `TF-0000-0001` | Champion |
| 2 | `leaf` | `leaf@trainerforge.test` | `LeafDemo2026!` | Leaf | Kanto | Pokémon LeafGreen | Venusaur | Red | `TF-0000-0002` | Champion |
| 3 | `liko` | `liko@trainerforge.test` | `LikoDemo2026!` | Liko | Paldea | Pokémon Scarlet | Meowscarada | Rod | `TF-0000-0003` | Adventurer |
| 4 | `may` | `may@trainerforge.test` | `MayDemo2026!` | May | Hoenn | Pokémon Alpha Sapphire | Bulbasaur | Leaf | `TF-0000-0004` | Coordinator |
| 5 | `rod` | `rod@trainerforge.test` | `RodDemo2026!` | Rod | Paldea | Pokémon Scarlet | Skeledirge | Liko | `TF-0000-0005` | Adventurer |

Las contraseñas anteriores se incluyen para poder utilizar los perfiles durante las demostraciones. La base de datos no las almacena en texto plano: la migración `V10__hash_demo_trainer_passwords.sql` guarda únicamente sus hashes BCrypt. No confundas estas credenciales de la API con las credenciales locales de la base de datos y pgAdmin definidas en `.env`.

## Inicio recomendado

Ejecuta el script desde la raíz del repositorio:

```bash
./quick_start.sh
```

Si el archivo no tiene permiso de ejecución en tu entorno, concédeselo una vez y vuelve a iniciarlo:

```bash
chmod +x quick_start.sh
./quick_start.sh
```

El script realiza la siguiente secuencia:

1. Comprueba que Node.js y pnpm estén disponibles y que el puerto `5173` esté libre.
2. Comprueba la API en el puerto `8080`. Si el endpoint de estado responde correctamente, el script reutiliza la API en ejecución. En caso contrario, comprueba que el puerto esté libre, selecciona JDK 27, comprueba Docker y Maven Wrapper, y valida la configuración del backend, incluido el secreto JWT.
3. Instala las dependencias del frontend a partir del fichero de bloqueo con `pnpm install --frozen-lockfile`.
4. Si el script necesita iniciar la API, comprueba Docker, arranca PostgreSQL y espera hasta 90 segundos a que la base de datos supere su comprobación de estado. Después inicia Spring Boot con el perfil `dev` mediante `./mvnw clean spring-boot:run` y espera a que responda la API.
5. Arranca Vite en `http://127.0.0.1:5173` y muestra la dirección cuando responde la interfaz web.

La compilación debe utilizar `javac` mediante Maven: la combinación instalada del compilador de Eclipse y Lombok puede generar constructores inválidos para Java 27 (`VerifyError: Constructor must call super() or this() before return`). La configuración local de VS Code desactiva la compilación automática de Eclipse (`java.autobuild.enabled` y `java.debug.settings.forceBuildBeforeLaunch` están en `false`) y ejecuta la tarea `backend: compile (Maven)` (`./mvnw clean compile`) antes de iniciar la aplicación desde la configuración Java. Estos archivos de `.vscode` son locales y están ignorados por Git; otros equipos necesitan la configuración equivalente con la ruta de su JDK. No se requieren cambios en las clases Java.

Durante el arranque del backend, Flyway aplica las migraciones pendientes de la base de datos y Hibernate valida el esquema resultante. Cuando finaliza el inicio, la API está disponible en:

```text
http://localhost:8080
```

## Inicio del frontend

Abre `http://127.0.0.1:5173` cuando el script indique que TrainerForge está listo. La aplicación usa `http://localhost:8080/api` por defecto. Para que el frontend use otra API, configura `VITE_API_BASE_URL` en `frontend/.env.local` con la URL base completa, incluido `/api`, antes de iniciar Vite. Este ajuste cambia el destino de las peticiones del navegador. La comprobación de Spring Boot local que hace el script sigue usando el puerto `8080`. Las variables con prefijo `VITE_` son visibles en el navegador. Guarda las credenciales de la base de datos y el secreto de firma JWT en la configuración del backend.

## Verificación

El endpoint público de estado permite confirmar que el backend está preparado:

```bash
curl http://localhost:8080/actuator/health
```

Una respuesta correcta muestra el estado `UP`. Abre la Pokédex en la interfaz web para comprobar que carga los datos de la API.

## Servicio pgAdmin opcional

El script automático no inicia pgAdmin. Para arrancarlo por separado, mantén el backend en ejecución y ejecuta desde la raíz del repositorio:

```bash
docker compose up -d pgadmin
```

pgAdmin queda disponible en `http://localhost:5050`. Inicia sesión con `PGADMIN_DEFAULT_EMAIL` y `PGADMIN_DEFAULT_PASSWORD`. Al registrar la base de datos local en pgAdmin, utiliza `db` como host, `5432` como puerto, `trainerforge` como base de datos y las credenciales `DB_USERNAME`/`DB_PASSWORD` de `.env`.

## Detención y nuevo inicio

Pulsa `Ctrl+C` en la terminal donde se ejecuta `quick_start.sh` para detener Vite y el proceso de Spring Boot si lo inició el script. Si el script reutilizó una API en ejecución, esta sigue activa. PostgreSQL permanece en ejecución y sus datos se conservan en el volumen de Docker `postgres-data`.

Para detener la base de datos sin eliminar sus datos, ejecuta:

```bash
docker compose stop db
```

Si pgAdmin también está en ejecución, puedes detener todos los contenedores del proyecto sin eliminar sus volúmenes mediante:

```bash
docker compose down
```

Ejecuta de nuevo `./quick_start.sh` para iniciar TrainerForge. Evita añadir la opción `--volumes` a `docker compose down`, salvo que quieras eliminar intencionadamente los datos locales de la base de datos y pgAdmin.

## Problemas habituales de inicio

* **Falta `.env` o un valor obligatorio está vacío:** créalo a partir de `.env.example` y completa las variables necesarias.
* **`JWT_SECRET` no es válido o es demasiado corto:** vuelve a generarlo con `openssl rand -base64 32` y copia el resultado completo sin espacios adicionales.
* **Docker no está disponible:** inicia Docker Desktop o el servicio de Docker y vuelve a ejecutar el script.
* **PostgreSQL no alcanza un estado correcto:** revisa su salida reciente mediante `docker compose logs --tail=30 db` y comprueba que el puerto `5432` esté disponible.
* **El puerto `8080` está ocupado:** detén el otro proceso que utiliza ese puerto antes de iniciar TrainerForge.
* **El puerto `5173` está ocupado.** Libera el puerto antes de volver a ejecutar el script para que Vite pueda utilizarlo.
* **La versión de Java es incorrecta:** instala o selecciona Java 27 y confirma la versión activa mediante `java -version`.
