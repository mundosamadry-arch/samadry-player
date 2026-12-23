# Samadry Player - Estado del proyecto y traspaso

Ultima actualizacion: 2026-12-23

## Estado actual resumido

- Web publicada: `https://mundosamadry-arch.github.io/` (repo `mundosamadry-arch.github.io`). El repo `samadry-player` tambien publica solo, desde `main`, en `https://mundosamadry-arch.github.io/samadry-player/`. **Un push a `main` de cualquiera de los dos es una publicacion: pedir OK a Samuel.** La documentacion suelta se guarda en la rama `notas-traspaso`, que no publica.
- Al publicar en el repo raiz hay que copiar: `index.html`, `index.css`, `look.css`, `app.js`, `show.js`, la carpeta `sfx/`, `sw.js`, `catalogo.html`, `manifest.json`, `playlists.json`, `icon.svg` e `icon-*.png`.
- La musica esta en `https://animacionesinfantilesmusicales.com/player/samadry-audio/`. Solo la lista Juegos (4 canciones) y las especiales (Tarta y Mundo Samadry) tienen musica; las otras cinco listas estan vacias.
- Spotify es opcional, requiere Premium y sigue sin probarse con una cuenta real.

- Si tras publicar en el repo raiz la web no cambia, mirar `gh run list -R mundosamadry-arch/mundosamadry-arch.github.io`. El 2026-12-23 un despliegue fallo por un error de GitHub y basto con `gh run rerun <id>`.

## Pendiente (2026-12-23)

1. Probar en iPhone, Android y microfono reales (volumen, sin conexion, voz, bloqueo de pantalla).
2. Canciones de Piratas, Exploradores, Bluey, Kpop y Spiderman: Samuel pidio 12 por tematica. Desde el 2026-12-23 las lleva la sesion "Canciones Suno para Samadry Player". Este repo es publico: no meter aqui MP3 ni letras. Cuando esten, Samuel sube los MP3 al hosting y se actualiza el `playlists.json` de alli (`catalogo.html`, "Gestionar canciones"); las pestanas aparecen solas.
3. Escuchar los 58 efectos en un movil y un altavoz reales (publicados el 2026-12-23 en las dos direcciones, con OK de Samuel) y cambiar los que no gusten. Apagar el conector de ElevenLabs.
4. Ofrecido a Samuel y sin respuesta: un archivo que lleve la copia antigua (`https://animacionesinfantilesmusicales.com/player/`, "Animacion Show Player") a la app nueva, que subiria el a Hostinger; y una guia de una pagina para los animadores.

### Efectos de ElevenLabs (integrados el 2026-12-23)

- Los 58 sonidos de la app tienen su MP3 en `sfx/` y su linea en `sfx/manifest.json`. Originales: carpeta local `efectos-samadry/` y ZIP (fuera de git). En ElevenLabs: flows `YQ0o6qo0MmtAJ1IrS4Np` (20) y `c3pdOCyGmSdVTZoNHwvU` (38).
- `playHostedSFXUrl` (`app.js`) los reproduce por Web Audio: se cargan en memoria al abrir, se igualan de volumen (`SFX_TARGET_DB`, los originales vienen bajos) y pasan por un limitador. Si uno falla o tarda mas de 1,5 s, suena el sintetizado.
- Para cambiar un sonido, usar un **nombre de archivo nuevo** y apuntarlo en el manifest: los moviles guardan copia y con el mismo nombre seguirian oyendo el antiguo.
- Probado en Chrome de escritorio con red y sin red. Sin escuchar en un altavoz real ni en un movil.

## Cuatro mejoras para el directo (`samadry-v10`, publicado el 2026-12-23 en las dos direcciones, con OK de Samuel)

