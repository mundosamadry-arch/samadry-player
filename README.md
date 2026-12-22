# 🎵 SamadryPlayer - Reproductor para Animadores Infantiles

¡Bienvenido al **SamadryPlayer**! Esta es una aplicación web ligera, responsiva y diseñada específicamente para que los animadores de eventos infantiles musicales controlen todo su show en vivo desde una tablet, ordenador o portátil.

Esta versión incluye integración avanzada con **Spotify Premium** y un **Asistente de Voz con comandos directos** que permite controlar efectos y reproducir canciones a manos libres sobre el escenario.

---

## 🚀 Cómo Iniciar la App (Obligatorio para Spotify)

Debido a que Spotify requiere políticas de seguridad estrictas de redirección OAuth, **no se puede abrir la app directamente haciendo doble clic en el archivo HTML (`file://`)**. Debe servirse desde un servidor local seguro:

### Opción Rápida con Node.js / NPM (Recomendado):
1. Asegúrate de tener Node.js instalado en tu ordenador.
2. Abre tu terminal de sistema en esta carpeta.
3. Ejecuta el comando:
   ```bash
   npm start
   ```
4. Abre tu navegador e ingresa a: **`http://127.0.0.1:8080`**

### Opción Alternativa (Sin Node.js instalado):
Puedes utilizar cualquier servidor web estático (como la extensión *Live Server* de Visual Studio Code) configurando el puerto en `8080`.

---

## 🟢 Configuración de Spotify Premium (Paso a Paso en 2 Minutos)

Para poder reproducir música directamente desde tu cuenta Premium de Spotify dentro de la app:

1. Ve a **[Spotify Developer Dashboard](https://developer.spotify.com/dashboard)** e inicia sesión con tu cuenta de Spotify.
2. Haz clic en **Create app** (Crear aplicación).
3. Rellena los campos:
   * **App name**: `Samadry Player`
   * **App description**: `Control de animaciones musicales infantiles`
   * **Redirect URIs**: Añade exactamente estas URLs (haz clic en Add despues de cada una):
     * **`https://mundosamadry-arch.github.io/`**
     * **`http://127.0.0.1:8080/`** (solo si tambien vas a probar en local)
4. Acepta los términos de uso y haz clic en **Save** (Guardar).
5. Entra en los detalles de tu nueva app creada y ve a **Settings** (Ajustes) para copiar el **Client ID** (es una clave larga de letras y números).
6. Abre la aplicación SamadryPlayer (`https://mundosamadry-arch.github.io/` o `http://127.0.0.1:8080`), haz clic en el engranaje **Ajustes (⚙️)** en el encabezado, pega tu Client ID y haz clic en **Guardar**.
7. Por último, haz clic en **Conectar Cuenta**. Se abrirá una ventana de Spotify para autorizar tu cuenta y te devolverá a la app ya conectada. ¡Listo!

---

## 📁 Mis canciones y uso sin conexión

* En la pestaña **Mis canciones**, pulsa **Añadir canciones** y elige archivos MP3, WAV o M4A. Se guardan solo en ese dispositivo.
* Antes del evento, pulsa **⬇️** para descargar la música. Las canciones listas muestran **✓ Sin conexión**.

---

## 🎉 Fiestas y modo Escenario

- **＋ Nueva** (panel Fiesta): prepara el cumple con sus canciones en orden, los niños y el guion con tiempos. **✏️ → Enviar a un animador** crea un enlace; lleva los nombres de los niños, así que envíalo solo a quien deba verlo.
- **✅ ¿Listo para el show?** revisa la música, las descargas y la batería. Púlsalo antes de salir, con internet.
- **🎬 Escenario:** 🧊 Estatuas corta la música al instante, 🎲 Parada sorpresa la corta sola entre 8 y 25 segundos y 🔒 evita toques sin querer.

## 🎤 Asistente de Voz con comandos directos

Por defecto escucha **una orden cada vez que pulsas 🎙️**. Para fiestas tranquilas puedes elegir «Todo el rato» en la ventana de comandos de voz.

Para activar el asistente de voz, haz clic en el icono del **Micrófono (🎙️)** en el encabezado y concede los permisos de micrófono al navegador. Cuando esté activo, el botón parpadeará en color rojo neón.

El botón **Comandos (📋)** abre el listado completo dentro de la app. Desde esa pantalla cada animador puede añadir frases alternativas para una función y eliminarlas después. Estas frases se guardan solo en el dispositivo donde se crean.

### 🎮 El Comando del Juego ("Preparados, Listos")
Todos los comandos son directos. No hay que decir "Samadry" antes. Las órdenes de una palabra ("siguiente", "aplausos") deben decirse solas o en una frase muy corta, para que no salten mientras hablas al público.
* **Di en voz alta**: *"¡Preparados, listos!"* o *"¡Preparados, listos, ya!"*

También se puede iniciar directamente cualquier lista diciendo *"empieza piratas"*, *"empieza exploradores"*, *"empieza Bluey"*, *"empieza Kpop"* o *"empieza Spiderman"*.
* **Efecto**: La primera canción de la lista **Juegos** empieza directamente, sin cuenta atrás.

### 🗣️ Comandos directos
Di en voz alta la acción mientras el micrófono de la app esté activo:

#### 1. Reproducción Musical (Spotify / Local)
* *"Pon la canción de Chayanne Madre Tierra"* -> Buscará el tema en Spotify y lo reproducirá a través de la app. Si no estás conectado a Spotify, buscará coincidencias en las listas disponibles.
* *"Pon la canción de Mundo Samadry"*
* *"Pausa"* o *"Para la música"* -> Detiene la canción activa.
* *"Reproduce"* o *"Continúa"* -> Reanuda la música.
* *"Siguiente"* o *"Salta"* -> Pasa a la siguiente canción de la lista.
* *"Anterior"* -> Vuelve a la canción previa.

#### 2. Lanzamiento de Efectos de Sonido
Ideal cuando tienes las manos ocupadas con globos, maquillaje o micrófonos:
* *"Aplausos"* -> Dispara el efecto 1 (Aplausos 👏)
* *"Redoble"* -> Dispara el efecto 2 (Redoble de tambores 🥁)
* *"Magia"* -> Dispara el efecto 3 (Efecto mágico 🪄)
* *"Bocina"* -> Dispara el efecto 4 (Bocina cómica 🎺)
* *"Risas"* -> Dispara el efecto 5 (Risas de niños 😆)
* *"Suspenso"* -> Dispara el efecto 6 (Tensión musical 🕵️)
* *"Ding"* -> Dispara el efecto 7 (Ding de éxito 🔔)
* *"Fallo"* -> Dispara el efecto 8 (Error / Explosión 💥)
* *"Silbato"* -> Dispara el efecto 9 (Silbato de árbitro 🗣️)

---

## ⌨️ Atajos de Teclado (Alternativos)
Si estás controlando la mesa de mezclas desde un portátil, puedes usar las teclas numéricas:

| Tecla | Acción | Efecto / Función |
|:---:|---|---|
| **Espacio** | Play / Pause | Controlar la lista de música de fondo. |
| **1** a **9** | Disparar Pads | Disparar del Pad 1 al Pad 9 respectivamente. |
