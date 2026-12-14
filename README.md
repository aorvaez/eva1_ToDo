<p align="center">
  <img src="assets/images/Logo_IPSS.png" alt="Logo del Instituto Profesional San Sebastián" width="420">
</p>

# ToDo-app – Lista de tareas móvil

**Desarrollo de Aplicaciones Móviles**
Instituto Profesional San Sebastián

| | |
|---|---|
| **Profesor** | Boris Belmar Muñoz |
| **Alumno** | Andrés Antonio Orellana Narváez |
| **Sección** | 51 |
| **Rama actual** | `eva3` (la Evaluación 1 está en `main` y la Evaluación 2 en `eva2`) |

---

## ÍNDICE

1. [Qué es la app](#1-qué-es-la-app)
2. [Evaluaciones: qué se hizo y qué viene](#2-evaluaciones-qué-se-hizo-y-qué-viene)
3. [Cómo iniciar el proyecto](#3-cómo-iniciar-el-proyecto)
4. [Comandos de calidad](#4-comandos-de-calidad)
5. [Navegación](#5-navegación)
6. [Estructura de archivos](#6-estructura-de-archivos)
7. [Documentos](#7-documentos)

---

## 1. QUÉ ES LA APP

Una app de **lista de tareas** para el celular, hecha con **Expo (React Native) y TypeScript**. Cada tarea tiene un **título** y una **descripción con formato** (negrita, cursiva, listas y casillas), y además puede tener una **foto**, el **lugar** donde se creó y el **clima** de ese lugar.

Se puede usar **sin cuenta** (las tareas quedan en el teléfono) o **con cuenta** de correo y contraseña (las tareas se guardan en la nube y se sincronizan en tiempo real entre dispositivos). La cuenta es opcional.

---

## 2. EVALUACIONES: QUÉ SE HIZO Y QUÉ VIENE

| | Evaluación 1 | Evaluación 2 | Evaluación 3 |
|---|---|---|---|
| **Rama** | `main` | `eva2` | `eva3` |
| **Tema** | Interfaz y operaciones básicas | Periféricos, servicios web y seguridad | Emuladores, depuración y pruebas automatizadas |
| **Pruebas** | 16 | 87 (12 suites) | 90 unitarias con cobertura + 11 E2E con Appium en 3 emuladores |
| **Informe** | [informe-eva1.md](docs/informe-eva1.md) | [informe-eva2.md](docs/informe-eva2.md) | [informe-eva3.md](docs/informe-eva3.md) |

### Evaluación 1: la base de la app (rama `main`)

- Listar, agregar, editar y eliminar tareas (con confirmación al eliminar).
- Título y descripción obligatorios; descripción con formato usando el editor TenTap.
- Navegación stack con Expo Router; estado con Context y `useReducer`; diseño con Material Design 3.
- Datos **solo en memoria**: al cerrar la app se perdían. Sin cuentas ni periféricos.

### Evaluación 2: periféricos, nube y APIs (rama `eva2`)

- **Cámara:** adjuntar una foto a la tarea (`expo-image-picker`).
- **GPS:** lugar donde se crea la tarea, con nombre del lugar y clima actual (Open-Meteo).
- **Guardado local** con AsyncStorage: funciona sin conexión.
- **Cuentas opcionales** con Firebase Auth y **sincronización en tiempo real** con Firestore, con reglas para que cada persona solo vea sus tareas.
- **Importación** de tareas desde JSONPlaceholder.
- Permisos pedidos en contexto, con aviso y acceso a los ajustes si se niegan.

### Evaluación 3: alcance (rama `eva3`, en curso)

La rúbrica evalúa tres indicadores:

| Indicador | Puntos |
|---|---|
| Configurar emuladores en distintas plataformas y versiones del sistema operativo | 30 |
| Depurar con emuladores para encontrar y corregir errores, y mejorar estabilidad y rendimiento | 40 |
| Pruebas automatizadas en emuladores | 30 |

| Línea de trabajo | Qué incluye | Estado |
|---|---|---|
| Emuladores | Tres emuladores Android (11, 14 y 17) con pantallas y navegación distintas. GPS, cámara y permisos simulados | Hecho |
| Depuración | Capturas, Logcat, `dumpsys` y log de Appium. Se encontró y corrigió un error real: la ubicación nunca usaba el GPS | Hecho; quedan pendientes conocidos |
| Pruebas unitarias | Jest con informe de cobertura | Hecho: 90 pruebas, 95 % de sentencias en los archivos probados |
| Pruebas de extremo a extremo (E2E) | **Appium** con el driver **UiAutomator2** sobre el APK: 11 casos (tareas, cuenta, cámara y GPS) | Hecho: 11 de 11 en los tres emuladores |
| Seguridad (pedido en el enunciado) | Cifrado de los datos guardados en el teléfono, auditoría de dependencias y pruebas de seguridad automatizadas | Planificado |

El detalle, la configuración de cada emulador y el plan de pruebas están en [docs/informe-eva3.md](docs/informe-eva3.md).

---

## 3. CÓMO INICIAR EL PROYECTO

### Requisitos

- **Node.js** y **npm** (el proyecto se desarrolló con Node 24).
- Para ver la app, una de estas opciones:
  - un celular Android con **Expo Go** para **SDK 57**, o
  - un **emulador** de Android Studio (ver [informe-eva3.md, sección 4](docs/informe-eva3.md#4-configuración-de-emuladores)).
- Solo para generar el APK y correr pruebas con Appium: **JDK 17 o superior** (se probó con el 21) y las variables `JAVA_HOME` y `ANDROID_HOME`.

### Pasos

```bash
# 1. Descargar el proyecto y entrar a la rama de la Evaluación 3
git clone https://github.com/aorvaez/eva1_ToDo.git
cd eva1_ToDo
git switch eva3

# 2. Instalar dependencias
npm install

# 3. (Opcional) Configurar Firebase: ver la sección siguiente.
#    Sin este paso la app funciona igual, sin cuentas ni nube.

# 4. Iniciar el servidor de desarrollo, limpiando la caché
npx expo start -c
```

Con el servidor en marcha:

| Dónde | Qué hacer |
|---|---|
| Celular | Escanear el código QR con **Expo Go** |
| Emulador Android | Abrir el emulador desde Android Studio (**Device Manager**) y pulsar `a` en la terminal |
| Navegador | Pulsar `w` en la terminal |

La opción `-c` se usa cada vez que cambia el `.env`, porque Expo copia esas variables al compilar.

### Scripts de npm

| Script | Qué hace | Cuándo usarlo |
|---|---|---|
| `npm start` | Igual que `npx expo start`: servidor de desarrollo para **Expo Go** | Desarrollo habitual |
| `npm run android` | Compila la app nativa de desarrollo (`expo run:android`), la instala en el emulador o celular conectado por USB y abre el servidor | Para probar sin Expo Go. Requiere JDK y `ANDROID_HOME`. La primera vez tarda varios minutos |
| `npm run ios` | Lo mismo para iOS (`expo run:ios`) | Solo en macOS con Xcode; en Windows no funciona |
| `npm run web` | Abre la app en el navegador | Revisión rápida de la interfaz |
| `npm test` | Pruebas unitarias con Jest | Antes de entregar o subir cambios |
| `npm run lint` | Revisa el estilo del código | Antes de entregar o subir cambios |
| `npm run e2e:build` | Genera e instala el APK *release* que usa Appium | Una vez, y cada vez que cambie el código de la app |
| `npm run appium` | Inicia el servidor Appium (lo mismo que `npx appium`) | En su propia terminal, antes de `npm run e2e` |
| `npm run e2e` | Corre las 11 pruebas E2E en el emulador | Con Appium en marcha (ver «Pruebas E2E con Appium en el emulador») |

> `npm run android` y `npm run ios` ya no abren Expo Go: Expo los cambió a `expo run:*` al generar la carpeta `android/`. Para abrir la app en Expo Go se usa `npm start` y se pulsa `a` con el emulador abierto.

### Configurar Firebase (opcional)

1. En la consola de Firebase se crea un proyecto y se registra una **app web**.
2. **Authentication → Método de acceso:** se activa **Correo electrónico/contraseña**.
3. **Firestore Database:** se crea en modo producción.
4. En **Firestore → Reglas** se publican estas reglas:

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{uid}/tasks/{taskId} {
         allow read, write: if request.auth != null && request.auth.uid == uid;
       }
     }
   }
   ```

5. Se copia `.env.example` a `.env` en la raíz y se completan los seis valores de `firebaseConfig`.

### Pruebas E2E con Appium en el emulador

Appium prueba la app instalada como APK, no dentro de Expo Go. No hace falta tener `npx expo start` corriendo.

```bash
# 1. Con un emulador abierto: generar el APK release e instalarlo
npm run e2e:build

# 2. En otra terminal: servidor Appium (el driver UiAutomator2 ya viene en el proyecto)
npx appium

# 3. Correr las 11 pruebas (por defecto en el emulador Pixel_7_API_34)
npm run e2e
```

Para usar otro emulador se define la variable `AVD` (en PowerShell: `$env:AVD = 'Pixel_4_API_30'; npm run e2e`). Las capturas y videos de cada corrida quedan en `e2e/artifacts/<emulador>/`.

El primer `e2e:build` genera la carpeta `android/` (no se sube a Git) y tarda varios minutos (unos 37 en el equipo de pruebas); los siguientes, unos 3. Requisitos en Windows: `JAVA_HOME`, `ANDROID_HOME` y **rutas largas activadas**. Los pasos están en [informe-eva3.md, sección 4](docs/informe-eva3.md#4-configuración-de-emuladores).

---

## 4. COMANDOS DE CALIDAD

| Comando | Qué hace |
|---|---|
| `npx jest` | Ejecuta las pruebas unitarias (12 suites, 90 pruebas) |
| `npx jest --coverage` | Igual, más el informe de cobertura en `coverage/` (no se sube a Git) |
| `npx tsc --noEmit` | Revisa los tipos de TypeScript (incluye las pruebas E2E) |
| `npx expo lint` | Revisa el estilo y errores comunes |
| `npm run e2e` | Pruebas E2E con Appium en el emulador (ver la sección 3) |

---

## 5. NAVEGACIÓN

Navegación **stack** con tres pantallas: **Mis tareas** (lista), **Nueva tarea / Editar tarea** (formulario) e **Iniciar sesión** (opcional). La app abre directo en la lista, con o sin cuenta.

```mermaid
flowchart TD
    A([Abrir la app]) --> L["Mis tareas<br/>(ruta /)"]
    L -- "Iniciar sesión (cabecera, sin cuenta)" --> LG["Iniciar sesión<br/>(/login)"]
    L -- "Salir (cabecera, con cuenta)" --> L
    LG -- "Entrar o crear cuenta (válido)" --> OFF{"¿Importar tus tareas?<br/>(solo si tenías tareas sin cuenta)"}
    OFF -- "Importar" --> L
    OFF -- "Ahora no" --> L
    LG -- "Seguir sin cuenta" --> L
    L -- "Botón Importar tareas" --> L
    L -- "Botón flotante +" --> F1["Nueva tarea<br/>(/task-form)"]
    L -- "Tocar una tarea" --> F2["Editar tarea<br/>(/task-form?id=...)"]
    L -- "Ícono papelera" --> D{"¿Eliminar<br/>esta tarea?"}
    D -- "Eliminar" --> L
    D -- "Cancelar" --> L
    F1 -- "Guardar (válido)" --> L
    F2 -- "Guardar (válido)" --> L
    F1 -- "Guardar (inválido)" --> F1
    F2 -- "Guardar (inválido)" --> F2
    F1 -- "Atrás (sin guardar)" --> L
    F2 -- "Atrás (sin guardar)" --> L
    F2 -- "La tarea ya no existe" --> L
```

---

## 6. ESTRUCTURA DE ARCHIVOS

```
ToDo-app/
├── README.md          # Este resumen
├── AGENTS.md          # Instrucciones del proyecto para agentes de IA
├── app.json           # Configuración de Expo y textos de permisos
├── .env.example       # Plantilla de Firebase (el .env real no se sube)
├── docs/              # Informes, brief, stack, diseño y capturas
├── e2e/               # Pruebas E2E con Appium (tareas, cuenta, cámara y GPS)
└── src/
    ├── app/           # Pantallas (cada archivo es una ruta)
    ├── components/    # Piezas de interfaz y sincronización
    ├── context/       # Estado compartido: sesión y tareas
    ├── services/      # Cámara, GPS, clima, importación, Firebase
    ├── storage/       # Guardado local por persona
    ├── utils/         # Funciones puras (validación, sincronización)
    ├── types/ theme/  # Tipos y diseño
    └── __tests__/     # Pruebas unitarias
```

El detalle de cada archivo está en [informe-eva2.md, sección 9](docs/informe-eva2.md#9-estructura-de-archivos).

---

## 7. DOCUMENTOS

| Documento | Contenido |
|---|---|
| [docs/informe-eva3.md](docs/informe-eva3.md) | Evaluación 3: emuladores, depuración y pruebas automatizadas |
| [docs/informe-eva2.md](docs/informe-eva2.md) | Informe completo de la Evaluación 2 (requisitos, periféricos, APIs, seguridad, limitaciones) |
| [docs/avances-eva2.md](docs/avances-eva2.md) | Registro paso a paso de la Evaluación 2 |
| [docs/informe-eva1.md](docs/informe-eva1.md) | Informe completo de la Evaluación 1 |
| [docs/brief.md](docs/brief.md) | Qué se construye y criterios de aceptación |
| [docs/stack.md](docs/stack.md) | Con qué se construye y por qué (incluye Expo en lugar de Ionic) |
| [docs/design.md](docs/design.md) | Diseño visual |