- **Escenario sin deslizar:** `.stage-live` llena la pantalla (mandos, 9 efectos y 5 botones: Estatuas, Sorpresa, Tarta, Samadry, Voz) y los efectos se estiran con el hueco que quede. En horizontal, mandos a la izquierda y efectos a la derecha. Lo demas esta debajo, en `#stage-extra` (boton «Más»). Los mensajes de voz salen un momento en el sitio de «Después: …».
- **Pantalla encendida:** `requestWakeLock` / `releaseWakeLock` (`app.js`) la mantienen mientras suena musica **o** Escenario esta abierto. Antes cada cancion pedia un permiso nuevo sin soltar el anterior. Si el movil no deja, sale un aviso (una vez) y tambien lo dice «¿Listo para el show?».
- **Aviso «Hay versión nueva»:** al publicar hay que subir **el mismo numero** en `VERSION` (`sw.js`) y `APP_VERSION` (`app.js`). La app busca cambios al volver a ella, nunca con musica o en Escenario, y el aviso se esconde mientras suena. Funciona desde v10: quien tenga la v9 abierta no lo vera hasta la siguiente. Los archivos de la app se comprueban siempre con el servidor (`no-cache`), porque GitHub deja 10 minutos de copia y se podian mezclar versiones.
- **Movil compacto y listas vacias escondidas:** `refreshListTabs` ensena Piratas, Exploradores, Bluey, Kpop y Spiderman solo si tienen canciones. Como al elegir la lista se cambiaban los efectos, ahora hay un selector de **tematica** aparte (`#theme-select` en Efectos y `#stage-themes` en Escenario). `pickedTheme` es la elegida a mano: vale para Juegos y Mis canciones; una lista o fiesta con tematica propia manda sobre ella. El buscador esta detras de la lupa en el movil.
- Probado en Chrome de escritorio, en ocho tamanos de pantalla, con el iPhone, la voz y el bloqueo de pantalla **simulados**. Sin probar en moviles reales. En iPhone, el bloqueo de pantalla en la app instalada depende de la version de iOS.
- Para probar en local, usar un servidor que aguante muchas conexiones: `python3 -m http.server` corta algunas al cargar los 58 efectos y aparecen errores falsos (`rebuildPartyPlaylist is not defined` = no llego a cargar `show.js`).

## Rediseño visual (publicado el 2026-12-23 en las dos direcciones, con OK de Samuel)

- `look.css` (nuevo) se carga despues de `index.css` y manda. Al principio estan los colores de cada tematica (`body[data-theme]`); los iconos son mascaras SVG al final (`data-icon`).
- `show.js`: `applyLook` cambia el color segun la lista o la tematica de la fiesta; `burstFromPad` lanza emojis al pulsar un efecto (no si el movil pide menos movimiento).
- `setIcon` (`app.js`) cambia los iconos de reproducir/pausa: no escribir emojis en esos botones.
- Movil: primero la musica, luego efectos y fiesta, con menu fijo abajo. Volumen y fundido estan ahora dentro del reproductor. En Escenario no se muestran las listas sin canciones.
- `sw.js` pasa a `samadry-v9`. Al publicar en la web principal copiar tambien `look.css`, `catalogo.html` y `manifest.json`; no copiar `HANDOFF.md`.

## Version "fiestas" del 2026-12-22 (publicada ese dia en las dos direcciones, con OK de Samuel)

Codigo nuevo en `show.js` (se carga despues de `app.js` y usa sus variables). Sustituye al temporizador antiguo.

- **Fiestas:** nombre, fecha, tematica, ninos, canciones en orden, guion y notas propias. Se guardan en `localStorage` (`samadry_parties`, `samadry_active_party`) y salen en la lista `PLAYLISTS.fiesta`. Se envian con un enlace `#fiesta=...`: **el enlace contiene los nombres de los ninos**; las canciones propias del dispositivo no viajan.
- **Guion con tiempos:** guarda la hora de inicio (`samadry_show_clock`), asi que sigue bien tras recargar. Avisa al acabar cada momento.
- **"Listo para el show":** canciones, descargas, volumen, bateria y prueba de altavoz.
- **Escenario:** siguiente cancion y tiempo restante, estatuas (corte sin fundido), parada sorpresa (8-25 s) y bloqueo de pantalla (mantener pulsado 1,2 s).
- **Voz:** dos modos (`samadry_voice_mode`): "button" (una orden por pulsacion, por defecto) y "always". Se elige en la ventana de comandos de voz.
- **iPhone/iPad:** no dejan cambiar `audio.volume`. Sin CORS en el hosting, "bajar musica" pausa y sigue, y no hay fundido. Con CORS (activo desde el 2026-12-22), la app lo detecta sola y pasa la musica por Web Audio, con volumen y fundidos. Las canciones se piden con `?cors=1` porque la CDN de Hostinger guarda copias antiguas sin el permiso (`corsAudioUrl` en `app.js`, `downloadAudio` en `sw.js`).
- **Corte al saltar en una cancion (arreglado y publicado el 2026-12-23, `samadry-v8`):** al activar CORS, si la cancion se guardaba mientras sonaba, Chrome recibia parte de la red y parte de la copia y paraba con `PIPELINE_ERROR_READ`. `sw.js` mantiene el origen con el que empezo (`startedFromNetwork`) y `app.js` retoma la cancion si aun asi hay un error.
- El `sfx/sfx-manifest.json` del hosting apunta a un `explosion.mp3` que no existe (404); la app ahora ignora los que no se abren.
- **Efectos grabados:** `sfx/manifest.json` = `{"id_del_sonido": "archivo.mp3"}`. Ver "Efectos de ElevenLabs".

