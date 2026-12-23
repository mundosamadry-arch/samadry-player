/* ==========================================================================
   SAMADRY PLAYER - FIESTAS, GUION CON TIEMPOS, REVISIÓN PREVIA Y JUEGOS
   Usa las funciones y listas de app.js (se carga después).
   ========================================================================== */

const byId = (id) => document.getElementById(id);

function make(tag, props = {}, ...children) {
    const el = Object.assign(document.createElement(tag), props);
    el.append(...children);
    return el;
}

// ============================================================
// FIESTAS (guardadas en este dispositivo)
// ============================================================
const PARTIES_KEY = "samadry_parties";
const ACTIVE_PARTY_KEY = "samadry_active_party";
const PARTY_THEMES = [["juegos", "🏃 General"], ["piratas", "🏴‍☠️ Piratas"], ["exploradores", "🧭 Exploradores"],
    ["bluey", "💙 Bluey"], ["kpop", "🎤 Kpop"], ["spiderman", "🕷️ Spiderman"]];
const SCHEDULE_TEMPLATES = {
    60: [["Bienvenida 👋", 10], ["Juegos musicales 🏃", 35], ["Tarta 🎂", 10], ["Despedida y fotos 📸", 5]],
    90: [["Bienvenida y pintacaras 🎨", 15], ["Juegos y bailes 💃", 50], ["Tarta y regalos 🎁", 15], ["Despedida y globos 🎈", 10]],
    120: [["Bienvenida y pintacaras 🎨", 20], ["Juegos musicales 🎵", 40], ["Magia o títeres 🧙", 30], ["Tarta y fotos 🎂", 18], ["Mini disco 🕺", 12]]
};

function readStore(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch (e) {
        return fallback;
    }
}

let parties = readStore(PARTIES_KEY, []);
let activePartyId = localStorage.getItem(ACTIVE_PARTY_KEY) || "";

function saveParties() {
    localStorage.setItem(PARTIES_KEY, JSON.stringify(parties));
}

function getActiveParty() {
    return parties.find((party) => party.id === activePartyId) || null;
}

// Las canciones se guardan por su dirección; las del dispositivo, por su número interno
function trackRef(track) {
    return track.fileObject ? `local:${track.id}` : track.url;
}

function selectableTracks() {
    return Object.keys(PLAYLISTS).filter((key) => key !== "fiesta")
        .flatMap((key) => PLAYLISTS[key].map((track) => ({ key, track, ref: trackRef(track) })));
}

function findTrack(ref) {
    return selectableTracks().find((item) => item.ref === ref)?.track || null;
}

// Rehace la lista "Mi fiesta" sin cortar lo que esté sonando
function rebuildPartyPlaylist() {
    const playing = currentPlaylistKey === "fiesta" ? PLAYLISTS.fiesta[currentTrackIndex] : null;
    PLAYLISTS.fiesta = (getActiveParty()?.tracks || []).map(({ ref }) => findTrack(ref)).filter(Boolean);
    if (playing) {
        const index = PLAYLISTS.fiesta.findIndex((track) => trackRef(track) === trackRef(playing));
        currentTrackIndex = index !== -1 ? index : Math.min(Math.max(currentTrackIndex - 1, 0), PLAYLISTS.fiesta.length - 1);
    }
    if (viewPlaylistKey === "fiesta") refreshCurrentView();
    renderStagePlaylists();
    updateStageNext();
}

function setActiveParty(id) {
    if (id !== activePartyId) stopShowClock();
    pickedTheme = ""; // manda la temática de la fiesta
    activePartyId = id;
    localStorage.setItem(ACTIVE_PARTY_KEY, id);
    const party = getActiveParty();
    liveNotes.value = party ? (party.notes || "") : (localStorage.getItem("samadry_notes") || "");
    rebuildPartyPlaylist();
    renderPartyBox();
    switchPlaylistTab(party ? "tab-fiesta" : "tab-juegos");
}

