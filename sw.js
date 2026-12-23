/* ==========================================================================
   SAMADRY PLAYER - SERVICE WORKER
   Caché offline para que la música y la app funcionen sin conexión.
   ========================================================================== */

// Sube este número en CADA publicación, y el mismo en APP_VERSION (app.js): es lo que
// hace salir el aviso «Hay versión nueva» en las apps que ya estaban abiertas.
const VERSION = 10;
const CACHE_VERSION = `samadry-v${VERSION}`;
const SHELL_CACHE = `${CACHE_VERSION}-shell`;
// Sin versión a propósito: actualizar la app no debe borrar la música descargada.
const AUDIO_CACHE = "samadry-audio";
const NETWORK_TIMEOUT_MS = 4000;

// Archivos base de la app (app shell)
const SHELL_ASSETS = [
    "./",
    "./index.html",
    "./app.js",
    "./show.js",
    "./sfx/manifest.json",
    "./index.css",
    "./look.css",
    "./catalogo.html",
    "./manifest.json",
    "./playlists.json",
    "./icon.svg",
    "./icon-180.png",
    "./icon-512.png"
];

// --- INSTALL: pre-cachear el app shell ---
self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(SHELL_CACHE)
            // Uno a uno: si falta un archivo, los demás se guardan igual
            // "reload": GitHub deja 10 minutos de copia en el navegador y se mezclarían versiones
            .then((cache) => Promise.allSettled(SHELL_ASSETS.map((asset) => cache.add(new Request(asset, { cache: "reload" })))))
            .then(() => self.skipWaiting())
    );
});

// --- ACTIVATE: borrar cachés de versiones antiguas ---
self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(
                keys.filter((k) => k.startsWith("samadry-") && k !== SHELL_CACHE && k !== AUDIO_CACHE)
                    .map((k) => caches.delete(k))
            ))
            .then(() => self.clients.claim())
    );
});

function isAudioRequest(pathname) {
    return /\.(mp3|wav|ogg|oga|m4a|aac|flac)$/i.test(pathname);
}

function withTimeout(promise, ms = NETWORK_TIMEOUT_MS) {
    return Promise.race([
        promise,
        new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms))
    ]);
}

// Descarga una canción completa. Si el hosting no envía permisos CORS, la guarda
// como respuesta "opaca": se puede reproducir, pero no inspeccionar.
const downloads = new Map();
function downloadAudio(url) {
    if (!downloads.has(url)) {
        downloads.set(url, (async () => {
            const cache = await caches.open(AUDIO_CACHE);
            const existing = await cache.match(url);
            if (existing && existing.type !== "opaque") return;
            let res;
            try {
                res = await fetch(`${url}?cors=1`); // ver corsAudioUrl en app.js
            } catch (err) {
                if (existing) return;
                res = await fetch(url, { mode: "no-cors" });
            }
            if (res.type !== "opaque" && res.status !== 200) throw new Error(`HTTP ${res.status}`);
            await cache.put(url, res);
        })().finally(() => downloads.delete(url)));
    }
    return downloads.get(url);
}

// Los reproductores piden trozos (Range); Safari exige una respuesta 206
async function partialResponse(req, res) {
    const match = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get("range") || "");
    if (!match) return res;
    const blob = await res.blob();
    const start = Number(match[1]);
    const end = match[2] ? Math.min(Number(match[2]), blob.size - 1) : blob.size - 1;
    if (start > end) {
        return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${blob.size}` } });
    }
    return new Response(blob.slice(start, end + 1), {
        status: 206,
        headers: {
            "Content-Type": res.headers.get("Content-Type") || "audio/mpeg",
            "Content-Length": String(end - start + 1),
            "Content-Range": `bytes ${start}-${end}/${blob.size}`,
            "Accept-Ranges": "bytes"
        }
    });
}

// Chrome corta la canción si una parte llega de la red y otra de la copia guardada.
// Las que empiezan por la red (se guardan mientras suenan) siguen por la red.
const startedFromNetwork = new Set();

async function audioResponse(event) {
    const req = event.request;
    const playback = `${event.clientId} ${req.url}`;
    const range = req.headers.get("range");
    const cache = await caches.open(AUDIO_CACHE);
    const hit = await cache.match(req.url.replace(/\?cors=1$/, ""));
    if (!hit) {
        if (range) startedFromNetwork.add(playback);
        return fetch(req);
    }
    if (range && startedFromNetwork.has(playback)) {
        if (!/^bytes=0-/.test(range)) return fetch(req).catch(() => (hit.type === "opaque" ? hit : partialResponse(req, hit)));
        startedFromNetwork.delete(playback); // empieza de nuevo: ya puede usar la copia
    }
    if (hit.type !== "opaque") return partialResponse(req, hit);
    if (req.mode === "cors") return fetch(req); // una copia opaca no sirve para Web Audio
    // Copia opaca: no permite saltar dentro de la canción, así que con red es mejor la red
    if (!self.navigator.onLine) return hit;
    try {
        return await withTimeout(fetch(req));
    } catch (err) {
        return hit;
    }
}

// App, listas y tipografías: primero la red y, si falla o tarda, la copia guardada
async function shellResponse(event) {
    const req = event.request;
    const url = new URL(req.url);
    const isFont = /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
    const cache = await caches.open(SHELL_CACHE);

    if (isFont) {
        const font = await cache.match(req);
        if (font) return font;
    }

    // Los archivos de la app se comprueban siempre con el servidor (si no han cambiado, no se descargan)
    const network = (isFont ? fetch(req) : fetch(req.url, { cache: "no-cache" })).then((res) => {
        const cacheable = isFont ? (res.ok || res.type === "opaque") : (res.ok && url.origin === self.location.origin);
        if (cacheable) event.waitUntil(cache.put(req, res.clone()));
        return res;
    });
    network.catch(() => {});

    try {
        return await withTimeout(network);
    } catch (err) {
        const saved = await cache.match(req) || (req.mode === "navigate" && await cache.match("./index.html"));
        return saved || network.catch(() => Response.error());
    }
}

// --- FETCH ---
self.addEventListener("fetch", (event) => {
    const req = event.request;
    if (req.method !== "GET") return;

    const url = new URL(req.url);
    if (isAudioRequest(url.pathname)) {
        event.respondWith(audioResponse(event));
    } else if (url.origin === self.location.origin || /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
        event.respondWith(shellResponse(event));
    }
    // El resto (hosting, Spotify) va directo a la red
});

// --- MENSAJES: guardar audio para usarlo sin conexión ---
async function notifyClients(message) {
    const clients = await self.clients.matchAll();
    clients.forEach((client) => client.postMessage(message));
}

self.addEventListener("message", (event) => {
    const { type, urls } = event.data || {};
    if (type === "VERSION") event.source.postMessage({ type, version: VERSION });
    if (!Array.isArray(urls)) return;

    // Botón "Descargar": con progreso y resultado
    if (type === "PRECACHE_AUDIO") {
        event.waitUntil((async () => {
            const failed = [];
            for (const [index, url] of urls.entries()) {
                await downloadAudio(url).catch(() => failed.push(url));
                await notifyClients({ type: "PRECACHE_PROGRESS", done: index + 1, total: urls.length });
            }
            await notifyClients({ type: "PRECACHE_DONE", urls, failed });
        })());
    }

    // La canción que suena y la siguiente, en silencio
    if (type === "CACHE_QUIET") {
        event.waitUntil((async () => {
            for (const url of urls) await downloadAudio(url).catch(() => {});
            await notifyClients({ type: "AUDIO_CACHED" });
        })());
    }
});
