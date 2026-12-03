const app = document.querySelector("#app");
const limaTimeZone = "America/Lima";
const isAdminMode = new URLSearchParams(window.location.search).get("admin") === "1";
const slotStorageKey = "limena-soy-horarios-demo";

let site;
let eventsData;
let schedule;
let originalSlots = [];
let currentSlots = [];
let visibleDates = [];
let selectedDate = "";
let weekStartIndex = 0;
let storageNotice = "";
let renderedSlotSignature = "";
let renderedEventSignature = "";

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
})[character]);

function getLimaToday() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: limaTimeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date());
  const date = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${date.year}-${date.month}-${date.day}`;
}

function formatEventDate(value, options = {}) {
  return new Intl.DateTimeFormat("es-PE", {
    timeZone: limaTimeZone,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    ...options
  }).format(new Date(value));
}

function formatSlotDate(value, options = {}) {
  return new Intl.DateTimeFormat("es-PE", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    ...options
  }).format(new Date(`${value}T12:00:00Z`));
}

function formatSlotDay(value) {
  return new Intl.DateTimeFormat("es-PE", {
    timeZone: "UTC",
    weekday: "long"
  }).format(new Date(`${value}T12:00:00Z`));
}

function getEventTime(value) {
  return new Intl.DateTimeFormat("es-PE", {
    timeZone: limaTimeZone,
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  }).format(new Date(value));
}

function getSlotDateTime(slot) {
  return new Date(`${slot.fecha}T${slot.hora}:00-05:00`);
}

function isPastSlot(slot, now = Date.now()) {
  return getSlotDateTime(slot).getTime() < now;
}

function makeWhatsAppUrl(phone, message) {
  const digits = String(phone).replace(/\D/g, "");
  if (!digits || !message) {
    throw new Error("Falta el número o el mensaje de WhatsApp en la configuración.");
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

function getVisibleDates(startDate, dayCount) {
  const start = new Date(`${startDate}T12:00:00Z`);
  return Array.from({ length: dayCount }, (_, index) => {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + index);
    return date.toISOString().slice(0, 10);
  });
}

function loadSavedSlots() {
  try {
    const stored = window.localStorage.getItem(slotStorageKey);
    if (!stored) return;

    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed) || parsed.some((slot) => (
      typeof slot.fecha !== "string"
      || typeof slot.hora !== "string"
      || !["libre", "ocupado"].includes(slot.estado)
    ))) {
      throw new TypeError("El formato guardado no coincide con los horarios.");
    }
    currentSlots = parsed;
  } catch (error) {
    storageNotice = site.calendario.avisoDatosGuardados;
    console.error("No se pudieron recuperar los horarios de demostración.", error);
  }
}

function escapeAttribute(value) {
  return escapeHtml(value);
}

function renderNavigation() {
  return site.navegacion.map((item) => `
    <a href="${escapeAttribute(item.destino)}">${escapeHtml(item.texto)}</a>
  `).join("");
}

function renderHeroPreview() {
  const sampleSlots = [...schedule.slots]
    .filter((slot) => !isPastSlot(slot))
    .sort((a, b) => getSlotDateTime(a) - getSlotDateTime(b))
    .slice(0, 3);
  const previewRows = sampleSlots.map((slot) => {
    const occupied = slot.estado === "ocupado";
    return `
      <li class="hero-ledger__row${occupied ? " hero-ledger__row--occupied" : ""}">
        <time datetime="${escapeAttribute(`${slot.fecha}T${slot.hora}:00-05:00`)}">${escapeHtml(slot.hora)}</time>
        <span>${escapeHtml(occupied ? site.calendario.slotOcupado : site.calendario.slotLibre)}</span>
      </li>
    `;
  }).join("");
  const date = sampleSlots[0]
    ? formatSlotDate(sampleSlots[0].fecha, { year: "numeric" })
    : site.calendario.sinHorarios;

  return `
    <aside class="hero-ledger" aria-label="${escapeAttribute(site.calendario.previewTitulo)}">
      <div class="hero-ledger__heading">
        <h2>${escapeHtml(site.calendario.previewTitulo)}</h2>
        <span>${escapeHtml(site.calendario.previewEtiqueta)}</span>
      </div>
      <p class="hero-ledger__date">${escapeHtml(date)}</p>
      ${previewRows
        ? `<ul class="hero-ledger__list">${previewRows}</ul>`
        : `<p class="hero-ledger__empty">${escapeHtml(site.calendario.sinHorarios)}</p>`}
      <a href="#calendario">${escapeHtml(site.calendario.previewAccion)}</a>
    </aside>
  `;
}

function renderEventCard(event, isFeatured = false, isPast = false) {
  const date = new Date(event.fechaHora);
  const isoDate = date.toISOString();
  const title = escapeHtml(event.titulo);
  const artists = event.artistas.map((artist) => `<li>${escapeHtml(artist)}</li>`).join("");
  const phone = event.whatsapp || site.contacto.whatsapp;
  const whatsappUrl = makeWhatsAppUrl(phone, event.mensajeWhatsapp || "");
  const dateLabel = formatEventDate(event.fechaHora);
  const timeLabel = getEventTime(event.fechaHora);

  return `
    <article class="event-entry${isFeatured ? " event-entry--featured" : ""}">
      <div class="event-entry__stamp" aria-hidden="true">
        <span>${escapeHtml(new Intl.DateTimeFormat("es-PE", { day: "2-digit", timeZone: limaTimeZone }).format(date))}</span>
        <span>${escapeHtml(new Intl.DateTimeFormat("es-PE", { month: "short", timeZone: limaTimeZone }).format(date).replace(".", ""))}</span>
      </div>
      <div class="event-entry__body">
        <p class="event-entry__edition">${escapeHtml(event.etiqueta)}</p>
        <h3>${title}</h3>
        <dl class="event-facts">
          <div><dt>${escapeHtml(site.eventos.fecha)}</dt><dd><time datetime="${escapeAttribute(isoDate)}">${escapeHtml(dateLabel)}</time></dd></div>
          <div><dt>${escapeHtml(site.eventos.hora)}</dt><dd>${escapeHtml(timeLabel)}</dd></div>
          <div><dt>${escapeHtml(site.eventos.lugar)}</dt><dd>${escapeHtml(event.lugar)}</dd></div>
          <div><dt>${escapeHtml(site.eventos.direccion)}</dt><dd>${escapeHtml(event.direccion || "[POR CONFIRMAR]")}</dd></div>
          <div><dt>${escapeHtml(site.eventos.costo)}</dt><dd>${escapeHtml(event.costo)}</dd></div>
        </dl>
        <div class="event-artists">
          <h4>${escapeHtml(site.eventos.artistas)}</h4>
          <ul>${artists}</ul>
        </div>
        ${isPast ? "" : `
          <a class="button button--gold event-entry__action" href="${escapeAttribute(whatsappUrl)}" target="_blank" rel="noopener noreferrer">
            ${escapeHtml(site.eventos.inscribirme)}
          </a>
        `}
      </div>
      ${isFeatured ? `
        <div class="countdown" data-countdown="${escapeAttribute(event.fechaHora)}">
          <span class="countdown__label">${escapeHtml(site.eventos.cuentaRegresiva)}</span>
          <span class="countdown__value" data-countdown-value></span>
        </div>
      ` : ""}
    </article>
  `;
}

function renderEvents() {
  const now = Date.now();
  const ordered = [...eventsData.eventos].sort((a, b) => new Date(a.fechaHora) - new Date(b.fechaHora));
  const upcoming = ordered.filter((event) => new Date(event.fechaHora).getTime() > now);
  const past = ordered.filter((event) => new Date(event.fechaHora).getTime() <= now).reverse();
  const featured = upcoming[0];
  const otherUpcoming = upcoming.slice(1);
  const announcements = eventsData.comunicados.map((notice) => `
    <li><time datetime="${escapeAttribute(notice.fecha)}">${escapeHtml(notice.fechaTexto)}</time> ${escapeHtml(notice.texto)}</li>
  `).join("");

  return `
    <section class="section section--event" id="eventos" aria-labelledby="events-title">
      <div class="section-heading">
        <p class="section-heading__rule" aria-hidden="true"></p>
        <h2 id="events-title">${escapeHtml(site.eventos.titulo)}</h2>
        <p>${escapeHtml(site.eventos.introduccion)}</p>
      </div>
      ${featured
        ? renderEventCard(featured, true)
        : `<p class="empty-note">${escapeHtml(site.eventos.sinProximos)}</p>`}
      ${otherUpcoming.length ? `
        <div class="event-list">
          <h3>${escapeHtml(site.eventos.proximos)}</h3>
          ${otherUpcoming.map((event) => renderEventCard(event)).join("")}
        </div>
      ` : ""}
      <details class="past-events">
        <summary>${escapeHtml(site.eventos.anteriores)}</summary>
        <div class="past-events__body">
          ${past.length
            ? past.map((event) => renderEventCard(event, false, true)).join("")
            : `<p>${escapeHtml(site.eventos.sinAnteriores)}</p>`}
        </div>
      </details>
      ${announcements ? `<ul class="announcements">${announcements}</ul>` : ""}
    </section>
  `;
}

function renderEventRibbon() {
  const upcoming = eventsData.eventos
    .filter((event) => new Date(event.fechaHora).getTime() > Date.now())
    .sort((a, b) => new Date(a.fechaHora) - new Date(b.fechaHora))[0];
  if (!upcoming) return "";

  const date = formatEventDate(upcoming.fechaHora, {
    weekday: "short",
    day: "numeric",
    month: "short"
  });
  return `
    <a class="event-ribbon" href="#eventos">
      <span>${escapeHtml(upcoming.titulo)}</span>
      <time datetime="${escapeAttribute(new Date(upcoming.fechaHora).toISOString())}">${escapeHtml(date)} · ${escapeHtml(getEventTime(upcoming.fechaHora))}</time>
    </a>
  `;
}

function renderHowItWorks() {
  const steps = site.comoFunciona.pasos.map((step, index) => `
    <li class="step-entry">
      <span class="step-entry__mark" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>
      <div><h3>${escapeHtml(step.titulo)}</h3><p>${escapeHtml(step.texto)}</p></div>
    </li>
  `).join("");
  return `
    <section class="section section--steps" aria-labelledby="steps-title">
      <div class="section-heading"><h2 id="steps-title">${escapeHtml(site.comoFunciona.titulo)}</h2></div>
      <ol class="steps-list">${steps}</ol>
    </section>
  `;
}

function renderCalendarShell() {
  return `
    <section class="section section--calendar" id="calendario" aria-labelledby="calendar-title">
      <div class="section-heading">
        <h2 id="calendar-title">${escapeHtml(site.calendario.titulo)}</h2>
        <p>${escapeHtml(site.calendario.descripcion)}</p>
      </div>
      <p class="demo-note">${escapeHtml(site.calendario.avisoDemo)}</p>
      ${isAdminMode ? `
        <div class="admin-tools" aria-label="${escapeAttribute(site.calendario.admin)}">
          <p>${escapeHtml(site.calendario.admin)}</p>
          <button class="button button--outline" type="button" data-reset-slots>${escapeHtml(site.calendario.restablecer)}</button>
        </div>
      ` : ""}
      <div class="calendar-status" data-calendar-status role="status" aria-live="polite">${escapeHtml(storageNotice)}</div>
      <div class="calendar-widget" data-calendar-widget></div>
    </section>
  `;
}

function renderInformation() {
  const faqs = site.informacion.preguntas.items.map((item) => `
    <details class="faq-entry">
      <summary>${escapeHtml(item.pregunta)}</summary>
      <p>${escapeHtml(item.respuesta)}</p>
    </details>
  `).join("");

  return `
    <section class="section section--information" id="informacion" aria-labelledby="information-title">
      <div class="section-heading"><h2 id="information-title">${escapeHtml(site.informacion.titulo)}</h2></div>
      <div class="information-entries">
        <article class="information-entry">
          <h3>${escapeHtml(site.informacion.niveles.titulo)}</h3>
          <p>${escapeHtml(site.informacion.niveles.texto)}</p>
        </article>
        <article class="information-entry">
          <h3>${escapeHtml(site.informacion.tarifas.titulo)}</h3>
          <p>${escapeHtml(site.informacion.tarifas.texto)}</p>
        </article>
        <div class="information-entry information-entry--faq">
          <h3>${escapeHtml(site.informacion.preguntas.titulo)}</h3>
          ${faqs}
        </div>
      </div>
    </section>
  `;
}

function renderContact() {
  const contactUrl = makeWhatsAppUrl(
    site.contacto.whatsapp,
    site.mensajeContacto
  );
  return `
    <section class="section section--contact" id="contacto" aria-labelledby="contact-title">
      <div>
        <h2 id="contact-title">${escapeHtml(site.contacto.titulo)}</h2>
        <p>${escapeHtml(site.contacto.telefonoVisible)}</p>
        <a href="${escapeAttribute(contactUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(site.contacto.whatsappTexto)}</a>
      </div>
      <div>
        <p class="contact-label">${escapeHtml(site.contacto.direccionEtiqueta)}</p>
        <p>${escapeHtml(site.contacto.direccion)}</p>
        <a href="${escapeAttribute(site.contacto.instagramUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(site.contacto.instagramTexto)}</a>
      </div>
    </section>
  `;
}

function renderPage() {
  const classLink = "#calendario";
  const floatingWhatsapp = makeWhatsAppUrl(
    site.contacto.whatsapp,
    site.mensajeContacto
  );
  document.title = `${site.nombre} · ${site.descriptor}`;
  document.querySelector('meta[name="description"]').content = site.metaDescription;

  app.innerHTML = `
    <div class="site-frame">
      <div class="pearl-rule" aria-hidden="true"></div>
      <div data-event-ribbon>${renderEventRibbon()}</div>
      <header class="site-header">
        <a class="brand" href="#inicio" aria-label="${escapeAttribute(`${site.nombre}, ${site.descriptor}`)}">
          <span class="brand__pearls" aria-hidden="true"></span>
          <span class="brand__name">${escapeHtml(site.nombre)}</span>
          <span class="brand__descriptor">${escapeHtml(site.descriptor)}</span>
        </a>
        <nav class="site-nav" aria-label="Navegación principal">${renderNavigation()}</nav>
      </header>
      <main id="contenido">
        <section class="hero" id="inicio" aria-labelledby="hero-title">
          <div class="hero__copy">
            <h1 id="hero-title">${escapeHtml(site.hero.titulo)}</h1>
            <p class="hero__descriptor">${escapeHtml(site.hero.descriptor)}</p>
            <p class="hero__statement">${escapeHtml(site.frase)}</p>
            <p class="hero__body">${escapeHtml(site.hero.texto)}</p>
            <div class="hero__actions">
              <a class="button button--gold" href="${classLink}">${escapeHtml(site.hero.accionPrimaria)}</a>
              <a class="button button--ink" href="${escapeAttribute(floatingWhatsapp)}" target="_blank" rel="noopener noreferrer">${escapeHtml(site.hero.accionSecundaria)}</a>
            </div>
          </div>
          ${renderHeroPreview()}
        </section>
        ${renderEvents()}
        ${renderHowItWorks()}
        ${renderCalendarShell()}
        ${renderInformation()}
        ${renderContact()}
      </main>
      <footer class="site-footer">
        <span>${escapeHtml(site.pie)}</span>
        <a href="#inicio">${escapeHtml(site.volverInicio)}</a>
      </footer>
      <a class="whatsapp-float" href="${escapeAttribute(floatingWhatsapp)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeAttribute(site.whatsappFlotante)}">
        <span class="whatsapp-float__mark" aria-hidden="true"></span>
        <span>${escapeHtml(site.whatsappFlotante)}</span>
      </a>
      <div class="pearl-rule pearl-rule--bottom" aria-hidden="true"></div>
    </div>
  `;
}

function renderCountdowns() {
  document.querySelectorAll("[data-countdown]").forEach((countdown) => {
    const eventTime = new Date(countdown.dataset.countdown).getTime();
    const remaining = eventTime - Date.now();
    const value = countdown.querySelector("[data-countdown-value]");
    if (remaining <= 0) {
      value.textContent = site.eventos.finalizado;
      countdown.classList.add("countdown--finished");
      return;
    }
    const days = Math.floor(remaining / 86_400_000);
    const hours = Math.floor((remaining % 86_400_000) / 3_600_000);
    const minutes = Math.floor((remaining % 3_600_000) / 60_000);
    value.textContent = `${days} ${site.eventos.dias} · ${hours} ${site.eventos.horas} · ${minutes} ${site.eventos.minutos}`;
  });
}

function getSlotsForDate(date) {
  return currentSlots
    .filter((slot) => slot.fecha === date && !isPastSlot(slot))
    .sort((a, b) => a.hora.localeCompare(b.hora));
}

function renderSlot(slot) {
  const occupied = slot.estado === "ocupado";
  const classMessage = site.calendario.mensajeReserva
    .replace("{dia}", formatSlotDay(slot.fecha))
    .replace("{fecha}", formatSlotDate(slot.fecha, { day: "numeric", month: "long" }))
    .replace("{hora}", slot.hora);
  const content = `
    <time datetime="${escapeAttribute(`${slot.fecha}T${slot.hora}:00-05:00`)}">${escapeHtml(slot.hora)}</time>
    <span class="slot__state">${escapeHtml(occupied ? site.calendario.slotOcupado : site.calendario.slotLibre)}</span>
  `;

  if (isAdminMode) {
    return `
      <button class="slot slot--admin${occupied ? " slot--occupied" : " slot--free"}" type="button"
        data-slot-date="${escapeAttribute(slot.fecha)}" data-slot-time="${escapeAttribute(slot.hora)}"
        aria-label="${escapeAttribute(`${slot.hora}, ${occupied ? site.calendario.slotOcupado : site.calendario.slotLibre}. Tocar para cambiar estado.`)}">
        ${content}
      </button>
    `;
  }

  if (occupied) {
    return `<button class="slot slot--occupied" type="button" disabled aria-label="${escapeAttribute(`${slot.hora}, ${site.calendario.slotOcupado}`)}">${content}</button>`;
  }

  const url = makeWhatsAppUrl(schedule.whatsapp, classMessage);
  return `<a class="slot slot--free" href="${escapeAttribute(url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeAttribute(`${slot.hora}, ${site.calendario.slotLibre}. Solicitar clase por WhatsApp`)}">${content}</a>`;
}

function renderSlotsForDate(date) {
  const slots = getSlotsForDate(date);
  if (!slots.length) return `<p class="no-slots">${escapeHtml(site.calendario.sinHorarios)}</p>`;
  return `<ul class="slot-list">${slots.map((slot) => `<li>${renderSlot(slot)}</li>`).join("")}</ul>`;
}

function renderMobileDayPicker() {
  const picker = document.querySelector("[data-day-picker]");
  if (!picker) return;
  picker.innerHTML = `
    <p class="picker-label">${escapeHtml(site.calendario.elegirDia)}</p>
    <div class="day-picker__scroller">
      ${visibleDates.map((date) => {
        const selected = date === selectedDate;
        const count = getSlotsForDate(date).length;
        const weekday = new Intl.DateTimeFormat("es-PE", {
          timeZone: "UTC",
          weekday: "short"
        }).format(new Date(`${date}T12:00:00Z`)).replace(".", "");
        const dayNumber = new Intl.DateTimeFormat("es-PE", {
          timeZone: "UTC",
          day: "numeric"
        }).format(new Date(`${date}T12:00:00Z`));
        return `
          <button class="day-choice${selected ? " is-selected" : ""}" type="button"
            data-select-date="${escapeAttribute(date)}" aria-pressed="${selected}"
            aria-label="${escapeAttribute(`${formatSlotDay(date)}, ${formatSlotDate(date)}, ${count} horarios disponibles`)}">
            <span>${escapeHtml(weekday)}</span><strong>${escapeHtml(dayNumber)}</strong>
            <span class="day-choice__dot${count ? " has-slots" : ""}" aria-hidden="true"></span>
          </button>
        `;
      }).join("")}
    </div>
  `;

  const label = document.querySelector("[data-selected-date]");
  if (label) label.textContent = `${formatSlotDay(selectedDate)} ${formatSlotDate(selectedDate)}`;
  const daySlots = document.querySelector("[data-selected-slots]");
  if (daySlots) daySlots.innerHTML = renderSlotsForDate(selectedDate);
}

function renderDesktopWeek() {
  const week = document.querySelector("[data-week-view]");
  if (!week) return;
  const weekDates = visibleDates.slice(weekStartIndex, weekStartIndex + 7);
  week.innerHTML = weekDates.map((date) => {
    const weekday = new Intl.DateTimeFormat("es-PE", {
      timeZone: "UTC",
      weekday: "short"
    }).format(new Date(`${date}T12:00:00Z`)).replace(".", "");
    const dayNumber = new Intl.DateTimeFormat("es-PE", {
      timeZone: "UTC",
      day: "numeric"
    }).format(new Date(`${date}T12:00:00Z`));
    const active = date === selectedDate;
    return `
      <article class="week-day${active ? " week-day--selected" : ""}">
        <button class="week-day__heading" type="button" data-select-date="${escapeAttribute(date)}" aria-pressed="${active}">
          <span>${escapeHtml(weekday)}</span><strong>${escapeHtml(dayNumber)}</strong>
        </button>
        ${renderSlotsForDate(date)}
      </article>
    `;
  }).join("");

  const previous = document.querySelector("[data-week-previous]");
  const next = document.querySelector("[data-week-next]");
  if (previous) previous.disabled = weekStartIndex === 0;
  if (next) next.disabled = weekStartIndex + 7 >= visibleDates.length;
  const label = document.querySelector("[data-week-label]");
  if (label && weekDates.length) {
    label.textContent = `${formatSlotDay(weekDates[0])} ${formatSlotDate(weekDates[0])} — ${formatSlotDay(weekDates[weekDates.length - 1])} ${formatSlotDate(weekDates[weekDates.length - 1])}`;
  }
}

function captureCalendarFocus(element) {
  const view = element.closest(".calendar-mobile") ? ".calendar-mobile" : ".calendar-desktop";
  if (element.matches("[data-select-date]")) {
    return { type: "date", view, date: element.dataset.selectDate };
  }
  if (element.matches("[data-slot-date]")) {
    return {
      type: "slot",
      view,
      date: element.dataset.slotDate,
      time: element.dataset.slotTime
    };
  }
  if (element.matches("[data-week-previous]")) return { type: "week", view, direction: "previous" };
  if (element.matches("[data-week-next]")) return { type: "week", view, direction: "next" };
  return null;
}

function restoreCalendarFocus(widget, focusState) {
  if (!focusState) return;

  let target;
  if (focusState.type === "date") {
    target = Array.from(widget.querySelectorAll(`${focusState.view} [data-select-date]`))
      .find((button) => button.dataset.selectDate === focusState.date);
  } else if (focusState.type === "slot") {
    target = Array.from(widget.querySelectorAll(`${focusState.view} [data-slot-date]`))
      .find((button) => (
        button.dataset.slotDate === focusState.date
        && button.dataset.slotTime === focusState.time
      ));
  } else if (focusState.type === "week") {
    target = widget.querySelector(`[data-week-${focusState.direction}]`);
  }

  if (!target || target.disabled) {
    const fallbackSelector = focusState.view === ".calendar-mobile"
      ? '.calendar-mobile [data-select-date][aria-pressed="true"]'
      : '.calendar-desktop .week-day__heading[aria-pressed="true"]';
    target = widget.querySelector(fallbackSelector);
  }
  if (target) target.focus({ preventScroll: true });
}

function renderCalendar(focusState = null) {
  const widget = document.querySelector("[data-calendar-widget]");
  if (!widget) return;
  const activeControl = widget.contains(document.activeElement) ? document.activeElement : null;
  const focusToRestore = focusState || (activeControl ? captureCalendarFocus(activeControl) : null);
  widget.innerHTML = `
    <div class="calendar-mobile">
      <div data-day-picker></div>
      <div class="selected-day">
        <h3 data-selected-date></h3>
        <div data-selected-slots></div>
      </div>
    </div>
    <div class="calendar-desktop">
      <div class="week-controls">
        <button class="week-controls__button" type="button" data-week-previous aria-label="${escapeAttribute(site.calendario.semanaAnterior)}">‹</button>
        <p data-week-label></p>
        <button class="week-controls__button" type="button" data-week-next aria-label="${escapeAttribute(site.calendario.semanaSiguiente)}">›</button>
      </div>
      <div class="week-view" data-week-view></div>
    </div>
  `;
  renderMobileDayPicker();
  renderDesktopWeek();
  renderedSlotSignature = getVisibleSlotSignature();
  if (!widget.dataset.handlersAttached) {
    attachCalendarHandlers();
    widget.dataset.handlersAttached = "true";
  }
  restoreCalendarFocus(widget, focusToRestore);
}

function getVisibleSlotSignature() {
  return currentSlots
    .filter((slot) => visibleDates.includes(slot.fecha) && !isPastSlot(slot))
    .map((slot) => `${slot.fecha}:${slot.hora}:${slot.estado}`)
    .join("|");
}

function getEventSignature() {
  return eventsData.eventos
    .map((event) => `${event.id}:${new Date(event.fechaHora).getTime() <= Date.now() ? "past" : "upcoming"}`)
    .join("|");
}

function refreshTimeSensitiveSections() {
  renderCountdowns();
  const dateWindowChanged = updateVisibleDateWindow();

  const eventSignature = getEventSignature();
  if (eventSignature !== renderedEventSignature) {
    const ribbon = document.querySelector("[data-event-ribbon]");
    const eventSection = document.querySelector("#eventos");
    if (ribbon) ribbon.innerHTML = renderEventRibbon();
    if (eventSection) eventSection.outerHTML = renderEvents();
    renderedEventSignature = eventSignature;
  }

  if (dateWindowChanged || getVisibleSlotSignature() !== renderedSlotSignature) {
    renderCalendar();
  }
}

function attachCalendarHandlers() {
  const widget = document.querySelector("[data-calendar-widget]");
  widget.addEventListener("click", (event) => {
    const dateButton = event.target.closest("[data-select-date]");
    if (dateButton) {
      const focusState = captureCalendarFocus(dateButton);
      selectedDate = dateButton.dataset.selectDate;
      const selectedIndex = visibleDates.indexOf(selectedDate);
      if (selectedIndex >= 0) weekStartIndex = Math.floor(selectedIndex / 7) * 7;
      renderCalendar(focusState);
      return;
    }

    const slotButton = event.target.closest("[data-slot-date]");
    if (slotButton && isAdminMode) {
      toggleSlot(
        slotButton.dataset.slotDate,
        slotButton.dataset.slotTime,
        captureCalendarFocus(slotButton)
      );
    }

    if (event.target.closest("[data-week-previous]")) {
      const focusState = captureCalendarFocus(event.target.closest("[data-week-previous]"));
      weekStartIndex = Math.max(0, weekStartIndex - 7);
      selectedDate = visibleDates[weekStartIndex];
      renderCalendar(focusState);
    }

    if (event.target.closest("[data-week-next]")) {
      const focusState = captureCalendarFocus(event.target.closest("[data-week-next]"));
      weekStartIndex = Math.min(visibleDates.length - 1, weekStartIndex + 7);
      selectedDate = visibleDates[weekStartIndex];
      renderCalendar(focusState);
    }
  });

  const reset = document.querySelector("[data-reset-slots]");
  if (reset) {
    reset.addEventListener("click", resetSlots);
  }
}

function toggleSlot(date, time, focusState = null) {
  const nextSlots = currentSlots.map((slot) => (
    slot.fecha === date && slot.hora === time
      ? { ...slot, estado: slot.estado === "libre" ? "ocupado" : "libre" }
      : slot
  ));

  try {
    window.localStorage.setItem(slotStorageKey, JSON.stringify(nextSlots));
    currentSlots = nextSlots;
    storageNotice = "";
    updateCalendarStatus();
    renderCalendar(focusState);
  } catch (error) {
    console.error("No se pudo guardar el cambio de disponibilidad.", error);
    storageNotice = site.calendario.avisoGuardado;
    updateCalendarStatus();
  }
}

function resetSlots() {
  try {
    window.localStorage.removeItem(slotStorageKey);
    currentSlots = originalSlots.map((slot) => ({ ...slot }));
    storageNotice = "";
    updateCalendarStatus();
    renderCalendar();
  } catch (error) {
    console.error("No se pudieron restablecer los horarios de demostración.", error);
    storageNotice = site.calendario.avisoGuardado;
    updateCalendarStatus();
  }
}

function updateCalendarStatus() {
  const status = document.querySelector("[data-calendar-status]");
  if (status) status.textContent = storageNotice;
}

function initializeSchedule() {
  originalSlots = schedule.slots.map((slot) => ({ ...slot }));
  currentSlots = originalSlots.map((slot) => ({ ...slot }));
  loadSavedSlots();

  visibleDates = [];
  selectedDate = "";
  weekStartIndex = 0;
  updateVisibleDateWindow();
}

function updateVisibleDateWindow() {
  const nextDates = getVisibleDates(getLimaToday(), schedule.semanasVisibles * 7);
  if (nextDates[0] === visibleDates[0]) return false;

  visibleDates = nextDates;
  if (!visibleDates.includes(selectedDate)) {
    const firstDateWithSlots = visibleDates.find((date) => getSlotsForDate(date).length);
    selectedDate = firstDateWithSlots || visibleDates[0];
  }
  const selectedIndex = visibleDates.indexOf(selectedDate);
  weekStartIndex = Math.floor(selectedIndex / 7) * 7;
  return true;
}

function renderPageAndInteractions() {
  renderPage();
  initializeFloatingWhatsapp();
  renderCountdowns();
  initializeSchedule();
  renderCalendar();
  renderedEventSignature = getEventSignature();
  window.setInterval(refreshTimeSensitiveSections, 60_000);
}

function initializeFloatingWhatsapp() {
  const floatingWhatsapp = document.querySelector(".whatsapp-float");
  const hero = document.querySelector(".hero");
  if (!floatingWhatsapp || !hero) return;
  if (!("IntersectionObserver" in window)) {
    floatingWhatsapp.classList.add("is-visible");
    return;
  }

  const observer = new IntersectionObserver(([entry]) => {
    floatingWhatsapp.classList.toggle("is-visible", !entry.isIntersecting);
  }, { threshold: 0.05 });
  observer.observe(hero);
}

async function loadConfiguration() {
  const paths = ["config/site.json", "config/eventos.json", "config/horarios.json"];
  const responses = await Promise.all(paths.map((path) => fetch(path)));
  const failed = responses.find((response) => !response.ok);
  if (failed) throw new Error(`No se pudo cargar ${failed.url}: ${failed.status}`);
  [site, eventsData, schedule] = await Promise.all(responses.map((response) => response.json()));
  renderPageAndInteractions();
  app.setAttribute("aria-busy", "false");
}

loadConfiguration().catch((error) => {
  console.error("No se pudo iniciar Limeña Soy.", error);
  app.setAttribute("aria-busy", "false");
  app.innerHTML = `
    <main class="load-error">
      <h1>Limeña Soy · Escuela de Danza</h1>
      <p>No pudimos cargar la información. Revisa los archivos de configuración e inténtalo de nuevo desde un servidor web.</p>
    </main>
  `;
});