Probado en Chrome de escritorio a tamano movil, con el iPhone y la voz **simulados**. Sin probar: iPhone, Android y microfono reales.

## Revision del 2026-12-22 (publicada ese dia en las dos direcciones, con OK de Samuel)

Fallos encontrados y arreglados:

1. **Listas del hosting bloqueadas.** El hosting no envia permisos CORS, asi que la web nunca podia leer `playlists.json` y siempre usaba las listas del codigo. Ahora prueba, por orden: hosting, ultima copia buena del dispositivo, `playlists.json` publicado con la app, listas del codigo.
2. **"Descargar para offline" no guardaba nada** por el mismo motivo. `sw.js` guarda ahora copias opacas, atiende peticiones parciales (206) y no borra la musica al actualizar la app. Las canciones guardadas muestran "Sin conexion".
3. **Mirar otra lista mientras sonaba musica cambiaba la lista que sonaba**, y podia dejar el show en silencio. `currentPlaylistKey` (suena) y `viewPlaylistKey` (se mira) estan separadas.
4. **La cancion de la tarta se repetia sin fin.** Ahora suena una vez y deja preparada la siguiente de la lista anterior.
5. **No habia donde cargar canciones propias**: el codigo existia, pero no la pantalla. Nueva pestana "Mis canciones", guardada en IndexedDB.
6. **Los avisos emergentes salian vacios** (`showToast` no ponia el texto).
7. **Voz:** "deprisa" lanzaba risas y "el siguiente juego..." cambiaba de cancion. Ahora exige palabras completas, y las ordenes de una sola palabra solo valen en frases de hasta 4 palabras.
8. **Catalogo:** empezaba vacio y al descargar borraba las canciones existentes; la comprobacion de enlaces fallaba siempre.
9. Otros: Spotify ya no suena a la vez que una cancion propia y su SDK solo se carga si se usa; los errores no abren ventanas que bloqueen; controles en pantalla bloqueada; icono PNG para iPhone. Se quito el selector "Duracion", que no hacia nada.

Probado en Chrome de escritorio con red y sin red, y con pantalla de tamano movil. **Sin probar:** iPhone/iPad, Android real, microfono real y Spotify.

Notas:

- CORS del hosting: **hecho** por Samuel el 2026-12-22 (`.htaccess` en `samadry-audio`). Las canciones nuevas aparecen solas al actualizar `playlists.json` en el hosting.
- `scripts/backup-audio.py` (copia de la musica en Drive, 8/11) no es de esta revision y sigue sin anadir a git.

Este documento resume que se ha hecho, donde esta cada cosa y que problemas quedan abiertos para que otro programador pueda continuar el proyecto.

## Objetivo del proyecto

Samadry Player es una app web estatica para animadores infantiles. Incluye:

- Reproductor de musica por playlists.
- Carga de canciones locales desde el navegador.
- Banco de sonidos.
- Fiestas preparadas con guion y tiempos (`show.js`).
- Notas locales.
- Integracion prevista con Spotify Premium.
- Asistente de voz.
- Gestor de comandos de voz personalizables por dispositivo.

La app principal esta hecha con HTML, CSS y JavaScript sin framework.

## Archivos principales