function renderPartyBox() {
    const select = byId("party-select");
    select.replaceChildren(make("option", { value: "", textContent: parties.length ? "Sin fiesta" : "Aún no hay fiestas" }),
        ...parties.map((party) => make("option", { value: party.id, textContent: party.name })));
    select.value = getActiveParty() ? activePartyId : "";
    const party = getActiveParty();
    byId("party-edit").disabled = !party;
    const lines = [];
    if (party) {
        const date = party.date ? new Date(`${party.date}T12:00`).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" }) : "";
        const minutes = party.schedule.reduce((sum, moment) => sum + moment.minutes, 0);
        const summary = [date, `${party.tracks.length} canciones`, minutes ? `${minutes} min` : ""].filter(Boolean).join(" · ");
        lines.push(make("span", { textContent: summary }));
        if (party.kids) lines.push(make("strong", { textContent: `👑 ${party.kids}` }));
    }
    byId("party-info").replaceChildren(...lines);
    renderShowClock();
}

// --- Editor ---
let draft = null;

function openModal(id) {
    byId(id).classList.remove("hidden");
}

function closeModal(id) {
    byId(id).classList.add("hidden");
}

function openPartyEditor(party) {
    draft = party
        ? structuredClone(party)
        : { id: "", name: "", date: "", theme: "juegos", kids: "", notes: "", tracks: [], schedule: [] };
    byId("party-modal-title").textContent = party ? "Editar fiesta" : "Nueva fiesta";
    byId("party-name").value = draft.name;
    byId("party-date").value = draft.date;
    byId("party-theme").replaceChildren(...PARTY_THEMES.map(([value, textContent]) => make("option", { value, textContent })));
    byId("party-theme").value = draft.theme;
    byId("party-kids").value = draft.kids;
    byId("party-template").value = "";
    byId("party-share").hidden = byId("party-delete").hidden = !party;

    const options = [];
    for (const key of Object.keys(PLAYLISTS)) {
        if (key === "fiesta" || !PLAYLISTS[key].length) continue;
        const group = make("optgroup", { label: getPlaylistLabel(key) });
        if (PLAYLISTS[key].length > 1) group.append(make("option", { value: `all:${key}`, textContent: `Toda la lista (${PLAYLISTS[key].length})` }));
        group.append(...PLAYLISTS[key].map((track) => make("option", { value: trackRef(track), textContent: track.title })));
        options.push(group);
    }
    byId("party-add-track").replaceChildren(...options);
    renderDraftTracks();
    renderDraftSchedule();
    openModal("party-modal");
}

function smallButton(textContent, label, onclick, disabled = false) {
    const button = make("button", { type: "button", className: "mini-btn", textContent, title: label, onclick, disabled });
    button.setAttribute("aria-label", label);
    return button;
}

function renderDraftTracks() {
    const move = (from, to) => {
        draft.tracks.splice(to, 0, draft.tracks.splice(from, 1)[0]);
        renderDraftTracks();
    };
    byId("party-tracks").replaceChildren(...draft.tracks.map((item, index) => {
        const available = findTrack(item.ref);
        return make("li", { className: available ? "" : "missing" },
            make("span", { textContent: available ? item.title : `⚠️ ${item.title} (no está en este dispositivo)` }),
            smallButton("↑", "Subir", () => move(index, index - 1), index === 0),
            smallButton("↓", "Bajar", () => move(index, index + 1), index === draft.tracks.length - 1),
            smallButton("✕", "Quitar", () => { draft.tracks.splice(index, 1); renderDraftTracks(); }));
    }));
    if (!draft.tracks.length) byId("party-tracks").append(make("p", { className: "party-empty", textContent: "Añade la primera canción aquí abajo." }));
}

function renderDraftSchedule() {
    byId("party-schedule").replaceChildren(...draft.schedule.map((moment, index) => {
        const name = make("input", { className: "custom-input", value: moment.name, maxLength: 60, placeholder: "Qué toca" });
        const minutes = make("input", { className: "custom-input", type: "number", min: 1, max: 240, value: moment.minutes });
        name.setAttribute("aria-label", "Momento");
        minutes.setAttribute("aria-label", "Minutos");
        name.oninput = () => { moment.name = name.value; };
        minutes.oninput = () => { moment.minutes = Math.min(240, Math.max(1, Math.round(Number(minutes.value)) || 1)); };
        return make("div", { className: "party-moment" }, name, minutes, make("span", { textContent: "min" }),
            smallButton("✕", "Quitar momento", () => { draft.schedule.splice(index, 1); renderDraftSchedule(); }));
    }));
}

