# TrainerForge (English)

## Introduction and motivations

TrainerForge is my final project (TFC) for the Web Application Development Course. When I first started learning development, one of the first ideas I wanted to build was the one that TrainerForge now aims to become. Besides being a programmer, I am a passionate and seasoned video game player and, as such, one of the franchises to which I have devoted the most time has been Pokémon.

Those who share this passion with me will know that, when you become an advanced player, you end up managing multiple Pokémon teams, each with different mechanics and configurations, for different games and with various particularities. Faced with that situation, I soon began to see the need to create somewhere to store and relate all that information. Over time, I tried many options, but none fully convinced me. Therefore, I decided that, once I had the right technical knowledge, I should create the definitive tool I had always dreamed of. ***That is what TrainerForge is about.***

## Development and goals

I began developing TrainerForge at the start of 2026. The project took shape in stages, from the first REST API to the web application I’m submitting for my TFC.

### Version 1.0

Version 1.0 is the first release with a web interface. You can browse and filter the Pokédex, create an account and customise your Trainer Card, build and save Pokémon teams, and compare them in the Battle Simulator. You can also unlock achievements as you use the Team Editor and Simulator.

Once the evaluation period ends, I’ll share the roadmap for future updates and open the project to community contributions (see [How to contribute to TrainerForge](#how-to-contribute-to-trainerforge) for more details).

### Technology stack

Below is a table with the main technologies used to build this project:

<table>
	<thead>
		<tr>
			<th>Category</th>
			<th>Technology</th>
			<th>Description</th>
		</tr>
	</thead>
	<tbody>
		<tr>
			<td rowspan="5">Backend</td>
			<td>Java</td>
			<td>Main programming language.</td>
		</tr>
		<tr>
			<td>Spring Boot + Spring Data JPA</td>
			<td>Framework for REST APIs and data access.</td>
		</tr>
		<tr>
			<td>Spring Security + JWT</td>
			<td>Framework for authentication and authorization.</td>
		</tr>
		<tr>
			<td>Lombok</td>
			<td>Library used to reduce boilerplate.</td>
		</tr>
		<tr>
			<td>Maven</td>
			<td>Dependency and build management tool.</td>
		</tr>
		<tr>
			<td rowspan="3">Frontend</td>
			<td>TypeScript</td>
			<td>Main programming language.</td>
		</tr>
		<tr>
			<td>React</td>
			<td>UI library for building components.</td>
		</tr>
		<tr>
			<td>Vite</td>
			<td>Frontend build tool and development server.</td>
		</tr>
		<tr>
			<td rowspan="2">Database</td>
			<td>PostgreSQL</td>
			<td>Open-source relational database management system.</td>
		</tr>
		<tr>
			<td>DrawDB</td>
			<td>Visual database diagramming tool.</td>
		</tr>
		<tr>
			<td rowspan="3">DevOps and Version Control</td>
			<td>Git</td>
			<td>Version control system.</td>
		</tr>
		<tr>
			<td>GitHub</td>
			<td>Remote repository hosting platform.</td>
		</tr>
		<tr>
			<td>Docker</td>
			<td>Containerization platform.</td>
		</tr>
		<tr>
			<td rowspan="2">Testing</td>
			<td>JUnit 5</td>
			<td>Backend testing framework.</td>
		</tr>
		<tr>
			<td>Postman</td>
			<td>REST API testing client.</td>
		</tr>
		<tr>
			<td rowspan="3">Other</td>
			<td>Visual Studio Code</td>
			<td>IDE</td>
		</tr>
		<tr>
			<td>Figma</td>
			<td>Wireframing and mockup design tool.</td>
		</tr>
		<tr>
			<td>Diagram Design</td>
			<td>Diagram creation tool.</td>
		</tr>
	</tbody>
</table>

## How to start TrainerForge

To run TrainerForge locally, you need JDK 27, Docker with Compose, OpenSSL, Bash, curl, Node.js 24 and pnpm 12.

1. Copy `.env.example` to `.env` and fill in the values for PostgreSQL and JWT. The [start guide](Documentation/START_SEQUENCE.md#environment-configuration) explains how to generate the signing secret.
2. Run `./quick_start.sh` from the repository root. It installs the frontend dependencies, starts PostgreSQL with Docker Compose and launches Spring Boot and Vite locally. If the API is already running and responds to its health check, the script reuses it.
3. When the script reports that TrainerForge is ready, open `http://127.0.0.1:5173`. You can create your own account or sign in with a local demo account. See the [complete start guide](Documentation/START_SEQUENCE.md#trainerforge-start-sequence-english) for demo credentials and configuration.

## How to contribute to TrainerForge

External contributions will open once the TFC evaluation period ends. You’ll be able to suggest changes, report bugs and contribute through GitHub Issues and Pull Requests. To report a vulnerability privately, follow the [security policy](SECURITY.md).

In the meantime, a good way to support TrainerForge is by giving it visibility, for example by starring this repository or talking about the website with anyone interested who might benefit from it. Thank you very much for any help, however small.

# TrainerForge (Español)

## Introducción y motivaciones

TrainerForge es mi Trabajo de Fin de Ciclo (TFC), que estoy desarrollando para completar Desarrollo de Aplicaciones Web. Cuando comencé a estudiar desarrollo, una de las primeras ideas que quise desarrollar fue la que ahora pretende ser TrainerForge. Además de programador, soy un consumado videojugador y, como tal, una de las franquicias a las que más tiempo he dedicado ha sido Pokémon.

Quienes también compartan esta pasión conmigo sabrán que, cuando eres avanzado, terminas gestionando múltiples equipos Pokémon, cada uno con mecánicas y configuraciones diferentes, para plataformas distintas y con particularidades varias. Ante esa situación, pronto comencé a ver la necesidad de crear algún sitio en el que guardar toda esa información y relacionarla. A lo largo del tiempo, he probado muchas opciones, pero ninguna ha llegado a convencerme del todo. Por eso, consideré que, cuando tuviera los conocimientos técnicos adecuados, yo mismo debería crear la herramienta definitiva con la que siempre he soñado. ***En eso consiste TrainerForge.***

## Desarrollo y objetivos

Comencé a desarrollar TrainerForge a principios de 2026. El proyecto fue hecho mediante etapas, de forma modular, comenzando por la primera API REST hasta la aplicación web que presento como TFC.

### Versión 1.0

La 1.0 es la primera versión con interfaz web. Puedes consultar y filtrar la Pokédex, crear una cuenta y personalizar tu tarjeta de entrenador, crear y guardar equipos Pokémon y compararlos en el simulador de combates. También puedes desbloquear logros al usar el editor de equipos y el simulador.

Cuando termine el período de evaluación, compartiré la hoja de ruta de las próximas actualizaciones y abriré el proyecto a las aportaciones de la comunidad (consulta [Cómo colaborar con TrainerForge](#cómo-colaborar-con-trainerforge) para más información).

### Stack tecnológico

A continuación, se presenta una tabla con las principales tecnologías utilizadas para realizar este proyecto:

<table>
	<thead>
		<tr>
			<th>Categoría</th>
			<th>Tecnología</th>
			<th>Descripción</th>
		</tr>
	</thead>
	<tbody>
		<tr>
			<td rowspan="5">Backend</td>
			<td>Java</td>
			<td>Lenguaje de programación principal.</td>
		</tr>
		<tr>
			<td>Spring Boot + Spring Data JPA</td>
			<td>Framework para crear APIs REST y acceder a datos.</td>
		</tr>
		<tr>
			<td>Spring Security + JWT</td>
			<td>Framework para autenticación y autorización.</td>
		</tr>
		<tr>
			<td>Lombok</td>
			<td>Biblioteca para reducir código repetitivo.</td>
		</tr>
		<tr>
			<td>Maven</td>
			<td>Herramienta de gestión de dependencias y compilación.</td>
		</tr>
		<tr>
			<td rowspan="3">Frontend</td>
			<td>TypeScript</td>
			<td>Lenguaje de programación principal.</td>
		</tr>
		<tr>
			<td>React</td>
			<td>Librería UI para crear componentes.</td>
		</tr>
		<tr>
			<td>Vite</td>
			<td>Herramienta de compilación y servidor de desarrollo para frontend.</td>
		</tr>
		<tr>
			<td rowspan="2">Base de Datos</td>
			<td>PostgreSQL</td>
			<td>Sistema de gestión de bases de datos relacional de código abierto.</td>
		</tr>
		<tr>
			<td>DrawDB</td>
			<td>Herramienta visual de diagramación de bases de datos.</td>
		</tr>
		<tr>
			<td rowspan="3">DevOps y control de versiones</td>
			<td>Git</td>
			<td>Sistema de control de versiones.</td>
		</tr>
		<tr>
			<td>GitHub</td>
			<td>Plataforma de alojamiento de repositorios remotos.</td>
		</tr>
		<tr>
			<td>Docker</td>
			<td>Plataforma de contenedorización.</td>
		</tr>
		<tr>
			<td rowspan="2">Pruebas</td>
			<td>JUnit 5</td>
			<td>Framework de pruebas para backend.</td>
		</tr>
		<tr>
			<td>Postman</td>
			<td>Cliente para pruebas de APIs REST.</td>
		</tr>
		<tr>
			<td rowspan="3">Otros</td>
			<td>Visual Studio Code</td>
			<td>IDE</td>
		</tr>
		<tr>
			<td>Figma</td>
			<td>Herramienta para wireframes y mockups.</td>
		</tr>
		<tr>
			<td>Diagram Design</td>
			<td>Herramienta para creación de diagramas.</td>
		</tr>
	</tbody>
</table>

## Cómo iniciar TrainerForge

Para ejecutar TrainerForge en local necesitas **JDK 27**, **Docker** con Compose, **OpenSSL**, **Bash**, **curl**, **Node.js 24** y **pnpm 12**.

1. Copia `.env.example` como `.env` y rellena los valores de PostgreSQL y JWT. La [guía de inicio](Documentation/START_SEQUENCE.md#configuración-del-entorno) explica cómo generar el secreto de firma.
2. Ejecuta `./quick_start.sh` desde la raíz del repositorio. El script instala las dependencias del frontend, inicia PostgreSQL con Docker Compose y arranca Spring Boot y Vite en local. Si la API ya está en ejecución y responde a la comprobación de estado, el script la reutiliza.
3. Cuando el script indique que TrainerForge está listo, abre `http://127.0.0.1:5173`. Puedes crear tu propia cuenta o iniciar sesión con una cuenta de demostración local. Consulta la [guía de inicio completa](Documentation/START_SEQUENCE.md#secuencia-de-inicio-de-trainerforge-español) para ver las credenciales de demostración y la configuración.

## Cómo colaborar con TrainerForge

Las aportaciones de la comunidad se abrirán cuando termine la evaluación del TFC. Podrás proponer cambios, comunicar errores y colaborar mediante Issues y Pull Requests vía GitHub. Para comunicar una vulnerabilidad de seguridad, por favor, sigue la [política de seguridad](SECURITY.md) con cuidado.

Entretanto, una buena manera de colaborar con TrainerForge es dándole visibilidad, por ejemplo, marcando este repositorio con una estrella o hablando de la web con cualquier persona interesada y que le pueda sacar provecho. ¡Muchísimas gracias por cualquier ayuda, aunque sea mínima!
