> **Informe de la Evaluación 3** (rama `eva3`, en curso). Es la base del informe de entrega en Word o PDF (máximo 6 páginas, archivo `EVU3_ORELLANA_ANDRES`). Los emuladores, la depuración y las pruebas automatizadas están hechos y con resultados reales; lo que falta (seguridad y algunos escenarios) se marca **Pendiente**. El resumen del proyecto está en el [README](../README.md).

<p align="center">
  <img src="../assets/images/Logo_IPSS.png" alt="Logo del Instituto Profesional San Sebastián" width="420">
</p>

# Evaluación 3 – ToDo-app: emuladores, depuración y pruebas automatizadas

**Desarrollo de Aplicaciones Móviles**
Instituto Profesional San Sebastián

| | |
|---|---|
| **Profesor** | Boris Belmar Muñoz |
| **Alumno** | Andrés Antonio Orellana Narváez |
| **Sección** | 51 |
| **Rama** | `eva3` (Evaluación 1 en `main`, Evaluación 2 en `eva2`) |

---

## ÍNDICE

1. [Portada](#evaluación-3--todo-app-emuladores-depuración-y-pruebas-automatizadas)
2. [Introducción](#2-introducción)
3. [Punto de partida y requisitos del enunciado](#3-punto-de-partida-y-requisitos-del-enunciado)
4. [Configuración de emuladores](#4-configuración-de-emuladores)
5. [Depuración con emuladores](#5-depuración-con-emuladores)
6. [Pruebas automatizadas](#6-pruebas-automatizadas)
7. [Seguridad y protección de datos](#7-seguridad-y-protección-de-datos)
8. [Evidencias](#8-evidencias)
9. [Conclusión](#9-conclusión)
10. [Referencias](#10-referencias)

Documentos relacionados: [informe-eva2.md](informe-eva2.md) (estado al terminar la Evaluación 2), [informe-eva1.md](informe-eva1.md), [brief.md](brief.md) (criterios de aceptación) y [stack.md](stack.md).

---

## 2. INTRODUCCIÓN

La Evaluación 3 se centra en el resultado de aprendizaje **1.1: utilizar emuladores para probar y depurar aplicaciones móviles durante el desarrollo**. La app ToDo-app ya tiene cámara, GPS, cuentas, nube e importación desde una API (Evaluación 2). En esta etapa se trata de **probarla de forma sistemática**: en varios dispositivos y versiones de Android, depurando sus errores con las herramientas del emulador y automatizando las pruebas.

La rúbrica evalúa tres indicadores:

| Indicador | Puntos | Sección |
|---|---|---|
| Configura emuladores para probar en diferentes plataformas y versiones del sistema operativo, cubriendo múltiples escenarios de uso | 30 | [4](#4-configuración-de-emuladores) |
| Implementa técnicas de depuración con emuladores para identificar y resolver errores, mejorando estabilidad y rendimiento | 40 | [5](#5-depuración-con-emuladores) |
| Realiza pruebas automatizadas en emuladores para asegurar la calidad continua | 30 | [6](#6-pruebas-automatizadas) |

La forma de probar sigue lo visto en la clase del 23 de noviembre: la **pirámide de pruebas**, con muchas pruebas unitarias (Jest, funciones puras y *mocks*) en la base y pocas pruebas de extremo a extremo (E2E) en la punta, automatizadas con **Appium** y el driver **UiAutomator2** sobre el emulador de Android Studio.

---

## 3. PUNTO DE PARTIDA Y REQUISITOS DEL ENUNCIADO

El enunciado repite los requisitos de la Evaluación 2 y agrega cifrado, auditorías y Appium.

| Requisito del enunciado | Dónde se cumple | Estado |
|---|---|---|
| Capturar imágenes con la cámara y adjuntarlas | `src/services/camera.ts`, `src/app/task-form.tsx` | Hecho (Eva 2) |
| Registrar la ubicación (GPS) de cada tarea | `src/services/location.ts` | Hecho (Eva 2) |
| Sincronizar las tareas con un servicio web | Firestore: `src/services/tasksRemote.ts`, `src/components/TasksSync.tsx` | Hecho (Eva 2) |
| Importar tareas desde una API externa | JSONPlaceholder: `src/services/api.ts` | Hecho (Eva 2) |
| Pruebas automatizadas de cámara y ubicación | Jest: `src/__tests__/camera.test.ts`, `location.test.ts`. Appium: `e2e/peripherals.e2e.mts` (E2E-09 a 11) | Hecho, en 3 emuladores |
| Autenticación robusta (Firebase Auth o Auth0) | Firebase Auth: `src/services/auth.ts` | Hecho (Eva 2) |
| Almacenamiento local sin conexión | AsyncStorage: `src/storage/tasksStorage.ts` | Hecho (Eva 2) |
| Sincronización en tiempo real y datos adicionales por tarea | Firestore en tiempo real; clima con Open-Meteo | Hecho (Eva 2) |
| Proteger datos sensibles con cifrado | Ver [sección 7](#7-seguridad-y-protección-de-datos) | Pendiente |
| Auditorías de seguridad y pruebas de penetración | Ver [sección 7](#7-seguridad-y-protección-de-datos) | Pendiente |
| Pruebas de seguridad automatizadas | Validación de datos remotos (`taskSync.test.ts`, `tasksStorage.test.ts`); reglas de Firestore pendientes | Parcial |
| Herramientas de pruebas: Jest y Appium | Jest (90 pruebas) y Appium con UiAutomator2 (11 casos E2E): [sección 6](#6-pruebas-automatizadas) | Hecho |

**Framework.** El enunciado menciona Ionic y Capacitor. Desde la Evaluación 1 el proyecto usa **Expo (React Native)**, que ofrece los mismos periféricos mediante módulos oficiales. La justificación está en [stack.md](stack.md). Appium y los emuladores de Android Studio funcionan igual con una app de Expo, porque prueban el APK ya instalado y no el código fuente.

---

## 4. CONFIGURACIÓN DE EMULADORES

### Qué versiones cubrir

- **La app** (Expo SDK 57) funciona desde **Android 7** (API 24) y se compila con la API 36.
- **El driver UiAutomator2** de Appium (versión 6 o superior) necesita **Android 8** (API 26) o superior.
- Por eso las pruebas se hacen entre **Android 11 y Android 17**: una versión antigua, una madura y la más nueva.

### Matriz de emuladores

| Emulador (AVD) | Dispositivo | Android (API) | Imagen del sistema | Escenario que cubre | Estado |
|---|---|---|---|---|---|
| `Medium_Phone_API_37.0` | Medium Phone | 17 (37) | Google Play, x86_64 | Versión más nueva; navegación por gestos | Creado y probado |
| `Pixel_7_API_34` | Pixel 7 | 14 (34) | Google APIs, x86_64 | **Emulador principal de Appium**: versión madura y estable | Creado y probado |
| `Pixel_4_API_30` | Pixel 4 (pantalla chica) | 11 (30) | Google APIs, x86_64 | Versión antigua, pantalla pequeña y navegación de 3 botones | Creado y probado |
| `Pixel_Tablet_API_35` *(opcional)* | Pixel Tablet | 15 (35) | Google APIs, x86_64 | Pantalla grande | No creado |

Los tres emuladores usan la cámara del sistema de Android (`com.android.camera2`) con una escena virtual, y el teclado Gboard.

**Otras plataformas:**

- **Web:** `npx expo start --web`, con las herramientas de dispositivo del navegador para simular tamaños de pantalla. La cámara y el GPS se comportan distinto en web.
- **iOS:** no se puede emular en Windows, porque el simulador de iOS necesita macOS y Xcode. Queda como limitación declarada. La alternativa sería un simulador en la nube (EAS Simulator, experimental).

### Preparación del equipo (Windows)

Al inicio de la evaluación ya estaban Android Studio (SDK en `%LOCALAPPDATA%\Android\Sdk`), Java 21 y Node 24. Faltaban `JAVA_HOME`, `ANDROID_HOME`, las *Command-line Tools* del SDK, Appium y las rutas largas de Windows. Se completaron los siguientes pasos:

1. **JDK.** Expo recomienda el 17 (`winget install Microsoft.OpenJDK.17`, que además define `JAVA_HOME`). En este equipo se usó el **JDK 21 ya instalado**, apuntando `JAVA_HOME` a él, y Gradle compiló sin problemas.

2. **Variables de entorno** (de usuario). Los cambios se aplican al abrir una terminal nueva:

   ```powershell
   [Environment]::SetEnvironmentVariable('ANDROID_HOME', "$env:LOCALAPPDATA\Android\Sdk", 'User')
   [Environment]::SetEnvironmentVariable('Path', [Environment]::GetEnvironmentVariable('Path', 'User') + ";$env:LOCALAPPDATA\Android\Sdk\platform-tools;$env:LOCALAPPDATA\Android\Sdk\emulator", 'User')
   ```

3. **SDK Manager** (Android Studio → *Settings* → *Languages & Frameworks* → *Android SDK*):
   - Pestaña *SDK Platforms*: **Android 16 (API 36)**, la API con la que compila la app.
   - Pestaña *SDK Tools*: **Android SDK Command-line Tools (latest)**. Con ellas se pueden crear emuladores desde la consola, lo que permite automatizar su creación.

4. **Crear los emuladores.** Se pueden crear desde *Device Manager* → *Create Virtual Device*, o desde la consola. En PowerShell, cada paquete va con comillas dobles **dentro** de comillas simples. Sin ellas, `cmd` (que es quien ejecuta los `.bat` del SDK) corta el nombre en cada `;`, y `sdkmanager` responde «Package google_apis not found»:

   ```powershell
   $p34 = '"system-images;android-34;google_apis;x86_64"'
   $p30 = '"system-images;android-30;google_apis;x86_64"'
   sdkmanager $p34 $p30
   avdmanager create avd -n Pixel_7_API_34 -k $p34 -d pixel_7
   avdmanager create avd -n Pixel_4_API_30 -k $p30 -d pixel_4
   emulator -list-avds
   ```

5. **Rutas largas en Windows.** Compilar el APK genera rutas de más de 260 caracteres dentro de `node_modules`, el mismo error que apareció en la clase. Se activan en una PowerShell **como administrador** y luego se reinicia el equipo:

   ```powershell
   New-ItemProperty -Path 'HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem' -Name LongPathsEnabled -Value 1 -PropertyType DWORD -Force
   ```

6. **Appium y su driver.** Quedaron como dependencias de desarrollo del proyecto (`appium` 4.1, `appium-uiautomator2-driver` 10.8 y `webdriverio` 10.1). Basta con `npm install`: `npx appium` detecta el driver dentro del proyecto, sin instalar nada global.

### Escenarios de uso simulados

| Escenario | Cómo se simula en el emulador | Qué se verifica | Estado |
|---|---|---|---|
| Ubicación | `mobile: setGeolocation` de Appium (Santiago), o *Extended controls* → *Location* | La tarea guarda el lugar, su nombre y el clima | Hecho (E2E-10, E2E-09) |
| Permiso de ubicación denegado | Datos borrados sin conceder permisos; Appium pulsa «No permitir» | Aviso «Sin ubicación: la tarea se guardará sin ella» | Hecho (E2E-11) |
| «Precisión de ubicación» de Google apagada | Estado de fábrica de los emuladores | La app pide activarla y, si no hay ubicación por red, usa el GPS | Hecho (hallazgo D1) |
| Cámara | Cámara trasera del AVD en escena virtual | Foto adjunta y miniatura en la lista | Hecho (E2E-09) |
| Error del servicio de cuentas | Correo inexistente: Firebase rechaza el inicio de sesión | Mensaje en español | Hecho (E2E-07) |
| Pantalla chica y navegación de 3 botones | `Pixel_4_API_30` | Los botones no quedan tapados | Hecho (hallazgo D3) |
| Permiso de cámara denegado | Pulsar «No permitir» | Aviso con botón «Abrir ajustes» | Pendiente |
| Sin conexión | `adb shell svc wifi disable` y `adb shell svc data disable` | La tarea se guarda en el teléfono y se sube al reconectar | Pendiente |
| Red lenta | *Extended controls* → *Cellular* → red EDGE | Tiempo máximo de 8 s y mensaje de error en español | Pendiente |
| Texto grande | Ajustes → Pantalla → Tamaño de fuente al máximo | Los textos no se cortan | Pendiente |
| Rotación | Botones de rotar del emulador | La app se mantiene vertical (`orientation: portrait`) | Pendiente |

---

## 5. DEPURACIÓN CON EMULADORES

### Herramientas

| Herramienta | Cómo se abre | Para qué se usa |
|---|---|---|
| **React Native DevTools** | Tecla `j` en la terminal de `npx expo start` | Consola, puntos de interrupción, inspección de componentes y *profiler* de React |
| **Menú de desarrollo** | Tecla `m` en la terminal, o `Ctrl + M` en el emulador | Recargar y activar el **monitor de rendimiento** (cuadros por segundo de JS y de la interfaz) |
| **Logcat** (Android Studio) | *View* → *Tool Windows* → *Logcat* | Errores nativos, cierres inesperados y permisos. Filtro por la etiqueta `ReactNativeJS` |
| **adb logcat** | `adb logcat *:E ReactNativeJS:V` | Lo mismo desde la consola; útil para automatizar la lectura de errores |
| **Profiler** (Android Studio) | *View* → *Tool Windows* → *Profiler* | Uso de CPU y memoria de la app |
| **dumpsys location** | `adb shell dumpsys location` | Qué proveedores de ubicación están activos y qué pide cada app (se usó en D1) |
| **Capturas, videos y log de Appium** | `e2e/artifacts/<emulador>/`, `npx appium` | Ver en qué pantalla quedó una prueba fallida y qué le respondió Android |
| **Pruebas unitarias** | `npx jest` | Fijar cada error encontrado con una prueba que falle antes de corregirlo |

### Método de trabajo

Cada error sigue el mismo ciclo, como se recomendó en clase:

1. Se **reproduce** en el emulador.
2. Se **localiza** con logs y puntos de interrupción.
3. Se escribe una **prueba unitaria que falle**.
4. Se **corrige**.
5. Se confirma que la prueba pasa y que el error ya no aparece en el emulador.

Así el error queda documentado y no vuelve.

### Errores encontrados con los emuladores

Correr la suite en tres versiones de Android sacó a la luz estos problemas. D1 era un **error real de la app** y se corrigió. D2 y D3 son comportamientos de la plataforma que la app ya maneja.

| # | Qué se vio | Cómo se investigó | Causa | Corrección | Estado |
|---|---|---|---|---|---|
| D1 | Con permiso concedido y la ubicación simulada en Santiago, el formulario quedaba en «Obteniendo ubicación…» y terminaba en «Sin ubicación» (E2E-10 fallaba en los tres emuladores) | Captura del formulario ([depuracion-ubicacion-sin-gps-android17.png](screenshots/eva3/depuracion-ubicacion-sin-gps-android17.png)). `adb emu geo fix` no cambiaba la última ubicación del GPS. `adb shell dumpsys location` mostró que solo había solicitudes `BALANCED` y ninguna al GPS | La app pedía la ubicación con **precisión equilibrada**, que usa Wi-Fi y antenas y **nunca enciende el GPS**. Sin ubicación por red (emuladores, o un teléfono con la «Precisión de ubicación» de Google apagada) no hay respuesta. Además, `getCurrentPositionAsync` no tiene tiempo máximo | `src/services/location.ts`: se intenta Balanced durante un máximo de 8 s y, si no responde, una vez con GPS (`Accuracy.High`, máximo 20 s, sin volver a mostrar el diálogo de ajustes). Se agregaron 3 pruebas unitarias a `location.test.ts` | **Corregido**: E2E-10 pasa en los 3 emuladores, y la tarea de E2E-09 muestra lugar y clima ([captura](screenshots/eva3/e2e-09-foto-lugar-clima-android11.png)) |
| D2 | Al abrir «Nueva tarea» aparecía un diálogo de Google Play Services, «Location Accuracy», que tapaba el formulario | Capturas de las pruebas fallidas | Los emuladores vienen con la «Precisión de ubicación» apagada y `expo-location` pide activarla por defecto | Ninguna en la app: es el comportamiento esperado de Android. La suite pulsa «Turn on» si el diálogo aparece | Documentado |
| D3 | En el Pixel 4 (Android 11, navegación de 3 botones), con foto adjunta, el botón «Guardar» quedaba bajo la barra de navegación y el toque caía en la barra | Captura de E2E-09 en `Pixel_4_API_30` | Pantalla chica: el botón queda al final del formulario. La app deja espacio para la barra, pero solo se ve al desplazar | Ninguna en la app: al desplazar, el botón queda libre. La suite desplaza el formulario antes de guardar | Documentado |

**Problemas de la propia suite**, resueltos durante la depuración:

| Problema | Causa | Solución en `e2e/app.mts` |
|---|---|---|
| El teclado del editor no se cerraba y tapaba «Guardar» | Android responde «no hay teclado» (`is_keyboard_shown`) cuando el foco está dentro de un WebView | Se busca la ventana del teclado con `enableMultiWindows` y se pulsa «Atrás» solo si está abierto |
| El editor tenía dos elementos `WebView` | El componente nativo y su contenido web reportan la misma clase | Se toca el primero |
| La cámara no confirmaba la foto | La app de cámara ignora el obturador hasta que la vista previa está lista | Se reintenta el obturador hasta que aparece «listo» |
| En Android 14 la app quedaba en el splash | Logcat mostró que el proceso arrancado 0,7 s después de `pm clear` no escribía ni una línea: un cuelgue del emulador | `resetApp` relanza la app una vez si no aparece en 30 s |
| WebdriverIO 10 rechazaba esperar un selector con varias coincidencias | Nueva regla de selectores estrictos | Se usa `$$()` y se espera que haya al menos una tarjeta |

### Pendientes de depuración

| Riesgo (de [informe-eva2.md, sección 8](informe-eva2.md#8-limitaciones-conocidas)) | Cómo se investigará | Estado |
|---|---|---|
| Si se pulsa «Importar tareas» mientras la lista guardada todavía carga, la carga puede reemplazar lo importado | Reproducirlo en el emulador con red lenta; puntos de interrupción en el reducer | Pendiente |
| Con el teclado abierto en el editor, «Guardar» queda tapado hasta cerrarlo o desplazar (criterio CA-G5) | Visto en las capturas de Android 17; falta verificar a mano si se puede desplazar con el teclado abierto | Pendiente |
| Rendimiento de la lista con muchas tareas con foto | Monitor de rendimiento y Profiler con más de 100 tareas | Pendiente |

---

## 6. PRUEBAS AUTOMATIZADAS

### Pirámide de pruebas

```
            ▲   E2E con Appium (pocas, lentas, en el emulador)
           ▲▲▲  Componentes (Testing Library)
        ▲▲▲▲▲▲▲ Unitarias con Jest (muchas, rápidas, deterministas)
```

### Pruebas unitarias (Jest): hechas

- **Resultado:** `npx jest` ejecuta **12 suites con 90 pruebas, y todas pasan**. Son 87 de la Evaluación 2 más 3 nuevas por el error D1.
- **Funciones puras:** el reducer recibe el `id` y la hora dentro de la acción en lugar de generarlos. Es lo mismo que el parámetro `now` visto en clase: el resultado no depende del momento en que corre la prueba.
- **Mocks:** cámara, GPS y `fetch` se simulan, así que las pruebas no necesitan teléfono ni red.

Cobertura con `npx jest --coverage`:

| Métrica | Cobertura |
|---|---|
| Sentencias | 94,97 % (227 de 239) |
| Ramas | 86,19 % (181 de 210) |
| Funciones | 92,64 % (63 de 68) |
| Líneas | 98,42 % (188 de 191) |

**Limitación:** Jest solo mide los archivos que cargan las pruebas. Las pantallas (`src/app/`), los contextos de sesión y de tareas, y la conexión con Firebase no entran en ese porcentaje. Esa parte es la que deben cubrir las pruebas E2E.

### Pruebas E2E con Appium y UiAutomator2: hechas

**Cómo funciona.** La prueba no ve el código: maneja la app instalada igual que una persona, tocando botones, escribiendo y leyendo la pantalla.

```mermaid
flowchart LR
    T["Pruebas E2E<br/>(node:test + WebdriverIO 10, TypeScript)"] -->|WebDriver| S["Servidor Appium 4.1<br/>(puerto 4723)"]
    S --> D["Driver UiAutomator2 10.8"]
    D -->|adb| E["Emulador Android<br/>(AVD)"]
    E --> A["APK release de ToDo-app<br/>(com.aorvaez.todoapp)"]
```

**Archivos:**

| Archivo | Contenido |
|---|---|
| `e2e/app.mts` | Sesión de Appium, reinicio de la app entre pruebas, selectores y acciones comunes: crear tarea, escribir en el editor, guardar, cerrar el teclado, aceptar el diálogo de Google |
| `e2e/tasks.e2e.mts` | E2E-01 a 06 |
| `e2e/account.e2e.mts` | E2E-07 y 08 |
| `e2e/peripherals.e2e.mts` | E2E-09 a 11 |

El runner es el que trae Node (`node:test`), que ejecuta TypeScript directamente. `npx jest` no toma estos archivos, así que las pruebas unitarias siguen siendo rápidas.

**Cómo correrlas:**

```powershell
npm run e2e:build          # genera el APK release y lo instala (la primera vez ~37 min, luego ~3 min)
npx appium                 # en otra terminal: servidor Appium
npm run e2e                # corre las 11 pruebas en Pixel_7_API_34
$env:AVD = 'Pixel_4_API_30'; npm run e2e   # en otro emulador
```

Configuración de la sesión (*capabilities*):

```json
{
  "platformName": "Android",
  "appium:automationName": "UiAutomator2",
  "appium:avd": "Pixel_7_API_34",
  "appium:app": "android/app/build/outputs/apk/release/app-release.apk",
  "appium:autoGrantPermissions": true
}
```

- `autoGrantPermissions` concede los permisos de cámara y ubicación al iniciar, para que el diálogo del sistema no bloquee la prueba.
- **Cada prueba parte de cero:** antes de cada una se borran los datos de la app (`mobile: clearApp`) y se vuelven a conceder los permisos (`mobile: changePermissions`). E2E-11 no los concede, para ver el diálogo real del sistema.
- Para la matriz de emuladores solo se cambia `appium:avd`, con la variable `AVD`.
- **Evidencia automática:** un video por archivo de pruebas y una captura al final de cada caso, en `e2e/artifacts/<emulador>/`.

**Selectores.** La app ya tiene `accessibilityLabel` en sus acciones principales. Appium los lee como *accessibility id* (`~Guardar`), así que no hace falta agregar identificadores nuevos.

| Elemento | Selector |
|---|---|
| Botón flotante | `~Agregar tarea` |
| Guardar | `~Guardar` |
| Adjuntar foto | `~Adjuntar foto` |
| Importar | `~Importar tareas` |
| Tarjeta de una tarea | `~Editar tarea: <título>` |
| Papelera | `~Eliminar tarea: <título>` |
| Pantalla de cuenta | `~Iniciar sesión`, `~Crear cuenta`, `~Seguir sin cuenta` |

**Casos y resultados** (versión final de la suite, 13 de diciembre de 2026):

| # | Caso | Resultado esperado | Android 11 (API 30) | Android 14 (API 34) | Android 17 (API 37) |
|---|---|---|---|---|---|
| E2E-01 | Abrir la app sin datos | Se ve el estado vacío de «Mis tareas» | ✔ | ✔ | ✔ |
| E2E-02 | Crear una tarea válida | Vuelve a la lista y la tarea aparece | ✔ | ✔ | ✔ |
| E2E-03 | Guardar con campos vacíos | «El título es obligatorio» y «La descripción es obligatoria»; no se guarda | ✔ | ✔ | ✔ |
| E2E-04 | Editar el título | El título nuevo reemplaza al anterior | ✔ | ✔ | ✔ |
| E2E-05 | Eliminar: cancelar y luego confirmar | Cancelar la conserva; eliminar la quita | ✔ | ✔ | ✔ |
| E2E-06 | Importar dos veces | Aparecen las tareas de JSONPlaceholder, sin duplicados | ✔ | ✔ | ✔ |
| E2E-07 | Iniciar sesión con datos incorrectos | «Correo o contraseña incorrectos.» | ✔ | ✔ | ✔ |
| E2E-08 | Seguir sin cuenta | Vuelve a la lista | ✔ | ✔ | ✔ |
| E2E-09 | Foto con la cámara virtual | Foto en el formulario y miniatura en la tarjeta | ✔ | ✔ | ✔ |
| E2E-10 | Ubicación simulada (Santiago) | «Se guardará tu ubicación actual.» | ✔ | ✔ | ✔ |
| E2E-11 | Negar el permiso de ubicación | «Sin ubicación: la tarea se guardará sin ella.» | ✔ | ✔ | ✔ |
| | **Total** | | **11/11** (3 min 30 s) | **11/11** (4 min 20 s) | **11/11** (4 min 53 s) |

**Cómo se llegó a la versión final.** La primera corrida en Android 17 dio 4 de 11. Las fallas se investigaron con las capturas, Logcat y `dumpsys` (sección 5): una era un error real de la app (D1) y el resto, problemas de sincronización de la suite. Después la suite pasó completa en las tres versiones.

**Riesgos que se resolvieron:**

- **Descripción en un WebView.** Se pudo escribir en el editor TenTap sin cambiar de contexto: Appium toca el WebView y escribe con `mobile: type`, que simula el teclado en pantalla.
- **Lentitud y memoria.** Cada corrida tarda unos 4 minutos y necesita el emulador y Appium abiertos al mismo tiempo; en un momento el equipo se quedó sin memoria. Se corre en local, un emulador a la vez, antes de entregar, y no en un servidor de integración continua, como se recomendó en clase.
- **Firebase.** El APK copia el `.env` al compilarse. Sin `.env`, el botón «Iniciar sesión» no existe y E2E-07 y E2E-08 fallan.

### Cómo las ejecutó la IA

Todo el ciclo lo hizo un agente de IA (Claude Code) desde la terminal, con `emulator`, `adb` y Appium:

1. Crear los emuladores (`sdkmanager`, `avdmanager`) y arrancarlos (`emulator -avd …`).
2. Esperar a que estén listos (`adb shell getprop sys.boot_completed`).
3. Compilar el APK (`npm run e2e:build` la primera vez, `gradlew assembleRelease` + `adb install -r` después), levantar Appium y correr la suite.
4. Al fallar una prueba, leer la captura, el log de Appium, Logcat y `dumpsys`, corregir y volver a correr.

---

## 7. SEGURIDAD Y PROTECCIÓN DE DATOS

### Lo que ya existe (Evaluación 2)

- **Cuentas:** Firebase Auth con correo y contraseña; la sesión se mantiene al cerrar la app.
- **Reglas de Firestore:** cada cuenta solo lee y escribe en `users/{su uid}`.
- **Secretos fuera del repositorio:** el `.env` está en `.gitignore`.
- **Validación de datos:** todo lo que llega de la nube, de las APIs y del almacenamiento local se revisa campo por campo antes de usarse, y tiene pruebas automáticas.
- **Límite de tiempo:** 8 segundos en las peticiones HTTP.
- **Fotos:** nunca salen del teléfono.

### Lo planificado (Evaluación 3)

| Medida | Qué se hará | Estado |
|---|---|---|
| Cifrado de datos locales | Hoy AsyncStorage guarda las tareas en texto plano. Se evaluará cifrarlas con una clave guardada en el almacén seguro del sistema (`expo-secure-store`) | Pendiente |
| Auditoría de dependencias | `npm audit` y revisión de las vulnerabilidades reportadas | Pendiente |
| Análisis del APK | Revisión estática del APK (permisos declarados, secretos expuestos) | Pendiente |
| Pruebas de seguridad automatizadas | Pruebas de las reglas de Firestore: una cuenta no puede leer las tareas de otra | Pendiente |

---

## 8. EVIDENCIAS

Cada corrida de `npm run e2e` deja capturas y videos en `e2e/artifacts/<emulador>/`. Esa carpeta no se sube a Git porque se regenera; las piezas elegidas están en `docs/screenshots/eva3/`:

| Evidencia | Archivo |
|---|---|
| Video de Appium manejando la app: cámara, ubicación simulada y permiso denegado (Android 11) | [e2e-perifericos-android11.mp4](screenshots/eva3/e2e-perifericos-android11.mp4) |
| Tarea creada por Appium con foto de la cámara virtual, lugar y clima (Android 11) | [e2e-09-foto-lugar-clima-android11.png](screenshots/eva3/e2e-09-foto-lugar-clima-android11.png) |
| Ubicación simulada reconocida (Android 14) | [e2e-10-ubicacion-simulada-android14.png](screenshots/eva3/e2e-10-ubicacion-simulada-android14.png) |
| Permiso de ubicación denegado en el diálogo del sistema (Android 11) | [e2e-11-permiso-denegado-android11.png](screenshots/eva3/e2e-11-permiso-denegado-android11.png) |
| Inicio de sesión incorrecto con mensaje en español (Android 17) | [e2e-07-login-incorrecto-android17.png](screenshots/eva3/e2e-07-login-incorrecto-android17.png) |
| Tareas importadas desde JSONPlaceholder (Android 14) | [e2e-06-importar-android14.png](screenshots/eva3/e2e-06-importar-android14.png) |
| Depuración de D1: formulario esperando una ubicación que nunca llega (Android 17, antes de la corrección) | [depuracion-ubicacion-sin-gps-android17.png](screenshots/eva3/depuracion-ubicacion-sin-gps-android17.png) |
| Captura de *Device Manager* con los tres emuladores | Pendiente (se toma a mano en Android Studio) |

---

## 9. CONCLUSIÓN

Pendiente: se escribirá al cerrar la evaluación, con los resultados reales de los emuladores, la depuración y las pruebas.

---

## 10. REFERENCIAS

- Clase del 23 de noviembre de 2026 (transcripción T3): pirámide de pruebas, funciones puras, *mocks* y Appium con UiAutomator2.
- Appium: [documentación](https://appium.io/docs/en/latest/), [driver UiAutomator2](https://github.com/appium/appium-uiautomator2-driver) y [Appium Inspector](https://github.com/appium/appium-inspector).
- [WebdriverIO](https://webdriver.io/).
- Expo:
  - [Emulador de Android Studio](https://docs.expo.dev/workflow/android-studio-emulator/)
  - [Pruebas E2E](https://docs.expo.dev/guides/using-e2e/)
  - [Herramientas de depuración](https://docs.expo.dev/debugging/tools/)
  - [Versiones de Android soportadas](https://docs.expo.dev/versions/latest/)
- Android Studio:
  - [Crear y administrar dispositivos virtuales](https://developer.android.com/studio/run/managing-avds)
  - [avdmanager](https://developer.android.com/tools/avdmanager)
  - [Logcat](https://developer.android.com/studio/debug/logcat)
  - [Profiler](https://developer.android.com/studio/profile)
- Jest: [opción `--coverage`](https://jestjs.io/docs/cli#--coverageboolean).