byId("party-add-btn").onclick = () => {
    const value = byId("party-add-track").value;
    if (!value) return;
    const added = value.startsWith("all:") ? PLAYLISTS[value.slice(4)] : [findTrack(value)];
    draft.tracks.push(...added.filter(Boolean).map((track) => ({ ref: trackRef(track), title: track.title })));
    renderDraftTracks();
};
byId("party-add-moment").onclick = () => {
    draft.schedule.push({ name: "", minutes: 10 });
    renderDraftSchedule();
};
byId("party-template").onchange = (e) => {
    const template = SCHEDULE_TEMPLATES[e.target.value];
    if (template) draft.schedule = template.map(([name, minutes]) => ({ name, minutes }));
    renderDraftSchedule();
};

byId("party-form").onsubmit = (e) => {
    e.preventDefault();
    const existing = parties.find((party) => party.id === draft.id);
    const saved = {
        ...draft,
        id: draft.id || crypto.randomUUID(),
        name: byId("party-name").value.trim() || "Fiesta",
        date: byId("party-date").value,
        theme: byId("party-theme").value,
        kids: byId("party-kids").value.trim(),
        notes: existing ? existing.notes : draft.notes,
        schedule: draft.schedule.map((moment) => ({ ...moment, name: moment.name.trim() || "Momento" }))
    };
    if (existing) parties[parties.indexOf(existing)] = saved;
    else parties.push(saved);
    saveParties();
    closeModal("party-modal");
    setActiveParty(saved.id);
    showToast(`✅ Fiesta guardada: ${saved.name}`);
};
byId("party-delete").onclick = () => {
    if (!confirm(`¿Borrar la fiesta "${draft.name}"? No se puede deshacer.`)) return;
    parties = parties.filter((party) => party.id !== draft.id);
    saveParties();
    closeModal("party-modal");
    setActiveParty("");
};
byId("party-new").onclick = () => openPartyEditor(null);
byId("party-edit").onclick = () => openPartyEditor(getActiveParty());
byId("party-select").onchange = (e) => setActiveParty(e.target.value);

// --- Enviar una fiesta a otro animador ---
// Los datos van en la parte "#" del enlace, que el navegador no envía a ningún servidor.
function encodeParty(party) {
    const { name, date, theme, kids, notes, tracks, schedule } = party;
    const data = { name, date, theme, kids, notes, schedule, tracks: tracks.filter(({ ref }) => !ref.startsWith("local:")) };
    const bytes = new TextEncoder().encode(JSON.stringify(data));
    return btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(""))
        .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// El enlace viene de fuera: quedarse solo con los datos esperados y con música del hosting
function decodeParty(text) {
    const bytes = Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
    const data = JSON.parse(new TextDecoder().decode(bytes));
    const str = (value, max) => String(value ?? "").slice(0, max);
    const list = (value) => (Array.isArray(value) ? value.slice(0, 200) : []);
    return {
        id: crypto.randomUUID(),
        name: str(data.name, 60) || "Fiesta",
        date: /^\d{4}-\d\d-\d\d$/.test(data.date) ? data.date : "",
        theme: PARTY_THEMES.some(([key]) => key === data.theme) ? data.theme : "juegos",
        kids: str(data.kids, 300),
        notes: str(data.notes, 5000),
        tracks: list(data.tracks).filter((t) => String(t?.ref).startsWith(AUDIO_LIBRARY_BASE_URL))
            .map((t) => ({ ref: String(t.ref), title: str(t.title, 120) })),
        schedule: list(data.schedule).map((m) => ({ name: str(m?.name, 60) || "Momento", minutes: Math.min(240, Math.max(1, Number(m?.minutes) || 10)) }))
    };
}