- `index.html`: estructura de la aplicacion.
- `index.css`: estilos visuales.
- `app.js`: logica completa de reproductor, soundboard, Spotify y voz.
- `show.js`: fiestas, guion, revision previa, juegos y bloqueo del modo Escenario.
- `README.md`: instrucciones de uso.
- `package.json`: script para levantar servidor local.
- `.gitignore`: excluye `node_modules`, `.env` y zips.
- `.nojekyll`: indica a GitHub Pages que sirva archivos estaticos sin Jekyll.
- `.github/workflows/pages.yml`: workflow de GitHub Pages creado para intentar despliegue por Actions.

## Repositorios creados

### Repositorio principal del proyecto

URL:

```text
https://github.com/mundosamadry-arch/samadry-player
```

Remoto local:

```text
origin https://github.com/mundosamadry-arch/samadry-player.git
```

Ramas relevantes:

- `main`: codigo principal.
- `gh-pages`: rama creada para intentar publicar una version estatica limpia.

Commits principales:

- `ab94520` - Initial Samadry player app
- `abdba81` - Add GitHub Pages deployment
- `e05ce17` - Disable Jekyll for Pages
- `8f63dec` - Publish static site only
- `5e69fa2` - Trigger Pages deployment

### Repositorio de GitHub Pages raiz

Tambien se creo el repositorio especial de usuario:

```text
https://github.com/mundosamadry-arch/mundosamadry-arch.github.io
```

Este repo contiene una copia estatica minima de la app:

- `index.html`
- `index.css`
- `app.js`
- `.nojekyll`
- `.github/workflows/static.yml`

URL esperada si llega a publicar:

```text
https://mundosamadry-arch.github.io/
```

## Cambios importantes realizados

### 1. Git y GitHub

- Se inicializo Git en `/Users/samuelgutierrezmartinez/reproductor-animadores`.
- Se configuro usuario local de Git:
  - Nombre: `Mundo Samadry`
  - Email: `mundosamadry-arch@users.noreply.github.com`
- Se reconecto GitHub CLI como `mundosamadry-arch`.
- Se subio el proyecto a GitHub.
- Se intento publicar con GitHub Pages de varias formas.

### 2. Reproductor local

Problema inicial:

Las canciones locales cargadas por el usuario no sonaban y aparecia un error generico:

```text
Error al cargar la pista. Si estas offline, por favor arrastra tus propios archivos de musica a la seccion 'Mis MP3'.
```

Cambios aplicados:

- Se separo el modo de reproduccion local del modo Spotify mediante `activePlaybackSource`.
- Si el usuario selecciona una pista local, los controles ya no intentan usar Spotify.
- Se limpia la URL temporal anterior (`URL.revokeObjectURL`) al cambiar de pista.
- Se quito `crossorigin` fijo del elemento `<audio>` para archivos locales.
- Se cambio el flujo para que el audio nativo intente reproducir primero y despues se conecte el visualizador.
- Se añadieron mensajes de error mas concretos para formato no soportado, decodificacion, archivo no legible o bloqueo del navegador.
- Se filtran archivos locales segun MIME o extension (`mp3`, `wav`, `ogg`, `m4a`, `aac`, `flac`).

Estado actual:

No se ha validado con los archivos reales del usuario. Si sigue fallando, hay que probar con:

- Un MP3 conocido y simple.
- Chrome o Edge.
- Consola de navegador abierta.
- Revisar el mensaje exacto que aparece ahora, porque ya no deberia ser el generico.

### 3. Spotify

Problema:

Spotify no conectaba.

Causas encontradas:

- La app usaba el flujo antiguo `response_type=token`.
- Spotify recomienda/usara flujo OAuth con PKCE para apps web sin secreto.
- El README recomendaba `localhost`, pero Spotify no acepta `localhost` como Redirect URI en este contexto; se debe usar `127.0.0.1` o `[::1]`.

Cambios aplicados:

- Se migro el login de Spotify a PKCE:
  - `code_verifier`
  - `code_challenge`
  - intercambio de `code` por token.
- Se añadio refresh de token si hay `refresh_token`.
- Se cambio el redirect URI a:

```text
http://127.0.0.1:8080/
```

- Se actualizo `package.json`:

```json
"start": "npx http-server -a 127.0.0.1 -p 8080"
```

- Se actualizo `README.md` con `http://127.0.0.1:8080`.

Pendiente:

- En Spotify Developer Dashboard hay que configurar exactamente:

```text
http://127.0.0.1:8080/
```

- Probar con una cuenta Spotify Premium real.
- Confirmar que el SDK Web Playback carga correctamente.

## Historial de julio de 2026 (problemas A y B ya resueltos o sustituidos por lo de arriba)

### Problema A: GitHub Pages (resuelto)

El sitio raiz ya publica correctamente. La informacion historica siguiente se conserva para explicar los intentos anteriores.

URLs probadas:

```text
https://mundosamadry-arch.github.io/samadry-player/
https://mundosamadry-arch.github.io/
```

Ambas han dado 404 durante las pruebas.

Se intento:

1. Activar Pages en `samadry-player` desde `main`.
2. Cambiar a `gh-pages`.
3. Añadir `.nojekyll`.
4. Limpiar `gh-pages` para que solo tenga archivos estaticos.
5. Crear workflow de GitHub Actions para Pages.
6. Crear repositorio especial `mundosamadry-arch.github.io`.
7. Publicar archivos estaticos ahi.
8. Crear workflow `static.yml`.
9. Cambiar permisos de Actions a lectura/escritura con aprobacion expresa del usuario.
10. Intentar lanzar workflow manualmente y por push.

Estado observado:

- GitHub Pages aparece como `building` por API, pero no termina.
- Builds legacy acaban como `Page build failed` o quedan en `building`.
- GitHub Actions detecta el workflow, pero no genera ejecuciones.
- Al pulsar `Run workflow` en GitHub, aparece:

```text
Failed to queue workflow run. Please try again.
```

Esto parece bloqueo/configuracion interna de GitHub, no problema directo del codigo de la app.

Siguiente paso recomendado:

- Si se quiere seguir con GitHub Pages: revisar con calma settings de Actions/Pages de la cuenta `mundosamadry-arch`, o probar desde otra cuenta GitHub.
- Si se quiere tener enlace publico rapido: desplegar en Netlify o Vercel. La app es estatica y deberia funcionar subiendo `index.html`, `index.css` y `app.js`.

### Problema B: reproduccion local no validada con archivos reales

Aunque se aplicaron mejoras, el usuario reporto que seguia fallando. Hay que probar con sus archivos reales o pedir:

- Extension y codec real del archivo.
- Navegador usado.
- Mensaje exacto actual tras los ultimos cambios.
- Logs de consola.

Puede ser que los archivos sean:

- M4A/MP4 con codec no soportado por el navegador.
- Archivos de Apple Music protegidos.
- Archivos en iCloud/Drive no disponibles localmente.
- Archivos con MIME vacio o raro.

### Problema C: Spotify pendiente de prueba real

La migracion a PKCE esta implementada, pero falta comprobar:

- Redirect URI en Spotify Dashboard.
- Cuenta Premium.
- Permisos concedidos.
- Token devuelto.
- Que el SDK `https://sdk.scdn.co/spotify-player.js` carga en el navegador.

## Comandos utiles

Levantar localmente:

```bash
npm start
```

Abrir:

```text
http://127.0.0.1:8080
```

Ver estado Git:

```bash
git status
```

Subir cambios al repo principal:

```bash
git add .
git commit -m "Descripcion del cambio"
git push origin main
```

Comprobar GitHub CLI:

```bash
gh auth status
```

## Recomendacion para continuar

Prioridad sugerida:

1. Probar localmente la app con archivos MP3 reales y Chrome.
2. Resolver reproduccion local antes que Spotify.
3. Publicar en Netlify/Vercel para tener enlace publico rapido.
4. Volver a GitHub Pages solo si se quiere investigar el bloqueo de Actions/Pages.
5. Probar Spotify con `http://127.0.0.1:8080/` configurado en Spotify Developer Dashboard.

## Nota importante sobre privacidad

No se subieron canciones locales al repositorio. La app carga canciones desde el navegador del usuario, en memoria local. El zip `samadry-player-deploy.zip` quedo excluido por `.gitignore`.