byId("party-share").onclick = async () => {
    const party = parties.find((item) => item.id === draft.id);
    if (!party) return;
    const url = `${location.origin}${location.pathname}#fiesta=${encodeParty(party)}`;
    const locals = party.tracks.filter(({ ref }) => ref.startsWith("local:")).length;
    try {
        if (navigator.share) await navigator.share({ title: party.name, text: `Fiesta «${party.name}» para Samadry Player`, url });
        else await navigator.clipboard.writeText(url);
        showToast(locals
            ? `⚠️ Enlace listo, pero ${locals} canción(es) solo están en tu dispositivo y no viajan`
            : (navigator.share ? "✅ Fiesta enviada" : "✅ Enlace copiado: pégalo en un mensaje"));
    } catch (err) {
        if (err.name !== "AbortError") showToast("⚠️ No se pudo compartir");
    }
};

function importPartyFromLink() {
    const match = location.hash.match(/^#fiesta=([\w-]+)$/);
    if (!match) return;
    history.replaceState(null, "", location.pathname + location.search);
    try {
        const party = decodeParty(match[1]);
        if (!confirm(`¿Guardar la fiesta «${party.name}» (${party.tracks.length} canciones) en este dispositivo?`)) return;
        parties.push(party);
        saveParties();
        setActiveParty(party.id);
    } catch (err) {
        showToast("⚠️ El enlace de la fiesta está incompleto. Pide que te lo envíen otra vez.");
    }
}

// ============================================================
// GUION CON TIEMPOS
// ============================================================
// Se guarda la hora de inicio, no un contador: sigue bien aunque se cierre la app.
const CLOCK_KEY = "samadry_show_clock";
let showClock = readStore(CLOCK_KEY, null);

function saveClock(state) {
    showClock = state;
    if (state) localStorage.setItem(CLOCK_KEY, JSON.stringify(state));
    else localStorage.removeItem(CLOCK_KEY);
    renderShowClock();
}

function stopShowClock() {
    saveClock(null);
}

function goToMoment(index) {
    const schedule = getActiveParty()?.schedule || [];
    if (index >= schedule.length) {
        stopShowClock();
        showToast("🎉 ¡Fin del guion!");
        return;
    }
    saveClock({ party: activePartyId, index, startedAt: Date.now(), extra: 0, warned: false });
}

function clockText(seconds) {
    return seconds >= 0 ? formatTime(seconds) : `+${formatTime(-seconds)}`;
}

function renderShowClock() {
    const party = getActiveParty();
    const boxes = [byId("show-clock"), byId("stage-clock")];
    const schedule = party?.schedule || [];
    const running = showClock && showClock.party === activePartyId && schedule[showClock.index];
    boxes.forEach((box) => {
        box.classList.toggle("hidden", !schedule.length);
        box.classList.remove("over");
    });
    if (!schedule.length) return;

    boxes.forEach((box) => {
        if (!running) {
            box.replaceChildren(make("button", { type: "button", className: "clock-start", textContent: "▶️ Empezar el guion", onclick: () => goToMoment(0) }));
            return;
        }
        const next = schedule[showClock.index + 1];
        box.replaceChildren(
            make("div", { className: "clock-now" }, make("span", { textContent: running.name }), make("strong", { className: "clock-time" })),
            make("div", { className: "clock-next", textContent: next ? `Después: ${next.name}` : "Último momento" }),
            make("div", { className: "clock-buttons" },
                make("button", { type: "button", textContent: "+5 min", onclick: () => saveClock({ ...showClock, extra: showClock.extra + 300, warned: false }) }),
                make("button", { type: "button", textContent: next ? "⏭️ Siguiente" : "🏁 Terminar", onclick: () => goToMoment(showClock.index + 1) }),
                make("button", { type: "button", textContent: "✕ Parar", onclick: () => { if (confirm("¿Parar el guion?")) stopShowClock(); } })));
    });
    tickShowClock();
}

function tickShowClock() {
    const moment = showClock && showClock.party === activePartyId && getActiveParty()?.schedule[showClock.index];
    if (!moment) return;
    const left = Math.ceil(moment.minutes * 60 + showClock.extra - (Date.now() - showClock.startedAt) / 1000);
    document.querySelectorAll(".clock-time").forEach((el) => { el.textContent = clockText(left); });
    [byId("show-clock"), byId("stage-clock")].forEach((box) => box.classList.toggle("over", left <= 0));
    if (left <= 0 && !showClock.warned) {
        showClock.warned = true;
        localStorage.setItem(CLOCK_KEY, JSON.stringify(showClock));
        const next = getActiveParty().schedule[showClock.index + 1];
        showToast(next ? `⏰ Toca: ${next.name}` : "⏰ Se acaba el tiempo");
        navigator.vibrate?.([300, 120, 300]);
    }
}
setInterval(tickShowClock, 1000);

// ============================================================
// REVISIÓN «¿LISTO PARA EL SHOW?»
// ============================================================
let pendingDownloads = [];

async function runReadyCheck() {
    openModal("ready-modal");
    const list = byId("ready-list");
    const summary = byId("ready-summary");
    list.replaceChildren();
    summary.className = "ready-summary";
    summary.textContent = "Comprobando…";
    byId("ready-download").hidden = true;
    let errors = 0;
    let warnings = 0;
    const add = (level, text) => {
        if (level === "❌") errors++;
        if (level === "⚠️") warnings++;
        list.append(make("li", { textContent: `${level} ${text}` }));
    };

    const party = getActiveParty();
    const source = party ? PLAYLISTS.fiesta : PLAYLISTS[viewPlaylistKey];
    const label = party ? party.name : getPlaylistLabel(viewPlaylistKey);
    add(source.length ? "✅" : "❌", source.length ? `${label}: ${source.length} canciones` : `${label}: no tiene canciones`);

    const missing = (party?.tracks || []).filter(({ ref }) => !findTrack(ref));
    if (missing.length) add("❌", `No están en este dispositivo: ${missing.map((t) => t.title).join(", ")}`);

    await refreshOfflineUrls();
    const tracks = [...new Set([...source, ...PLAYLISTS.tarta, ...PLAYLISTS.mundo_samadry])];
    const notSaved = tracks.filter((track) => !isAvailableOffline(track));
    pendingDownloads = notSaved.map((track) => track.url);
    add(notSaved.length ? "⚠️" : "✅", notSaved.length
        ? `Sin descargar: ${notSaved.map((t) => t.title).join(", ")}`
        : "Toda la música está guardada en este dispositivo");
    byId("ready-download").hidden = !notSaved.length;

    const results = await Promise.all(tracks.map(async (track) => {
        const url = track.fileObject ? URL.createObjectURL(track.fileObject) : track.url;
        const ok = await isPlayable(url);
        if (track.fileObject) URL.revokeObjectURL(url);
        return ok ? null : track.title;
    }));
    const broken = results.filter(Boolean);
    add(broken.length ? "❌" : "✅", broken.length ? `No se pueden abrir: ${broken.join(", ")}` : "Todas las canciones se abren bien");

    if (!navigator.serviceWorker?.controller) add("⚠️", "La app aún no funciona sin conexión: recárgala una vez con internet");
    if (canSetVolume()) {
        const volume = Math.round(parseFloat(byId("master-volume-slider").value) * 100);
        add(volume < 40 ? "⚠️" : "✅", `Volumen de la app al ${volume} %`);
    }
    if (!("wakeLock" in navigator)) add("⚠️", "Este móvil no deja mantener la pantalla encendida: pon el bloqueo automático en «Nunca»");
    if (navigator.getBattery) {
        const battery = await navigator.getBattery();
        const level = Math.round(battery.level * 100);
        add(level < 50 && !battery.charging ? "⚠️" : "✅", `Batería al ${level} %${battery.charging ? ", cargando" : ""}`);
    }
    if (party && !party.schedule.length) add("ℹ️", "Esta fiesta no tiene guion con tiempos");
    add("👉", "Mira tú: altavoz conectado, volumen del teléfono alto y modo «No molestar»");

    summary.textContent = errors ? "Todavía no: hay algo que arreglar" : (warnings ? "Casi listo: revisa los avisos" : "¡Todo listo! 🎉");
    summary.classList.add(errors ? "bad" : (warnings ? "warn" : "good"));
}

byId("ready-btn").onclick = runReadyCheck;
byId("ready-again").onclick = runReadyCheck;
byId("ready-sound").onclick = () => triggerSFX("fanfare");
byId("ready-download").onclick = () => requestOfflineDownload(pendingDownloads, "lo que falta");
// Al terminar la descarga, repetir la revisión sola
document.addEventListener("samadry:downloaded", () => {
    if (!byId("ready-modal").classList.contains("hidden")) runReadyCheck();
});

// ============================================================
// JUEGOS: PARAR EN SECO Y PARADA SORPRESA
// ============================================================
let randomStopTimer = null;

function cancelRandomStop() {
    clearTimeout(randomStopTimer);
    randomStopTimer = null;
    byId("stage-random").classList.remove("armed");
    setStageLabel("stage-random", "Sorpresa");
}

// Sin fundido: en estatuas o sillas la música tiene que cortarse al instante
function freezeMusic() {
    cancelRandomStop();
    if (isSpotifyPlaybackActive()) {
        spotifyPlayer.pause();
        return;
    }
    userWantsPlayback = false;
    stopCrossfadeTail();
    clearInterval(nativePlayer._fadeTimer);
    nativePlayer._fadeTimer = null;
    nativePlayer.pause();
    setIcon(byId("player-play-btn"), "play");
    byId("track-disc").style.animationPlayState = "paused";
}

byId("stage-freeze").onclick = () => {
    if (userWantsPlayback) freezeMusic();
    else playCurrentTrack();
};

byId("stage-random").onclick = () => {
    if (randomStopTimer) {
        cancelRandomStop();
        return;
    }
    if (!userWantsPlayback) playCurrentTrack();
    const button = byId("stage-random");
    button.classList.add("armed");
    setStageLabel("stage-random", "Cancelar");
    randomStopTimer = setTimeout(() => {
        const wasPlaying = userWantsPlayback;
        cancelRandomStop();
        if (!wasPlaying) return;
        freezeMusic();
        navigator.vibrate?.(200);
    }, 8000 + Math.random() * 17000); // entre 8 y 25 segundos
};

// ============================================================
// MODO ESCENARIO: SIGUIENTE CANCIÓN, TIEMPO Y BLOQUEO
// ============================================================
function updateStageNext() {
    const list = PLAYLISTS[currentPlaylistKey] || [];
    let next = null;
    if (SPECIAL_PLAYLISTS.includes(currentPlaylistKey)) {
        const back = returnPoint && PLAYLISTS[returnPoint.key];
        next = back?.[(returnPoint.index + 1) % back.length];
    } else if (currentTrackIndex !== -1 && list.length > 1) {
        next = list[(currentTrackIndex + 1) % list.length];
    }
    byId("stage-next-track").textContent = isLooping ? "🔁 Esta canción se repite" : (next ? `Después: ${next.title}` : "");
}

nativePlayer.addEventListener("timeupdate", () => {
    byId("stage-remaining").textContent = isFinite(nativePlayer.duration)
        ? `-${formatTime(nativePlayer.duration - nativePlayer.currentTime)}` : "";
});
loopBtn.addEventListener("click", updateStageNext);

function setStageLock(locked) {
    byId("stage-lock").classList.toggle("hidden", !locked);
    byId("stage-mode").inert = locked;
}

let unlockTimer = null;
const unlockButton = byId("stage-unlock");
function cancelUnlock() {
    clearTimeout(unlockTimer);
    unlockButton.classList.remove("holding");
}
byId("stage-lock-btn").onclick = () => setStageLock(true);
unlockButton.addEventListener("pointerdown", () => {
    unlockButton.classList.add("holding");
    unlockTimer = setTimeout(() => { cancelUnlock(); setStageLock(false); }, 1200);
});
["pointerup", "pointerleave", "pointercancel"].forEach((type) => unlockButton.addEventListener(type, cancelUnlock));
unlockButton.addEventListener("contextmenu", (e) => e.preventDefault()); // el menú de pulsación larga estorba

// ============================================================
// VENTANAS Y ARRANQUE
// ============================================================
document.querySelectorAll("[data-close-modal]").forEach((button) => {
    button.onclick = () => closeModal(button.closest(".modal").id);
});
byId("ready-modal").addEventListener("click", (e) => { if (e.target.id === "ready-modal") closeModal("ready-modal"); });
byId("voice-mode-select").onchange = (e) => setVoiceMode(e.target.value);

window.addEventListener("DOMContentLoaded", () => {
    liveNotes.value = getActiveParty()?.notes ?? localStorage.getItem("samadry_notes") ?? "";
    rebuildPartyPlaylist();
    renderPartyBox();
    if (getActiveParty()) switchPlaylistTab("tab-fiesta");
    importPartyFromLink();
});

// ============================================================
// ASPECTO: color de cada temática y emojis al lanzar un efecto
// ============================================================
function applyLook(theme, label) {
    const name = SOUNDBOARD_THEME_LABELS[theme] && theme !== "juegos" ? theme : "";
    document.body.dataset.theme = name;
    byId("track-disc").dataset.emoji = name ? label.split(" ")[0] : "🎵";
    const color = getComputedStyle(document.body).getPropertyValue("--bg").trim();
    document.querySelector('meta[name="theme-color"]').content = color;
    // La pestaña elegida, siempre a la vista (sin mover la página ni cortar otras si ya se ve)
    const tabs = document.querySelector(".playlist-tabs");
    const tab = tabs.querySelector(".tab-btn.active");
    if (!tab) return;
    const left = tab.offsetLeft - tabs.offsetLeft;
    const right = left + tab.offsetWidth;
    if (left < tabs.scrollLeft) tabs.scrollLeft = left - 24;
    else if (right > tabs.scrollLeft + tabs.clientWidth) tabs.scrollLeft = right - tabs.clientWidth + 24;
}

const calmMotion = matchMedia("(prefers-reduced-motion: reduce)");

function burstFromPad(soundId) {
    if (calmMotion.matches || document.querySelectorAll(".burst").length > 40) return;
    const pad = [...document.querySelectorAll(`[data-sound="${soundId}"]`)].find((el) => el.offsetParent);
    const emoji = pad?.querySelector(".pad-emoji, .e")?.textContent;
    if (!emoji) return;
    const box = pad.getBoundingClientRect();
    for (let i = 0; i < 9; i++) {
        const bit = make("span", { className: "burst", textContent: emoji });
        bit.setAttribute("aria-hidden", "true");
        bit.style.left = `${box.left + box.width / 2}px`;
        bit.style.top = `${box.top + box.height / 2}px`;
        document.body.append(bit);
        const angle = (i / 9) * Math.PI * 2 + Math.random();
        const reach = 90 + Math.random() * 110;
        const x = Math.cos(angle) * reach;
        const y = Math.sin(angle) * reach;
        bit.animate([
            { transform: "translate(-50%,-50%) scale(.4)", opacity: 1, easing: "cubic-bezier(.1,.8,.3,1)" },
            { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y - 50}px)) scale(1.3) rotate(${x}deg)`, opacity: 1, offset: 0.55, easing: "ease-in" },
            { transform: `translate(calc(-50% + ${x * 1.15}px), calc(-50% + ${y + 60}px)) scale(.7) rotate(${x * 2}deg)`, opacity: 0 }
        ], { duration: 1000 }).onfinish = () => bit.remove();
    }
}

document.querySelectorAll(".mobile-nav [data-go]").forEach((button) => {
    button.onclick = () => document.querySelector(button.dataset.go).scrollIntoView({ behavior: calmMotion.matches ? "auto" : "smooth" });
});
byId("nav-stage").onclick = () => byId("stage-mode-btn").click();

// La pista en marcha se nota: gira el disco y se mueven los rayos
["play", "pause", "ended"].forEach((name) => nativePlayer.addEventListener(name, () =>
    document.body.classList.toggle("is-playing", !nativePlayer.paused)));

applyLook("juegos", "");
