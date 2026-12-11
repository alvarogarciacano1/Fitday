/* FitDay 1.0 — aplicación estática, sin dependencias externas.
   Los datos se guardan en localStorage del navegador. */
(() => {
  'use strict';

  const STORAGE_KEY = 'fitday-local-v1';
  const DEFAULT_THRESHOLDS = [40, 90, 105, 120, 130]; // referencia de demostración para Press banca, e1RM estimado en kg
  const RANKS = [
    { name: 'Novato', color: '#91a5a0', icon: '☆' },
    { name: 'Normal', color: '#b7f36b', icon: '★' },
    { name: 'Fuerte', color: '#77b7f7', icon: '✦' },
    { name: 'Élite', color: '#c3a0f4', icon: '✧' },
    { name: 'Supremo', color: '#f0c46d', icon: '✪' },
    { name: 'Dios', color: '#ffda70', icon: '♛' }
  ];
  const EXERCISE_CATALOG = [
    'Press banca', 'Press inclinado con mancuernas', 'Aperturas', 'Remo con barra',
    'Jalón al pecho', 'Press militar', 'Elevaciones laterales', 'Sentadilla',
    'Peso muerto rumano', 'Prensa', 'Curl de bíceps', 'Extensión de tríceps',
    'Fondos', 'Dominadas', 'Hip thrust', 'Gemelos'
  ];
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

  function localDateString(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  function dateFromString(value) {
    return new Date(`${value || localDateString()}T12:00:00`);
  }
  function mondayOf(date) {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const offset = (d.getDay() + 6) % 7;
    d.setDate(d.getDate() - offset);
    d.setHours(0, 0, 0, 0);
    return d;
  }
  function formatDate(value, options = { day: 'numeric', month: 'short' }) {
    return dateFromString(value).toLocaleDateString('es-ES', options);
  }
  function todayLong() {
    return new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  }
  function formatMinutes(minutes) {
    const n = Math.max(0, Math.round(Number(minutes) || 0));
    const h = Math.floor(n / 60);
    const m = n % 60;
    return h ? `${h} h ${m} min` : `${m} min`;
  }
  function makeInitialState() {
    const today = localDateString();
    return {
      profile: { name: 'Deportista' },
      goals: { weeklyMinutes: 150, weeklySessions: 4 },
      routines: [
        {
          id: 'routine-torso-pierna', name: 'Torso / Pierna · 4 días',
          days: [
            { id: 'tp-day-1', name: 'Día 1 · Torso A', exercises: ['Press banca', 'Remo con barra', 'Press militar', 'Jalón al pecho'] },
            { id: 'tp-day-2', name: 'Día 2 · Pierna A', exercises: ['Sentadilla', 'Peso muerto rumano', 'Prensa', 'Gemelos'] },
            { id: 'tp-day-3', name: 'Día 3 · Torso B', exercises: ['Press inclinado con mancuernas', 'Dominadas', 'Elevaciones laterales', 'Curl de bíceps'] },
            { id: 'tp-day-4', name: 'Día 4 · Pierna B', exercises: ['Hip thrust', 'Prensa', 'Curl de bíceps', 'Gemelos'] }
          ]
        },
        {
          id: 'routine-ppl', name: 'Push / Pull / Legs',
          days: [
            { id: 'ppl-1', name: 'Push · Empuje', exercises: ['Press banca', 'Press militar', 'Aperturas', 'Extensión de tríceps'] },
            { id: 'ppl-2', name: 'Pull · Tirón', exercises: ['Remo con barra', 'Jalón al pecho', 'Curl de bíceps'] },
            { id: 'ppl-3', name: 'Legs · Pierna', exercises: ['Sentadilla', 'Peso muerto rumano', 'Prensa', 'Gemelos'] }
          ]
        }
      ],
      sessions: [
        {
          id: 'demo-session', date: today, title: 'Entrenamiento de ejemplo', duration: 55, isDemo: true,
          entries: [
            { name: 'Press banca', sets: [{ weight: 60, reps: 6 }, { weight: 60, reps: 6 }, { weight: 60, reps: 5 }] },
            { name: 'Remo con barra', sets: [{ weight: 45, reps: 10 }, { weight: 45, reps: 9 }, { weight: 45, reps: 8 }] }
          ]
        }
      ],
      rankThresholds: { 'Press banca': [...DEFAULT_THRESHOLDS] },
      exercisePlans: {}
    };
  }

  function normalizeState(raw) {
    const base = makeInitialState();
    if (!raw || typeof raw !== 'object') return base;
    return {
      profile: { ...base.profile, ...(raw.profile || {}) },
      goals: { ...base.goals, ...(raw.goals || {}) },
      routines: Array.isArray(raw.routines) ? raw.routines : base.routines,
      sessions: Array.isArray(raw.sessions) ? raw.sessions : [],
      rankThresholds: { ...base.rankThresholds, ...(raw.rankThresholds || {}) },
      exercisePlans: { ...(raw.exercisePlans || {}) }
    };
  }
  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? normalizeState(JSON.parse(saved)) : makeInitialState();
    } catch (error) {
      console.warn('No se pudieron leer los datos guardados; se inicia una copia nueva.', error);
      return makeInitialState();
    }
  }

  let state = loadState();
  let activeTab = 'home';
  let selectedRoutineId = state.routines[0]?.id || null;
  let draft = null;
  let timer = { total: 25 * 60, remaining: 25 * 60, running: false, interval: null, endsAt: null };
  let progressRange = 'week';
  let progressExercise = '';
  let toastTimer = null;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error('No se pudieron guardar los datos.', error);
      showToast('No se pudieron guardar los datos en este navegador.', 'error');
    }
    $('#routine-count').textContent = state.routines.length;
  }

  function showToast(message, type = 'success') {
    const region = $('#toast-region');
    const toast = document.createElement('div');
    toast.className = `toast ${type === 'error' ? 'error' : ''}`;
    toast.textContent = message;
    region.appendChild(toast);
    window.setTimeout(() => toast.remove(), 3400);
  }

  function setTab(tab) {
    activeTab = tab;
    $('#sidebar').classList.remove('open');
    $('#mobile-menu').setAttribute('aria-expanded', 'false');
    $('#mobile-menu').setAttribute('aria-label', 'Abrir menú');
    const titleMap = { home: 'Inicio', routines: 'Rutinas', train: 'Entrenar', goals: 'Objetivos', progress: 'Mi progreso', timer: 'Temporizador' };
    $('#page-title').textContent = titleMap[tab] || 'FitDay';
    $('#top-date').textContent = tab === 'home' ? 'TU ESPACIO DE ENTRENAMIENTO' : 'ENTRENA · REGISTRA · PROGRESA';
    $$('.nav-link, .mobile-nav-link').forEach((item) => {
      const current = item.dataset.tab === tab;
      item.classList.toggle('active', current);
      if (current) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    });
    render();
  }

  function getCurrentWeekSessions() {
    const start = mondayOf(new Date());
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    return state.sessions.filter((session) => {
      const date = dateFromString(session.date);
      return !session.isDemo && date >= start && date < end;
    });
  }
  function getSessionsInRange(range) {
    const now = new Date();
    if (range === 'all') return [...state.sessions];
    const start = range === 'week' ? mondayOf(now) : new Date(now.getFullYear(), now.getMonth(), 1);
    return state.sessions.filter((session) => dateFromString(session.date) >= start);
  }
  function getTotalMinutes(sessions) {
    return sessions.reduce((sum, session) => sum + (Number(session.duration) || 0), 0);
  }
  function getSessionCount(sessions) { return sessions.length; }
  function sessionTime(session) {
    const timestamp = session.createdAt ? Date.parse(session.createdAt) : NaN;
    if (Number.isFinite(timestamp)) return timestamp;
    // Legacy/demo sessions only have a calendar date; treat them as the start of that day
    // so a real session saved later on the same day always takes precedence.
    const fallback = dateFromString(session.date);
    fallback.setHours(0, 0, 0, 0);
    return fallback.getTime();
  }
  function newestFirst(a, b) {
    return sessionTime(b) - sessionTime(a);
  }
  function exercisePlanKey(routineId, dayId, exerciseName) {
    return `${routineId}::${dayId}::${String(exerciseName).trim().toLocaleLowerCase()}`;
  }
  function getExercisePlan(routineId, dayId, exerciseName) {
    const saved = state.exercisePlans[exercisePlanKey(routineId, dayId, exerciseName)] || {};
    return {
      sets: Math.min(12, Math.max(1, Number(saved.sets) || 3)),
      repRange: String(saved.repRange || '8-12'),
      restSeconds: Math.min(600, Math.max(0, Number(saved.restSeconds ?? 90)))
    };
  }
  function trainingVolume(sessions) {
    return sessions.reduce((sum, session) => sum + (session.entries || []).reduce((entrySum, entry) =>
      entrySum + (entry.sets || []).reduce((setSum, set) => setSum + (Number(set.weight) || 0) * (Number(set.reps) || 0), 0), 0), 0);
  }
  function getLastEntry(exerciseName) {
    const sorted = [...state.sessions].sort(newestFirst);
    for (const session of sorted) {
      const entry = (session.entries || []).find((item) => item.name.toLowerCase() === exerciseName.toLowerCase());
      if (entry) return { ...entry, date: session.date, sessionTitle: session.title };
    }
    return null;
  }
  function estimatedOneRepMax(set) {
    const weight = Number(set.weight);
    const reps = Number(set.reps);
    if (!Number.isFinite(weight) || !Number.isFinite(reps) || reps <= 0 || reps > 10 || weight <= 0) return 0;
    return weight * (1 + reps / 30);
  }
  function bestSet(sets = []) {
    return sets.reduce((best, set) => estimatedOneRepMax(set) > estimatedOneRepMax(best || {}) ? set : best, null);
  }
  function thresholdsFor(exerciseName) {
    const values = state.rankThresholds[exerciseName];
    return Array.isArray(values) && values.length === 5 ? values.map(Number) : null;
  }
  function rankFor(exerciseName, sets = []) {
    const best = bestSet(sets);
    const e1rm = estimatedOneRepMax(best || {});
    const limits = thresholdsFor(exerciseName);
    if (!limits) return { name: 'Por configurar', color: '#91a5a0', icon: '⚙', index: -1, e1rm, best, limits: null, configured: false };
    if (!best) return { name: 'Sin calcular', color: '#91a5a0', icon: '·', index: -1, e1rm: 0, best: null, limits, configured: true };
    let index = 0;
    limits.forEach((limit) => { if (e1rm >= limit) index += 1; });
    return { ...RANKS[Math.min(index, RANKS.length - 1)], index, e1rm, best, limits, configured: true };
  }
  function bestHistoricalSet(exerciseName) {
    let best = null;
    state.sessions.filter((session) => !session.isDemo).forEach((session) => {
      (session.entries || []).forEach((entry) => {
        if (entry.name.toLowerCase() !== exerciseName.toLowerCase()) return;
        (entry.sets || []).forEach((set) => {
          if (estimatedOneRepMax(set) > estimatedOneRepMax(best || {})) best = set;
        });
      });
    });
    return best;
  }
  function formatSets(entry) {
    if (!entry?.sets?.length) return 'Sin registro anterior';
    const sets = entry.sets.map((set) => `${Number(set.weight)} kg × ${Number(set.reps)}`).join(' · ');
    return sets;
  }
  function weeklyMinutesByDay() {
    const start = mondayOf(new Date());
    const labels = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
    return labels.map((label, index) => {
      const d = new Date(start);
      d.setDate(start.getDate() + index);
      const key = localDateString(d);
      const minutes = getCurrentWeekSessions().filter((session) => session.date === key).reduce((sum, session) => sum + (Number(session.duration) || 0), 0);
      return { label, minutes };
    });
  }
  function percent(value, goal) { return goal > 0 ? Math.min(100, Math.round((value / goal) * 100)) : 0; }

  function renderChart(items) {
    const max = Math.max(1, ...items.map((item) => item.minutes));
    return `<div class="week-chart">${items.map((item) => `
      <div class="chart-column"><div class="chart-bar-wrap"><div class="chart-bar" style="height:${Math.max(3, (item.minutes / max) * 100)}%" title="${item.minutes} minutos"></div></div><span class="chart-label">${item.label}</span></div>
    `).join('')}</div>`;
  }
  function statCard(label, value, caption, icon, fill = null) {
    return `<article class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon">${icon}</span></div><div class="stat-value">${value}</div><div class="stat-sub">${caption}</div>${fill !== null ? `<div class="progress-track"><div class="progress-fill" style="width:${fill}%"></div></div>` : ''}</article>`;
  }

  function renderHome() {
    const week = getCurrentWeekSessions();
    const minutes = getTotalMinutes(week);
    const sessions = getSessionCount(week);
    const volume = trainingVolume(week);
    const recent = [...state.sessions].sort(newestFirst)[0];
    const minutePct = percent(minutes, state.goals.weeklyMinutes);
    const sessionPct = percent(sessions, state.goals.weeklySessions);
    const chart = weeklyMinutesByDay();
    const routine = state.routines[0];
    return `
      <section class="hero">
        <div class="hero-content">
          <p class="hero-kicker"><span class="live-dot"></span> TU PROGRESO EMPIEZA AQUÍ</p>
          <h2>¡Hola, ${esc(state.profile.name || 'deportista')}!<br><span>Hoy es un buen día para superarte.</span></h2>
          <p>Organiza tus sesiones, apunta cada repetición y comprueba cómo mejoras entrenamiento a entrenamiento.</p>
          <div class="hero-actions"><button class="button primary" data-action="start-manual">＋ Registrar entrenamiento</button><button class="button secondary" data-tab="routines">Ver mis rutinas&nbsp; ↗</button></div>
        </div>
      </section>
      <section class="grid stats-grid">
        ${statCard('TIEMPO ESTA SEMANA', formatMinutes(minutes), `<strong>${minutePct}%</strong> de ${state.goals.weeklyMinutes} min objetivo`, '◷', minutePct)}
        ${statCard('ENTRENAMIENTOS', sessions, `<strong>${sessionPct}%</strong> de ${state.goals.weeklySessions} sesiones`, '✚', sessionPct)}
        ${statCard('RUTINAS CREADAS', state.routines.length, 'Planes para organizar tu semana', '▦')}
        ${statCard('EJERCICIOS REGISTRADOS', new Set(state.sessions.filter((s) => !s.isDemo).flatMap((s) => (s.entries || []).map((e) => e.name))).size, 'Movimientos con historial', '↗')}
        ${statCard('VOLUMEN SEMANAL', `${Math.round(volume).toLocaleString('es-ES')} kg`, 'Peso × repeticiones anotados', '⬆')}
      </section>
      <div class="grid two" style="margin-top:16px">
        <section class="panel"><div class="panel-head"><div><h3>Tu actividad semanal</h3><p>Minutos de entrenamiento por día</p></div><span class="tag lime">ESTA SEMANA</span></div>${renderChart(chart)}<div class="divider"></div><div class="form-row" style="justify-content:space-between"><span class="tiny-note">Objetivo semanal</span><strong style="font-size:11px;color:var(--lime)">${minutes} / ${state.goals.weeklyMinutes} min</strong></div><div class="progress-track"><div class="progress-fill" style="width:${minutePct}%"></div></div></section>
        <section class="panel"><div class="panel-head"><div><h3>Último entrenamiento</h3><p>Tu actividad más reciente</p></div><button class="text-link" data-tab="progress">Ver historial ↗</button></div>
          ${recent ? `<div class="quick-list"><div class="quick-row"><div class="quick-emoji">✦</div><div class="quick-row-main"><strong>${esc(recent.title)}</strong><small>${formatDate(recent.date, { day: 'numeric', month: 'long' })} · ${formatMinutes(recent.duration)}</small></div><span class="quick-meta">${recent.entries.length} ejercicios</span></div></div>${recent.isDemo ? '<p class="tiny-note" style="margin:10px 0 0">Registro de ejemplo incluido para mostrar cómo funciona el historial. Puedes eliminarlo en Mi progreso.</p>' : ''}` : `<div class="empty-state"><div class="empty-icon">◷</div><h3>Aún no hay entrenamientos</h3><p>Cuando guardes tu primera sesión, aparecerá aquí.</p><button class="button primary small" data-action="start-manual">Registrar primera sesión</button></div>`}
          <div class="divider"></div><div class="form-row" style="justify-content:space-between"><span class="tiny-note">Rutina destacada</span><button class="text-link" data-action="open-routine" data-id="${routine?.id || ''}">Abrir rutina ↗</button></div><strong style="font-size:12px">${esc(routine?.name || 'Crea tu primera rutina')}</strong>
        </section>
      </div>
      <div class="section-head"><div><h2>Empieza por aquí</h2><p>Accesos rápidos a tus herramientas</p></div></div>
      <div class="grid three">
        <button class="panel quick-row" style="text-align:left;border-style:solid" data-tab="routines"><span class="quick-emoji">▦</span><span class="quick-row-main"><strong>Crear una rutina</strong><small>Organiza ejercicios por días</small></span><span class="quick-meta">↗</span></button>
        <button class="panel quick-row" style="text-align:left;border-style:solid" data-tab="goals"><span class="quick-emoji">◎</span><span class="quick-row-main"><strong>Definir objetivos</strong><small>Marca tus metas semanales</small></span><span class="quick-meta">↗</span></button>
        <button class="panel quick-row" style="text-align:left;border-style:solid" data-tab="timer"><span class="quick-emoji">◷</span><span class="quick-row-main"><strong>Usar temporizador</strong><small>Controla tu tiempo de descanso</small></span><span class="quick-meta">↗</span></button>
      </div>`;
  }

  function renderRoutines() {
    const selected = state.routines.find((routine) => routine.id === selectedRoutineId) || state.routines[0] || null;
    if (selected) selectedRoutineId = selected.id;
    const cards = state.routines.map((routine, index) => `
      <article class="routine-card">
        <div class="routine-visual"><span>${index === 0 ? 'PLAN DE ENTRENAMIENTO' : 'RUTINA PERSONALIZADA'}</span></div>
        <div><h3>${esc(routine.name)}</h3><p>${routine.days.length} días · ${routine.days.reduce((n, d) => n + d.exercises.length, 0)} ejercicios planificados</p></div>
        <div class="routine-days">${routine.days.slice(0, 6).map((day) => `<span class="day-pill">${esc(day.name.split('·')[0].trim())}</span>`).join('')}</div>
        <div class="routine-actions">
          <button class="button ${routine.id === selected?.id ? 'primary' : 'secondary'} small" data-action="open-routine" data-id="${routine.id}">Abrir rutina</button>
          <button class="button ghost small" data-action="duplicate-routine" data-id="${routine.id}">Duplicar</button>
          <button class="button ghost small" data-action="delete-routine" data-id="${routine.id}">Eliminar</button>
        </div>
      </article>`).join('');
    const detail = selected ? `
      <section class="routine-detail panel">
        <div class="routine-detail-head">
          <div><p class="eyebrow">PLAN SELECCIONADO</p><h3>${esc(selected.name)}</h3><p>Configura las series, el rango de repeticiones y el descanso de cada ejercicio antes de entrenar.</p></div>
          <div class="routine-actions"><button class="button secondary small" data-action="rename-routine" data-id="${selected.id}">Editar nombre</button><button class="button secondary small" data-action="add-day" data-id="${selected.id}">＋ Añadir día</button></div>
        </div>
        <div class="day-grid">${selected.days.map((day) => `
          <article class="day-card">
            <div class="day-card-head"><div><h4>${esc(day.name)}</h4><small>${day.exercises.length} ejercicios · ${day.exercises.reduce((total, ex) => total + getExercisePlan(selected.id, day.id, ex).sets, 0)} series planificadas</small></div><div class="day-heading-actions"><span class="tag lime">DÍA DE RUTINA</span><button class="text-link" title="Editar nombre del día" data-action="rename-day" data-routine="${selected.id}" data-day="${day.id}">Editar</button><button class="text-link" title="Duplicar día" data-action="duplicate-day" data-routine="${selected.id}" data-day="${day.id}">Duplicar</button></div></div>
            <div class="exercise-list">${day.exercises.length ? day.exercises.map((exercise, exerciseIndex) => {
              const plan = getExercisePlan(selected.id, day.id, exercise);
              const last = getLastEntry(exercise);
              return `<div class="routine-exercise-row">
                <div class="routine-exercise-main"><strong>${esc(exercise)}</strong><small>${plan.sets} series · ${esc(plan.repRange)} reps · ${plan.restSeconds}s descanso · ${last ? 'con historial' : 'sin historial'}</small></div>
                <div class="routine-exercise-actions">
                  <button class="text-link" title="Subir ejercicio" data-action="move-day-exercise" data-routine="${selected.id}" data-day="${day.id}" data-exercise-index="${exerciseIndex}" data-direction="-1" ${exerciseIndex === 0 ? 'disabled' : ''}>↑</button>
                  <button class="text-link" title="Bajar ejercicio" data-action="move-day-exercise" data-routine="${selected.id}" data-day="${day.id}" data-exercise-index="${exerciseIndex}" data-direction="1" ${exerciseIndex === day.exercises.length - 1 ? 'disabled' : ''}>↓</button>
                  <button class="text-link" title="Configurar ejercicio" data-action="configure-exercise" data-routine="${selected.id}" data-day="${day.id}" data-exercise="${esc(exercise)}">Ajustar</button>
                  <button class="text-link danger-text" title="Quitar ejercicio" data-action="remove-day-exercise" data-routine="${selected.id}" data-day="${day.id}" data-exercise-index="${exerciseIndex}">×</button>
                </div>
              </div>`;
            }).join('') : '<div class="empty-state compact-empty"><p>Aún no hay ejercicios en este día. Añade el primero en el formulario inferior.</p></div>'}</div>
            <form class="routine-settings-form" data-form="add-day-exercise" data-routine="${selected.id}" data-day="${day.id}">
              <div class="field"><label>Ejercicio</label><input class="input" name="exercise" list="exercise-catalog-routines" placeholder="Ej. Press banca o sentadilla" maxlength="60" required></div>
              <div class="form-grid routine-plan-fields">
                <div class="field"><label>Series</label><input class="input" name="sets" type="number" min="1" max="12" value="3" required></div>
                <div class="field"><label>Repeticiones objetivo</label><input class="input" name="repRange" value="8-12" placeholder="8-12" maxlength="12" required></div>
                <div class="field"><label>Descanso (segundos)</label><input class="input" name="restSeconds" type="number" min="0" max="600" step="15" value="90" required></div>
              </div>
              <button class="button secondary small full" type="submit">＋ Añadir ejercicio al día</button>
            </form>
            <div class="day-card-foot">
              <button class="button primary small full" data-action="start-day" data-routine="${selected.id}" data-day="${day.id}" ${day.exercises.length ? '' : 'disabled'}>Empezar este entrenamiento →</button>
              <button class="button ghost small" data-action="delete-day" data-routine="${selected.id}" data-day="${day.id}">Eliminar día</button>
            </div>
          </article>`).join('')}</div>
      </section>` : `<section class="panel empty-state"><div class="empty-icon">▦</div><h3>Empieza creando tu primera rutina</h3><p>Crea un plan, añade días y define para cada ejercicio las series, las repeticiones y el descanso.</p></section>`;
    return `
      <div class="page-intro"><div><p class="eyebrow">PLANIFICACIÓN PERSONAL</p><h2>Rutinas de entrenamiento</h2><p>Diseña tus días de gimnasio y deja cada ejercicio preparado para la siguiente sesión.</p></div><button class="button primary" data-action="new-routine">＋ Crear rutina</button></div>
      <datalist id="exercise-catalog-routines">${EXERCISE_CATALOG.map((name) => `<option value="${esc(name)}"></option>`).join('')}</datalist>
      ${state.routines.length ? `<div class="routine-list">${cards}</div>` : ''}
      ${detail}
      <section class="panel routine-builder-tip"><div class="panel-head"><div><h3>Cómo organizar una buena rutina</h3><p>Deja la sesión preparada para no perder tiempo en el gimnasio.</p></div><span class="tag">FITDAY GUIDE</span></div><div class="grid three"><div><strong>01 · Elige el día</strong><p class="tiny-note">Por ejemplo, Torso A, Pierna o Empuje.</p></div><div><strong>02 · Configura el ejercicio</strong><p class="tiny-note">Define series, objetivo de repeticiones y descanso.</p></div><div><strong>03 · Registra el progreso</strong><p class="tiny-note">La próxima vez verás los kilos y repeticiones anteriores.</p></div></div></section>`;
  }

  function beginWorkout({ title, routineId = null, dayId = null, exercises = null }) {
    const names = exercises || ['Press banca'];
    draft = {
      title: title || 'Entrenamiento libre', routineId, dayId,
      duration: 45, notes: '', startedAt: Date.now(),
      exercises: names.map((name) => {
        const plan = routineId && dayId ? getExercisePlan(routineId, dayId, name) : { sets: 3, repRange: '8-12', restSeconds: 90 };
        return { id: uid(), name, targetReps: plan.repRange, restSeconds: plan.restSeconds, sets: Array.from({ length: plan.sets }, () => ({ weight: '', reps: '' })) };
      })
    };
    setTab('train');
  }
  function syncDraftFromDom() {
    if (!draft) return;
    const title = $('#workout-title');
    const duration = $('#workout-duration');
    if (title) draft.title = title.value.trim() || 'Entrenamiento';
    if (duration) draft.duration = Math.max(1, Number(duration.value) || 1);
    const sessionNotes = $('#workout-notes');
    if (sessionNotes) draft.notes = sessionNotes.value.trim();
    const cards = $$('.exercise-card[data-exercise-index]');
    cards.forEach((card) => {
      const index = Number(card.dataset.exerciseIndex);
      if (!draft.exercises[index]) return;
      draft.exercises[index].sets = $('.set-row', card).map((row) => ({
        weight: $('[data-set-weight]', row)?.value ?? '',
        reps: $('[data-set-reps]', row)?.value ?? ''
      }));
      const note = $('[data-exercise-note]', card);
      if (note) draft.exercises[index].note = note.value.trim();
    });
  }
  function renderExerciseCard(exercise, index) {
    const restSeconds = Number.isFinite(Number(exercise.restSeconds)) ? Number(exercise.restSeconds) : 90;
    const previous = getLastEntry(exercise.name);
    const rank = rankFor(exercise.name, exercise.sets.filter((set) => set.weight !== '' && set.reps !== ''));
    const sets = exercise.sets.map((set, setIndex) => `
      <div class="set-row"><span class="set-number">${String(setIndex + 1).padStart(2, '0')}</span><input class="input" inputmode="decimal" type="number" min="0" step="0.5" placeholder="kg" value="${esc(set.weight)}" data-set-weight aria-label="Peso de la serie ${setIndex + 1} de ${esc(exercise.name)}"><input class="input" inputmode="numeric" type="number" min="1" max="100" step="1" placeholder="reps" value="${esc(set.reps)}" data-set-reps aria-label="Repeticiones de la serie ${setIndex + 1} de ${esc(exercise.name)}"><button class="remove-set" type="button" title="Eliminar serie" data-action="remove-set" data-exercise-index="${index}" data-set-index="${setIndex}">×</button></div>`).join('');
    const previousText = previous ? `${esc(formatSets(previous))} <span>· ${formatDate(previous.date)}</span>` : 'Todavía no hay registros anteriores de este ejercicio.';
    const suggested = previous ? 'Intenta igualar o superar esas repeticiones con una técnica controlada. Cuando completes el rango previsto en todas las series, puedes probar un aumento pequeño.' : 'Guarda tus series de hoy. En la próxima sesión verás aquí el peso y las repeticiones que registraste.';
    const badgeText = !rank.configured ? '⚙ Configurar rango' : (rank.best ? `${rank.icon} ${rank.name}` : 'Sin calcular');
    return `<article class="exercise-card" data-exercise-index="${index}">
      <div class="exercise-card-head"><div><h3>${esc(exercise.name)}</h3><p>Objetivo: ${esc(exercise.targetReps || 'repeticiones libres')} reps · Descanso: ${restSeconds}s · Registra cada serie</p></div><span class="rank-badge" data-rank-badge style="color:${rank.color};border-color:${rank.color}55;background:${rank.color}12">${badgeText}</span></div>
      <div class="last-performance"><strong>La última vez:</strong> ${previousText}<br><span class="muted">Pulsa “Copiar última sesión” para rellenar las series como punto de partida.</span></div>
      <div class="sets-header"><span>SERIE</span><span>PESO (KG)</span><span>REPETICIONES</span><span></span></div>
      ${sets}
      <div class="exercise-card-foot"><button class="text-link" data-action="add-set" data-exercise-index="${index}">＋ Añadir serie</button><button class="button ghost small" data-action="copy-prev" data-exercise-index="${index}" ${previous ? '' : 'disabled'}>↺ Copiar última sesión</button><button class="button ghost small" data-action="timer-preset" data-seconds="${restSeconds}" data-open-timer="true">◷ Descanso ${restSeconds}s</button></div>
      <div class="recommendation">${suggested}</div>
      <div class="field exercise-note-field"><label for="exercise-note-${index}">Notas de este ejercicio (opcional)</label><textarea class="textarea" id="exercise-note-${index}" data-exercise-note rows="2" placeholder="Ej. Mantener técnica y controlar la bajada…">${esc(exercise.note || '')}</textarea></div>
      <div class="form-row" style="justify-content:flex-end;margin-top:8px"><button class="text-link" data-action="edit-ranks" data-exercise="${esc(exercise.name)}">Ajustar rangos de este ejercicio</button></div>
    </article>`;
  }
  function renderTrain() {
    if (!draft) {
      return `<div class="page-intro"><div><h2>Registra tu sesión</h2><p>Empieza desde una rutina o crea un entrenamiento libre. Cada serie cuenta.</p></div></div>
        <section class="panel" style="padding:28px;text-align:center;background:linear-gradient(145deg,#193127,#12221d)"><div class="empty-icon" style="font-size:34px">✚</div><h2 style="font-size:20px;margin:6px 0">¿Listo para entrenar?</h2><p class="muted" style="font-size:11px;max-width:430px;line-height:1.6;margin:0 auto 17px">Tus pesos y repeticiones quedarán guardados. La próxima vez que repitas el ejercicio podrás comparar tu resultado anterior.</p><button class="button primary" data-action="start-manual">＋ Empezar entrenamiento libre</button></section>
        <div class="section-head"><div><h2>Iniciar desde una rutina</h2><p>Elige el día que te toca entrenar</p></div><button class="text-link" data-tab="routines">Ver todas ↗</button></div>
        <div class="grid two">${state.routines.flatMap((r) => r.days.map((day) => `<article class="day-card"><div class="day-card-head"><div><h4>${esc(day.name)}</h4><small>${esc(r.name)} · ${day.exercises.length} ejercicios</small></div><span class="tag">RUTINA</span></div><button class="button primary small full" data-action="start-day" data-routine="${r.id}" data-day="${day.id}">Empezar sesión →</button></article>`)).slice(0, 4).join('')}</div>`;
    }
    const exercisesMarkup = draft.exercises.map((exercise, index) => renderExerciseCard(exercise, index)).join('');
    return `<div class="page-intro"><div><h2>Entrenamiento en curso</h2><p>Rellena el peso y las repeticiones de cada serie. Puedes añadir o quitar series.</p></div><span class="tag lime">SESIÓN ABIERTA</span></div>
      <div class="workout-layout">
        <div class="workout-main">
          <section class="panel"><div class="form-grid"><div class="field" style="margin:0"><label for="workout-title">Nombre del entrenamiento</label><input id="workout-title" class="input" value="${esc(draft.title)}" maxlength="60"></div><div class="field" style="margin:0"><label for="workout-duration">Duración (minutos)</label><input id="workout-duration" class="input" type="number" min="1" max="600" value="${Number(draft.duration) || 45}"></div></div><div class="field" style="margin:12px 0 0"><label for="workout-notes">Notas de la sesión (opcional)</label><textarea id="workout-notes" class="textarea" rows="2" placeholder="Cómo te has encontrado, energía, técnica, sensaciones…">${esc(draft.notes || '')}</textarea></div></section>
          ${exercisesMarkup || '<section class="panel empty-state"><h3>Añade un ejercicio</h3><p>Escribe el nombre del movimiento en el campo inferior.</p></section>'}
          <section class="panel"><div class="field" style="margin:0"><label for="new-workout-exercise">Añadir ejercicio a esta sesión</label><div class="form-row"><input id="new-workout-exercise" class="input" list="exercise-catalog" placeholder="Ej. Press banca"><datalist id="exercise-catalog">${EXERCISE_CATALOG.map((name) => `<option value="${esc(name)}"></option>`).join('')}</datalist><button class="button secondary" data-action="add-workout-exercise">Añadir</button></div></div></section>
          <div class="form-row" style="justify-content:flex-end;flex-wrap:wrap"><button class="button ghost" data-action="cancel-workout">Cancelar sesión</button><button class="button primary" data-action="save-workout">✓ Guardar entrenamiento</button></div>
        </div>
        <aside class="workout-side">
          <section class="workout-summary"><p class="eyebrow" style="color:#b7d88e">TU OBJETIVO</p><h3>Un paso más que la última vez</h3><p>Registra todas las series con honestidad. La comparación solo es útil si anotas los datos reales.</p><div class="big-number">${draft.exercises.length}<span style="font-size:11px;color:#c5d5c7;font-weight:600"> ejercicios</span></div></section>
          <section class="panel"><div class="panel-head"><div><h3>Rangos de fuerza</h3><p>Clasificación orientativa por ejercicio</p></div></div><div class="rank-scale">${RANKS.map((rank, index) => { const limits = thresholdsFor(draft.exercises[0]?.name || 'Press banca'); return `<div class="rank-scale-row"><span class="rank-dot" style="background:${rank.color}"></span><strong>${rank.name}</strong><small>${limits ? (index === 0 ? `< ${limits[0]} kg` : `≥ ${limits[index - 1]} kg`) : 'Por configurar'}</small></div>`; }).join('')}</div><p class="rank-explainer">Se calcula con una estimación de 1 repetición máxima (peso × (1 + repeticiones / 30)). Los límites son ejemplos editables, no estándares oficiales ni una valoración médica o deportiva.</p></section>
          <section class="panel"><h3 style="font-size:12px;margin:0 0 8px">Consejo FitDay</h3><p class="tiny-note" style="line-height:1.6;margin:0">Prioriza la técnica y el control del movimiento. No hace falta aumentar peso en todas las sesiones: también progresas al mejorar las repeticiones con buena ejecución.</p></section>
        </aside>
      </div>`;
  }

  function renderGoals() {
    const week = getCurrentWeekSessions();
    const minutes = getTotalMinutes(week);
    const sessions = week.length;
    const minutePct = percent(minutes, state.goals.weeklyMinutes);
    const sessionPct = percent(sessions, state.goals.weeklySessions);
    return `<div class="page-intro"><div><h2>Objetivos personales</h2><p>Define metas realistas y consulta cuánto has avanzado esta semana.</p></div><span class="tag lime">SEMANA ACTUAL</span></div>
      <div class="grid two">
        <article class="goal-card"><div class="goal-card-top"><h3>MINUTOS DE EJERCICIO</h3><span class="stat-icon">◷</span></div><div class="goal-value">${minutes}<span style="font-size:12px;color:#8da397;font-weight:600"> / ${state.goals.weeklyMinutes} min</span></div><div class="goal-caption">${minutePct}% de tu objetivo semanal</div><div class="goal-progress progress-track"><div class="progress-fill" style="width:${minutePct}%"></div></div></article>
        <article class="goal-card"><div class="goal-card-top"><h3>SESIONES COMPLETADAS</h3><span class="stat-icon">✚</span></div><div class="goal-value">${sessions}<span style="font-size:12px;color:#8da397;font-weight:600"> / ${state.goals.weeklySessions} sesiones</span></div><div class="goal-caption">${sessionPct}% de tu objetivo semanal</div><div class="goal-progress progress-track"><div class="progress-fill" style="width:${sessionPct}%"></div></div></article>
      </div>
      <section class="panel goal-next-step" style="margin-top:15px">
        <div class="goal-next-icon">◎</div><div><strong>${minutes >= state.goals.weeklyMinutes && sessions >= state.goals.weeklySessions ? 'Objetivos semanales completados' : 'Tu siguiente objetivo'}</strong>
        <p>${minutes >= state.goals.weeklyMinutes && sessions >= state.goals.weeklySessions ? 'Has alcanzado tus dos metas semanales. Mantén el hábito y prioriza la recuperación.' : `Te quedan ${Math.max(0, state.goals.weeklyMinutes - minutes)} minutos y ${Math.max(0, state.goals.weeklySessions - sessions)} sesiones para completar tus objetivos semanales.`}</p></div>
      </section>
      <section class="panel" style="margin-top:15px"><div class="panel-head"><div><h3>Personaliza tus metas</h3><p>Puedes cambiarlas cuando quieras; el progreso se recalcula automáticamente.</p></div><span class="tag">AJUSTABLE</span></div><form id="goals-form"><div class="goal-form"><div class="field"><label for="goal-minutes">Minutos de ejercicio por semana</label><input class="input" id="goal-minutes" name="minutes" type="number" min="1" max="10080" value="${state.goals.weeklyMinutes}" required><span class="field-hint">Ejemplo: 150 minutos semanales.</span></div><div class="field"><label for="goal-sessions">Entrenamientos por semana</label><input class="input" id="goal-sessions" name="sessions" type="number" min="1" max="14" value="${state.goals.weeklySessions}" required><span class="field-hint">Ejemplo: 3 o 4 sesiones semanales.</span></div></div><div class="form-actions"><button class="button primary" type="submit">Guardar objetivos</button></div></form></section>
      <section class="panel" style="margin-top:15px"><div class="panel-head"><div><h3>Tu semana</h3><p>Minutos registrados por día</p></div></div>${renderChart(weeklyMinutesByDay())}</section>`;
  }

  function renderExerciseTrend(exerciseName) {
    if (!exerciseName) return '<div class="empty-state"><h3>Aún no hay datos de ejercicios</h3><p>Guarda tu primer entrenamiento y aquí aparecerá la evolución de tus cargas.</p></div>';
    const points = state.sessions.filter((session) => !session.isDemo).sort((a, b) => sessionTime(a) - sessionTime(b)).map((session) => {
      const entry = (session.entries || []).find((item) => item.name.toLocaleLowerCase() === exerciseName.toLocaleLowerCase());
      if (!entry?.sets?.length) return null;
      const bestWeight = Math.max(...entry.sets.map((set) => Number(set.weight) || 0));
      const totalReps = entry.sets.reduce((sum, set) => sum + (Number(set.reps) || 0), 0);
      return { date: session.date, weight: bestWeight, totalReps };
    }).filter(Boolean);
    if (!points.length) return '<div class="empty-state compact-empty"><h3>Sin registros todavía</h3><p>Cuando guardes una sesión con este ejercicio, la gráfica mostrará el peso más alto utilizado.</p></div>';
    const width = 660, height = 220, left = 44, right = 22, top = 20, bottom = 38;
    const min = Math.min(0, ...points.map((point) => point.weight));
    const max = Math.max(1, ...points.map((point) => point.weight));
    const range = Math.max(1, max - min);
    const coords = points.map((point, index) => ({
      x: points.length === 1 ? width / 2 : left + index * (width - left - right) / (points.length - 1),
      y: height - bottom - ((point.weight - min) / range) * (height - top - bottom),
      ...point
    }));
    const path = coords.map((point, index) => `${index ? 'L' : 'M'} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(' ');
    return `<div class="trend-summary"><div><strong>${max.toLocaleString('es-ES')} kg</strong><small>Mayor peso registrado</small></div><div><strong>${points.length}</strong><small>Sesiones con este ejercicio</small></div><div><strong>${points[points.length - 1].totalReps}</strong><small>Repeticiones en la última sesión</small></div></div>
      <div class="trend-chart-wrap"><svg class="trend-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Evolución del peso de ${esc(exerciseName)}">
        ${[0,1,2,3].map((step) => { const y = top + step * (height - top - bottom) / 3; return `<line x1="${left}" y1="${y}" x2="${width-right}" y2="${y}" class="trend-gridline"/><text x="5" y="${y+4}" class="trend-axis-label">${(max - step * (max-min)/3).toFixed(0)} kg</text>`; }).join('')}
        <path d="${path}" class="trend-line"/>
        ${coords.map((point) => `<circle cx="${point.x}" cy="${point.y}" r="5" class="trend-point"><title>${formatDate(point.date)} · ${point.weight} kg</title></circle>`).join('')}
        ${coords.filter((point,index) => index===0 || index===coords.length-1 || index===Math.floor(coords.length/2)).map((point) => `<text x="${point.x}" y="${height-10}" text-anchor="middle" class="trend-axis-label">${esc(formatDate(point.date,{day:'2-digit',month:'short'}))}</text>`).join('')}
      </svg></div>`;
  }

  function renderProgress() {
    const sessions = getSessionsInRange(progressRange).sort(newestFirst);
    const realSessions = sessions.filter((session) => !session.isDemo);
    const totalMinutes = getTotalMinutes(realSessions);
    const allTimeRealSessions = state.sessions.filter((session) => !session.isDemo);
    const allNames = [...new Set(allTimeRealSessions.flatMap((session) => (session.entries || []).map((entry) => entry.name)))];
    if (!allNames.includes(progressExercise)) progressExercise = allNames[0] || '';
    const records = allNames.map((name) => {
      const best = bestHistoricalSet(name);
      const rank = rankFor(name, best ? [best] : []);
      return { name, best, rank };
    }).sort((a, b) => b.rank.e1rm - a.rank.e1rm);
    const history = sessions.length ? `<div class="history-list">${sessions.map((session) => {
      const liftCount = (session.entries || []).length;
      const sets = (session.entries || []).reduce((sum, entry) => sum + entry.sets.length, 0);
      return `<article class="history-item"><div class="history-date"><span>${dateFromString(session.date).toLocaleDateString('es-ES', { day: '2-digit' })}</span><span>${dateFromString(session.date).toLocaleDateString('es-ES', { month: 'short' }).toUpperCase()}</span></div><div class="history-main"><strong>${esc(session.title)} ${session.isDemo ? '<span class="tag">EJEMPLO</span>' : ''}</strong><small>${liftCount} ejercicios · ${sets} series · ${formatMinutes(session.duration)}</small>${session.notes ? `<p class="history-note">${esc(session.notes)}</p>` : ''}<details class="history-details"><summary>Ver series registradas</summary><div>${(session.entries || []).map((entry) => `<p><strong>${esc(entry.name)}:</strong> ${esc(formatSets(entry))}${entry.note ? `<br><span class="history-note">${esc(entry.note)}</span>` : ''}</p>`).join('')}</div></details></div><div class="history-value"><strong>${formatMinutes(session.duration)}</strong><button class="text-link danger-text" data-action="delete-session" data-id="${session.id}">Eliminar</button></div></article>`;
    }).join('')}</div>` : `<div class="empty-state"><div class="empty-icon">▥</div><h3>No hay sesiones en este periodo</h3><p>Cuando guardes un entrenamiento aparecerá aquí tu historial.</p><button class="button primary small" data-action="start-manual">Registrar entrenamiento</button></div>`;
    return `<div class="page-intro"><div><h2>Tu progreso, sesión a sesión</h2><p>Consulta tu historial, el tiempo dedicado y los mejores registros de cada ejercicio.</p></div><button class="button primary" data-action="start-manual">＋ Nuevo entrenamiento</button></div>
      <div class="grid stats-grid">
        ${statCard('SESIONES', realSessions.length, 'En el periodo seleccionado', '✚')}
        ${statCard('TIEMPO TOTAL', formatMinutes(totalMinutes), 'Entrenamiento acumulado', '◷')}
        ${statCard('EJERCICIOS', allNames.length, 'Con al menos un registro', '✦')}
        ${statCard('RUTINAS', state.routines.length, 'Planes guardados', '▦')}
      </div>
      <section class="panel exercise-progress-panel" style="margin-top:16px">
        <div class="panel-head"><div><h3>Evolución por ejercicio</h3><p>Compara el peso más alto que has utilizado en cada sesión.</p></div>
          <div class="field trend-select-field"><label for="progress-exercise">Ejercicio</label><select class="select" id="progress-exercise" ${allNames.length ? '' : 'disabled'}>${allNames.map((name) => `<option value="${esc(name)}" ${name === progressExercise ? 'selected' : ''}>${esc(name)}</option>`).join('')}</select></div>
        </div>
        ${renderExerciseTrend(progressExercise)}
      </section>
      <div class="grid two" style="margin-top:16px;align-items:start">
        <section class="panel"><div class="panel-head"><div><h3>Historial de entrenamientos</h3><p>Las sesiones más recientes aparecen primero.</p></div><div class="range-tabs"><button class="range-tab ${progressRange === 'week' ? 'active' : ''}" data-action="progress-range" data-range="week">Semana</button><button class="range-tab ${progressRange === 'month' ? 'active' : ''}" data-action="progress-range" data-range="month">Mes</button><button class="range-tab ${progressRange === 'all' ? 'active' : ''}" data-action="progress-range" data-range="all">Todo</button></div></div>${history}</section>
        <section class="panel"><div class="panel-head"><div><h3>Rangos de fuerza</h3><p>Ejemplo inicial de Press banca; cada ejercicio se ajusta aparte</p></div><span class="tag lime">e1RM</span></div>
          ${records.length ? `<div class="quick-list">${records.map((record) => `<div class="quick-row"><span class="quick-emoji" style="color:${record.rank.color}">${record.rank.icon}</span><div class="quick-row-main"><strong>${esc(record.name)}</strong><small>${record.best ? `${record.best.weight} kg × ${record.best.reps} reps · e1RM estimada ${record.rank.e1rm.toFixed(1)} kg` : 'Configura rangos o registra una serie de hasta 10 repeticiones'}</small></div><span class="rank-badge" style="color:${record.rank.color};border-color:${record.rank.color}55;background:${record.rank.color}12">${record.rank.name}</span></div>`).join('')}</div>` : '<div class="empty-state"><div class="empty-icon">★</div><h3>Tu primer rango te espera</h3><p>Registra ejercicios con peso y repeticiones para obtener una clasificación orientativa.</p></div>'}
          <div class="divider"></div><div class="rank-scale">${RANKS.map((rank, index) => `<div class="rank-scale-row"><span class="rank-dot" style="background:${rank.color}"></span><strong>${rank.name}</strong><small>${index === 0 ? 'Por debajo del primer límite' : `Desde ${DEFAULT_THRESHOLDS[index - 1]} kg e1RM`}</small></div>`).join('')}</div><p class="rank-explainer">Estos niveles son un juego de motivación. Los límites son editables por ejercicio y no comparan de forma justa a personas con distinto peso corporal, edad, sexo o experiencia.</p>
        </section>
      </div>`;
  }

  function renderTimer() {
    return `<div class="page-intro"><div><h2>Controla tus tiempos</h2><p>Usa el temporizador para medir tus descansos o una sesión de ejercicio.</p></div><span class="tag lime">ENFOQUE Y CONSTANCIA</span></div>
      <div class="timer-layout">
        <section class="panel timer-panel"><p class="eyebrow" style="color:var(--lime)">TEMPORIZADOR DE ENTRENAMIENTO</p><div class="timer-ring"><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="ring-bg" cx="100" cy="100" r="90"></circle><circle id="timer-ring-value" class="ring-value" cx="100" cy="100" r="90"></circle></svg><div><div class="timer-display" id="timer-display">${formatTimer(timer.remaining)}</div><div class="timer-unit">MINUTOS : SEGUNDOS</div></div></div>
          <div class="timer-presets"><button class="timer-preset ${timer.total === 60 ? 'active' : ''}" data-action="timer-preset" data-seconds="60">1 min</button><button class="timer-preset ${timer.total === 300 ? 'active' : ''}" data-action="timer-preset" data-seconds="300">5 min</button><button class="timer-preset ${timer.total === 900 ? 'active' : ''}" data-action="timer-preset" data-seconds="900">15 min</button><button class="timer-preset ${timer.total === 1500 ? 'active' : ''}" data-action="timer-preset" data-seconds="1500">25 min</button><button class="timer-preset ${timer.total === 2700 ? 'active' : ''}" data-action="timer-preset" data-seconds="2700">45 min</button></div>
          <div class="timer-controls"><button class="button primary" data-action="timer-toggle">${timer.running ? 'Ⅱ Pausar' : '▶ Iniciar'}</button><button class="button secondary" data-action="timer-reset">↺ Reiniciar</button></div>
          <form id="timer-custom-form" class="timer-custom-form"><label for="timer-custom-minutes">Tiempo personalizado</label><div class="form-row"><input class="input" id="timer-custom-minutes" name="minutes" type="number" min="0" max="180" value="${Math.floor(timer.total/60)}" required><span>min</span><input class="input" name="seconds" type="number" min="0" max="59" value="${timer.total%60}" required><span>seg</span><button class="button secondary small" type="submit">Aplicar</button></div></form>
          <p class="timer-help">Elige un tiempo, pulsa iniciar y deja que FitDay lleve la cuenta. El temporizador continúa aunque cambies de pantalla.</p>
        </section>
        <section class="panel"><div class="panel-head"><div><h3>Cómo aprovecharlo</h3><p>Ideas para organizar tus descansos</p></div></div><div class="quick-list"><div class="quick-row"><span class="quick-emoji">⚡</span><div class="quick-row-main"><strong>Descanso breve</strong><small>1–2 minutos entre series ligeras, según cómo te encuentres.</small></div><button class="text-link" data-action="timer-preset" data-seconds="60">1 min</button></div><div class="quick-row"><span class="quick-emoji">◷</span><div class="quick-row-main"><strong>Descanso largo</strong><small>3–5 minutos si necesitas recuperar más entre series exigentes.</small></div><button class="text-link" data-action="timer-preset" data-seconds="300">5 min</button></div><div class="quick-row"><span class="quick-emoji">◎</span><div class="quick-row-main"><strong>Trabajo por bloques</strong><small>15 o 25 minutos para una actividad continua o una rutina breve.</small></div><button class="text-link" data-action="timer-preset" data-seconds="1500">25 min</button></div></div><div class="divider"></div><p class="tiny-note" style="line-height:1.6">Los tiempos son orientativos. Ajusta el descanso a tu ejercicio, intensidad, técnica y sensaciones.</p></section>
      </div>`;
  }

  function formatTimer(seconds) {
    const n = Math.max(0, Math.floor(seconds));
    return `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
  }
  function updateTimerDom() {
    const display = $('#timer-display');
    const ring = $('#timer-ring-value');
    if (display) display.textContent = formatTimer(timer.remaining);
    if (ring) {
      const circumference = 2 * Math.PI * 90;
      const progress = timer.total > 0 ? timer.remaining / timer.total : 0;
      ring.style.strokeDasharray = `${circumference}`;
      ring.style.strokeDashoffset = `${circumference * (1 - progress)}`;
    }
    const toggle = $('[data-action="timer-toggle"]');
    if (toggle) toggle.textContent = timer.running ? 'Ⅱ Pausar' : '▶ Iniciar';
  }
  function stopTimer() {
    if (timer.interval) window.clearInterval(timer.interval);
    timer.interval = null;
    timer.running = false;
    timer.endsAt = null;
  }
  function startTimer() {
    if (timer.running) return;
    if (timer.remaining <= 0) timer.remaining = timer.total;
    timer.running = true;
    timer.endsAt = Date.now() + timer.remaining * 1000;
    timer.interval = window.setInterval(() => {
      // Use an absolute deadline: background-tab throttling must not make the timer drift.
      timer.remaining = Math.max(0, Math.ceil((timer.endsAt - Date.now()) / 1000));
      updateTimerDom();
      if (timer.remaining <= 0) {
        stopTimer();
        showToast('¡Tiempo terminado! Buen trabajo.', 'success');
        updateTimerDom();
      }
    }, 250);
    updateTimerDom();
  }
  function resetTimer() {
    stopTimer();
    timer.remaining = timer.total;
    updateTimerDom();
  }

  function updateExerciseRank(card) {
    const badge = $('[data-rank-badge]', card);
    if (!badge) return;
    const exerciseIndex = Number(card.dataset.exerciseIndex);
    const name = draft?.exercises?.[exerciseIndex]?.name;
    if (!name) return;
    const sets = $$('.set-row', card).map((row) => ({ weight: $('[data-set-weight]', row)?.value, reps: $('[data-set-reps]', row)?.value }))
      .filter((set) => String(set.weight).trim() !== '' && String(set.reps).trim() !== '');
    const rank = rankFor(name, sets);
    const label = !rank.configured ? '⚙ Configurar rango' : (rank.best ? `${rank.icon} ${rank.name}` : 'Sin calcular');
    badge.textContent = label;
    badge.style.color = rank.color;
    badge.style.borderColor = `${rank.color}55`;
    badge.style.background = `${rank.color}12`;
  }

  function render() {
    const content = $('#app-content');
    const renderers = { home: renderHome, routines: renderRoutines, train: renderTrain, goals: renderGoals, progress: renderProgress, timer: renderTimer };
    content.innerHTML = (renderers[activeTab] || renderHome)();
    $('#today-label').textContent = todayLong();
    $('#routine-count').textContent = state.routines.length;
    updateTimerDom();
  }

  function showModal(title, html) {
    $('#modal-title').textContent = title;
    $('#modal-body').innerHTML = html;
    $('#modal-backdrop').hidden = false;
    const focusable = $('input,textarea,select,button', $('#modal-body'));
    if (focusable) focusable.focus();
  }
  function closeModal() { $('#modal-backdrop').hidden = true; }

  function showNewRoutineModal() {
    showModal('Crear una rutina', `<form id="routine-form"><div class="field"><label for="routine-name">Nombre de la rutina</label><input id="routine-name" class="input" name="name" maxlength="60" placeholder="Ej. Torso / Pierna" required></div><div class="field"><label for="routine-days">Días de entrenamiento</label><textarea id="routine-days" class="textarea" name="days" placeholder="Lunes · Torso, Martes · Pierna, Jueves · Torso, Viernes · Pierna" required></textarea><span class="field-hint">Escribe los nombres separados por comas. Después podrás añadir ejercicios a cada día.</span></div><div class="form-actions"><button class="button ghost" type="button" data-action="close-modal">Cancelar</button><button class="button primary" type="submit">Crear rutina</button></div></form>`);
  }
  function showAddDayModal(routineId) {
    showModal('Añadir día a la rutina', `<form id="day-form" data-routine="${routineId}"><div class="field"><label for="day-name">Nombre del día</label><input id="day-name" class="input" name="name" placeholder="Ej. Miércoles · Espalda" maxlength="50" required></div><div class="form-actions"><button class="button ghost" type="button" data-action="close-modal">Cancelar</button><button class="button primary" type="submit">Añadir día</button></div></form>`);
  }
  function showRenameDayModal(routineId, dayId) {
    const routine = state.routines.find((item) => item.id === routineId);
    const day = routine?.days.find((item) => item.id === dayId);
    if (!day) return;
    showModal('Editar nombre del día', `<form id="rename-day-form" data-routine="${routine.id}" data-day="${day.id}">
      <div class="field"><label for="rename-day-name">Nombre del día</label><input class="input" id="rename-day-name" name="name" maxlength="50" value="${esc(day.name)}" required></div>
      <div class="form-actions"><button class="button ghost" type="button" data-action="close-modal">Cancelar</button><button class="button primary" type="submit">Guardar nombre</button></div>
    </form>`);
  }
  function showExercisePlanModal(routineId, dayId, exerciseName) {
    const plan = getExercisePlan(routineId, dayId, exerciseName);
    const key = exercisePlanKey(routineId, dayId, exerciseName);
    showModal(`Programar · ${exerciseName}`, `<form id="exercise-plan-form" data-plan-key="${esc(key)}">
      <p class="tiny-note" style="line-height:1.6;margin:0 0 14px">Ajusta cómo quieres trabajar este ejercicio. Estos valores se usarán automáticamente al iniciar el día de la rutina.</p>
      <div class="form-grid">
        <div class="field"><label for="plan-sets">Número de series</label><input class="input" id="plan-sets" name="sets" type="number" min="1" max="12" value="${plan.sets}" required></div>
        <div class="field"><label for="plan-reps">Rango de repeticiones</label><input class="input" id="plan-reps" name="repRange" value="${esc(plan.repRange)}" placeholder="8-12" required></div>
        <div class="field"><label for="plan-rest">Descanso en segundos</label><input class="input" id="plan-rest" name="restSeconds" type="number" min="0" max="600" step="15" value="${plan.restSeconds}" required></div>
      </div>
      <div class="form-actions"><button class="button ghost" type="button" data-action="close-modal">Cancelar</button><button class="button primary" type="submit">Guardar configuración</button></div>
    </form>`);
  }
  function showRenameRoutineModal(routineId) {
    const routine = state.routines.find((item) => item.id === routineId);
    if (!routine) return;
    showModal('Editar nombre de rutina', `<form id="rename-routine-form" data-routine="${routine.id}">
      <div class="field"><label for="rename-routine">Nombre de la rutina</label><input class="input" id="rename-routine" name="name" maxlength="60" value="${esc(routine.name)}" required></div>
      <div class="form-actions"><button class="button ghost" type="button" data-action="close-modal">Cancelar</button><button class="button primary" type="submit">Guardar nombre</button></div>
    </form>`);
  }
  function showRankModal(exerciseName) {
    const limits = thresholdsFor(exerciseName) || DEFAULT_THRESHOLDS;
    showModal(`Rangos · ${exerciseName}`, `<form id="rank-form" data-exercise="${esc(exerciseName)}"><p class="tiny-note" style="line-height:1.6;margin:0 0 13px">Define el e1RM estimado (kg) a partir del que comienza cada nivel para este ejercicio. Los valores deben ir de menor a mayor.</p><div class="form-grid">${['Normal', 'Fuerte', 'Élite', 'Supremo', 'Dios'].map((name, i) => `<div class="field"><label for="rank-${i}">${name} · desde (kg e1RM)</label><input class="input" type="number" id="rank-${i}" name="r${i}" min="0" max="1000" step="0.5" value="${limits[i]}" required></div>`).join('')}</div><div class="form-actions"><button class="button ghost" type="button" data-action="close-modal">Cancelar</button><button class="button primary" type="submit">Guardar rangos</button></div></form>`);
  }
  function showProfileModal() {
    showModal('Tu perfil', `<form id="profile-form"><div class="field"><label for="profile-name">Nombre que aparecerá en FitDay</label><input class="input" id="profile-name" name="name" maxlength="28" value="${esc(state.profile.name)}" required></div><div class="divider"></div><p class="tiny-note" style="line-height:1.6">Los datos de tus rutinas y entrenamientos se guardan en el almacenamiento local de este navegador. No se envían a ningún servidor.</p><div class="form-actions"><button class="button ghost" type="button" data-action="close-modal">Cancelar</button><button class="button primary" type="submit">Guardar perfil</button></div></form><div class="divider"></div><div class="grid two"><button class="button secondary" data-action="export-data">↓ Descargar copia JSON</button><label class="button secondary" for="import-data-file">↑ Importar copia JSON</label><input id="import-data-file" type="file" accept=".json,application/json" class="hidden"></div><p class="field-hint" style="margin-top:8px">Puedes guardar o recuperar una copia de tus rutinas, objetivos y entrenamientos.</p><div class="divider"></div><button class="button danger full" data-action="reset-data">Restablecer datos de ejemplo</button><p class="field-hint" style="margin-top:8px">Esta acción elimina lo que hayas guardado en este navegador y carga de nuevo los datos de demostración.</p>`);
  }

  function handleFormSubmit(event) {
    const form = event.target.closest('form');
    if (!form) return;
    const id = form.id || form.dataset.form;
    if (!id) return;
    if (id === 'routine-form') {
      event.preventDefault();
      const formData = new FormData(form);
      const name = String(formData.get('name') || '').trim();
      const days = String(formData.get('days') || '').split(',').map((item) => item.trim()).filter(Boolean);
      if (!name || !days.length) return showToast('Escribe un nombre y al menos un día.', 'error');
      const routine = { id: uid(), name, days: days.map((dayName) => ({ id: uid(), name: dayName, exercises: [] })) };
      state.routines.push(routine);
      selectedRoutineId = routine.id;
      saveState(); closeModal(); setTab('routines'); showToast('Rutina creada. Ahora añade ejercicios a cada día.');
    } else if (id === 'day-form') {
      event.preventDefault();
      const routine = state.routines.find((item) => item.id === form.dataset.routine);
      const name = String(new FormData(form).get('name') || '').trim();
      if (!routine || !name) return;
      routine.days.push({ id: uid(), name, exercises: [] });
      saveState(); closeModal(); render(); showToast('Día añadido a la rutina.');
    } else if (id === 'rename-day-form') {
      event.preventDefault();
      const routine = state.routines.find((item) => item.id === form.dataset.routine);
      const day = routine?.days.find((item) => item.id === form.dataset.day);
      const name = String(new FormData(form).get('name') || '').trim();
      if (!day || !name) return showToast('Escribe un nombre válido para el día.', 'error');
      day.name = name;
      saveState(); closeModal(); render(); showToast('Nombre del día actualizado.');
    } else if (id === 'rename-routine-form') {
      event.preventDefault();
      const routine = state.routines.find((item) => item.id === form.dataset.routine);
      const name = String(new FormData(form).get('name') || '').trim();
      if (!routine || !name) return showToast('Escribe un nombre válido para la rutina.', 'error');
      routine.name = name;
      saveState(); closeModal(); render(); showToast('Nombre de rutina actualizado.');
    } else if (id === 'timer-custom-form') {
      event.preventDefault();
      const data = new FormData(form);
      const minutes = Number(data.get('minutes'));
      const seconds = Number(data.get('seconds'));
      if (!Number.isInteger(minutes) || minutes < 0 || minutes > 180 || !Number.isInteger(seconds) || seconds < 0 || seconds > 59 || minutes * 60 + seconds < 1) {
        return showToast('Introduce un tiempo entre 1 segundo y 3 horas.', 'error');
      }
      stopTimer(); timer.total = minutes * 60 + seconds; timer.remaining = timer.total; render();
      showToast('Temporizador personalizado preparado.');
    } else if (id === 'rank-form') {
      event.preventDefault();
      const formData = new FormData(form);
      const values = [0, 1, 2, 3, 4].map((i) => Number(formData.get(`r${i}`)));
      if (values.some((value, i) => !Number.isFinite(value) || value < 0 || (i > 0 && value <= values[i - 1]))) {
        return showToast('Los límites deben ser positivos y estar ordenados de menor a mayor.', 'error');
      }
      state.rankThresholds[form.dataset.exercise] = values;
      saveState(); closeModal(); render(); showToast('Rangos personalizados guardados.');
    } else if (id === 'goals-form') {
      event.preventDefault();
      const formData = new FormData(form);
      const minutes = Number(formData.get('minutes'));
      const sessions = Number(formData.get('sessions'));
      if (!(minutes > 0) || !(sessions > 0)) return showToast('Introduce objetivos mayores que cero.', 'error');
      state.goals = { weeklyMinutes: minutes, weeklySessions: sessions };
      saveState(); render(); showToast('Objetivos actualizados.');
    } else if (id === 'profile-form') {
      event.preventDefault();
      const name = String(new FormData(form).get('name') || '').trim();
      if (!name) return showToast('Escribe un nombre.', 'error');
      state.profile.name = name;
      saveState(); closeModal(); render(); showToast('Perfil actualizado.');
    } else if (form.dataset.form === 'add-day-exercise') {
      event.preventDefault();
      const routine = state.routines.find((item) => item.id === form.dataset.routine);
      const day = routine?.days.find((item) => item.id === form.dataset.day);
      const data = new FormData(form);
      const name = String(data.get('exercise') || '').trim();
      const sets = Number(data.get('sets'));
      const repRange = String(data.get('repRange') || '').trim();
      const restSeconds = Number(data.get('restSeconds'));
      if (!day || !name) return;
      if (!Number.isInteger(sets) || sets < 1 || sets > 12 || !/^\d{1,2}\s*[-–]\s*\d{1,2}$/.test(repRange) ||
          !Number.isInteger(restSeconds) || restSeconds < 0 || restSeconds > 600) {
        return showToast('Revisa las series, el rango de repeticiones (por ejemplo 8-12) y el descanso.', 'error');
      }
      if (!day.exercises.some((exercise) => exercise.toLocaleLowerCase() === name.toLocaleLowerCase())) day.exercises.push(name);
      state.exercisePlans[exercisePlanKey(routine.id, day.id, name)] = { sets, repRange, restSeconds };
      saveState(); render(); showToast(`${name} añadido y configurado en ${day.name}.`);
    } else if (id === 'exercise-plan-form') {
      event.preventDefault();
      const data = new FormData(form);
      const sets = Number(data.get('sets'));
      const repRange = String(data.get('repRange') || '').trim();
      const restSeconds = Number(data.get('restSeconds'));
      if (!Number.isInteger(sets) || sets < 1 || sets > 12 || !/^\d{1,2}\s*[-–]\s*\d{1,2}$/.test(repRange) ||
          !Number.isInteger(restSeconds) || restSeconds < 0 || restSeconds > 600) {
        return showToast('Revisa la configuración del ejercicio.', 'error');
      }
      state.exercisePlans[form.dataset.planKey] = { sets, repRange, restSeconds };
      saveState(); closeModal(); render(); showToast('Configuración del ejercicio actualizada.');
    }
  }

  function handleAction(button) {
    const action = button.dataset.action;
    if (!action) return;
    if (action === 'close-modal') closeModal();
    else if (action === 'new-routine') showNewRoutineModal();
    else if (action === 'open-routine') {
      selectedRoutineId = button.dataset.id;
      setTab('routines');
      window.setTimeout(() => $('.routine-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 40);
    } else if (action === 'rename-routine') showRenameRoutineModal(button.dataset.id);
    else if (action === 'rename-day') showRenameDayModal(button.dataset.routine, button.dataset.day);
    else if (action === 'duplicate-day') {
      const routine = state.routines.find((item) => item.id === button.dataset.routine);
      const day = routine?.days.find((item) => item.id === button.dataset.day);
      if (!routine || !day) return;
      const copy = { id: uid(), name: `${day.name} (copia)`, exercises: [...day.exercises] };
      day.exercises.forEach((exercise) => {
        state.exercisePlans[exercisePlanKey(routine.id, copy.id, exercise)] = { ...getExercisePlan(routine.id, day.id, exercise) };
      });
      routine.days.splice(routine.days.indexOf(day) + 1, 0, copy);
      saveState(); render(); showToast('Día duplicado con sus ejercicios y su programación.');
    } else if (action === 'move-day-exercise') {
      const routine = state.routines.find((item) => item.id === button.dataset.routine);
      const day = routine?.days.find((item) => item.id === button.dataset.day);
      const index = Number(button.dataset.exerciseIndex);
      const next = index + Number(button.dataset.direction);
      if (!day || index < 0 || next < 0 || next >= day.exercises.length) return;
      [day.exercises[index], day.exercises[next]] = [day.exercises[next], day.exercises[index]];
      saveState(); render();
    } else if (action === 'configure-exercise') showExercisePlanModal(button.dataset.routine, button.dataset.day, button.dataset.exercise);
    else if (action === 'duplicate-routine') {
      const original = state.routines.find((item) => item.id === button.dataset.id);
      if (!original) return;
      const copy = { id: uid(), name: `${original.name} (copia)`, days: original.days.map((day) => ({ id: uid(), name: day.name, exercises: [...day.exercises] })) };
      original.days.forEach((day, index) => {
        const newDay = copy.days[index];
        day.exercises.forEach((exercise) => {
          state.exercisePlans[exercisePlanKey(copy.id, newDay.id, exercise)] = { ...getExercisePlan(original.id, day.id, exercise) };
        });
      });
      state.routines.push(copy); selectedRoutineId = copy.id; saveState(); render();
      showToast('Rutina duplicada con sus ejercicios y configuraciones.');
    } else if (action === 'delete-day') {
      const routine = state.routines.find((item) => item.id === button.dataset.routine);
      const day = routine?.days.find((item) => item.id === button.dataset.day);
      if (!routine || !day) return;
      if (!window.confirm(`¿Eliminar el día “${day.name}” y su programación? El historial de entrenamientos se conservará.`)) return;
      routine.days = routine.days.filter((item) => item.id !== day.id);
      if (!routine.days.length) routine.days.push({ id: uid(), name: 'Día 1', exercises: [] });
      saveState(); render(); showToast('Día eliminado. El historial se ha conservado.');
    } else if (action === 'remove-day-exercise') {
      const routine = state.routines.find((item) => item.id === button.dataset.routine);
      const day = routine?.days.find((item) => item.id === button.dataset.day);
      const index = Number(button.dataset.exerciseIndex);
      if (!day || !day.exercises[index]) return;
      if (!window.confirm(`¿Quitar “${day.exercises[index]}” de este día?`)) return;
      const exerciseName = day.exercises[index];
      day.exercises.splice(index, 1);
      delete state.exercisePlans[exercisePlanKey(routine.id, day.id, exerciseName)];
      saveState(); render(); showToast('Ejercicio quitado de la rutina.');
    } else if (action === 'delete-routine') {
      const routine = state.routines.find((item) => item.id === button.dataset.id);
      if (!routine || !window.confirm(`¿Eliminar la rutina “${routine.name}”? Los entrenamientos guardados no se borrarán.`)) return;
      state.routines = state.routines.filter((item) => item.id !== routine.id);
      if (selectedRoutineId === routine.id) selectedRoutineId = state.routines[0]?.id || null;
      saveState(); render(); showToast('Rutina eliminada.');
    } else if (action === 'add-day') showAddDayModal(button.dataset.id);
    else if (action === 'start-day') {
      const routine = state.routines.find((item) => item.id === button.dataset.routine);
      const day = routine?.days.find((item) => item.id === button.dataset.day);
      if (!routine || !day) return;
      if (!day.exercises.length) return showToast('Añade al menos un ejercicio a este día antes de empezar.', 'error');
      beginWorkout({ title: `${routine.name} · ${day.name}`, routineId: routine.id, dayId: day.id, exercises: day.exercises });
    } else if (action === 'start-manual') beginWorkout({ title: 'Entrenamiento libre' });
    else if (action === 'add-set') {
      syncDraftFromDom();
      const index = Number(button.dataset.exerciseIndex);
      if (!draft?.exercises[index]) return;
      draft.exercises[index].sets.push({ weight: '', reps: '' });
      render();
    } else if (action === 'remove-set') {
      syncDraftFromDom();
      const index = Number(button.dataset.exerciseIndex);
      const setIndex = Number(button.dataset.setIndex);
      if (!draft?.exercises[index]) return;
      if (draft.exercises[index].sets.length <= 1) return showToast('Cada ejercicio debe conservar al menos una fila de serie.', 'error');
      draft.exercises[index].sets.splice(setIndex, 1);
      render();
    } else if (action === 'copy-prev') {
      syncDraftFromDom();
      const index = Number(button.dataset.exerciseIndex);
      const exercise = draft?.exercises[index];
      if (!exercise) return;
      const previous = getLastEntry(exercise.name);
      if (!previous) return;
      exercise.sets = previous.sets.map((set) => ({ weight: String(set.weight), reps: String(set.reps) }));
      render();
      showToast('Se copiaron los pesos y repeticiones de la última sesión. Revisa los valores antes de guardar.');
    } else if (action === 'edit-ranks') showRankModal(button.dataset.exercise);
    else if (action === 'add-workout-exercise') {
      syncDraftFromDom();
      const input = $('#new-workout-exercise');
      const name = input?.value.trim();
      if (!name) return showToast('Escribe el nombre del ejercicio.', 'error');
      if (draft.exercises.some((item) => item.name.toLowerCase() === name.toLowerCase())) return showToast('Ese ejercicio ya está en la sesión.', 'error');
      draft.exercises.push({ id: uid(), name, targetReps: '8-12', restSeconds: 90, sets: [{ weight: '', reps: '' }, { weight: '', reps: '' }, { weight: '', reps: '' }] });
      render();
    } else if (action === 'cancel-workout') {
      if (window.confirm('¿Cancelar esta sesión? Los datos que no hayas guardado se perderán.')) { draft = null; render(); }
    } else if (action === 'save-workout') saveWorkout();
    else if (action === 'progress-range') { progressRange = button.dataset.range; render(); }
    else if (action === 'delete-session') {
      const session = state.sessions.find((item) => item.id === button.dataset.id);
      if (!session || !window.confirm(`¿Eliminar el entrenamiento “${session.title}”?`)) return;
      state.sessions = state.sessions.filter((item) => item.id !== session.id);
      saveState(); render(); showToast('Entrenamiento eliminado del historial.');
    } else if (action === 'timer-toggle') {
      if (timer.running) {
        timer.remaining = Math.max(0, Math.ceil((timer.endsAt - Date.now()) / 1000));
        stopTimer();
        updateTimerDom();
      } else startTimer();
    } else if (action === 'timer-reset') resetTimer();
    else if (action === 'timer-preset') {
      stopTimer(); timer.total = Number(button.dataset.seconds) || 1500; timer.remaining = timer.total;
      if (button.dataset.openTimer === 'true') setTab('timer');
      else render();
    } else if (action === 'export-data') {
      const payload = { schemaVersion: 1, exportedAt: new Date().toISOString(), ...state };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url; anchor.download = `fitday-copia-${localDateString()}.json`;
      document.body.appendChild(anchor); anchor.click(); anchor.remove();
      URL.revokeObjectURL(url); showToast('Copia de seguridad descargada.');
    } else if (action === 'reset-data') {
      if (!window.confirm('Esto borrará tus rutinas y entrenamientos guardados en este navegador. ¿Continuar?')) return;
      state = makeInitialState(); draft = null; selectedRoutineId = state.routines[0]?.id || null; saveState(); closeModal(); setTab('home'); showToast('Datos de ejemplo restaurados.');
    }
  }

  function saveWorkout() {
    if (!draft) return;
    syncDraftFromDom();
    const entries = [];
    for (const exercise of draft.exercises) {
      const sets = [];
      for (const [index, set] of exercise.sets.entries()) {
        const weightRaw = String(set.weight ?? '').trim();
        const repsRaw = String(set.reps ?? '').trim();
        if (!weightRaw && !repsRaw) continue;
        const weight = Number(weightRaw);
        const reps = Number(repsRaw);
        if (!weightRaw || !repsRaw || !Number.isFinite(weight) || weight < 0 ||
            !Number.isInteger(reps) || reps < 1 || reps > 100) {
          return showToast(`Revisa la serie ${index + 1} de ${exercise.name}: introduce un peso válido y un número entero de repeticiones (1–100).`, 'error');
        }
        sets.push({ weight, reps });
      }
      if (exercise.name.trim() && sets.length) entries.push({ name: exercise.name.trim(), note: String(exercise.note || '').trim(), targetReps: exercise.targetReps || '', restSeconds: Number(exercise.restSeconds) || 0, sets });
    }
    if (!entries.length) return showToast('Añade al menos una serie con peso y repeticiones válidos antes de guardar.', 'error');
    const duration = Math.max(1, Math.min(600, Number(draft.duration) || 1));
    state.sessions.push({
      id: uid(), date: localDateString(), createdAt: new Date().toISOString(), title: draft.title.trim() || 'Entrenamiento', duration,
      routineId: draft.routineId, dayId: draft.dayId, notes: String(draft.notes || '').trim(), isDemo: false, entries
    });
    draft = null;
    saveState();
    setTab('progress');
    showToast('¡Entrenamiento guardado! La próxima vez tendrás este registro como referencia.');
  }

  // Delegación de eventos para que los controles sigan funcionando tras cada renderizado.
  document.addEventListener('click', (event) => {
    const tabButton = event.target.closest('[data-tab]');
    if (tabButton) { setTab(tabButton.dataset.tab); return; }
    const actionButton = event.target.closest('[data-action]');
    if (actionButton) handleAction(actionButton);
  });
  document.addEventListener('submit', handleFormSubmit);
  document.addEventListener('input', (event) => {
    const card = event.target.closest('.exercise-card[data-exercise-index]');
    if (card && (event.target.matches('[data-set-weight]') || event.target.matches('[data-set-reps]'))) updateExerciseRank(card);
  });
  $('#mobile-menu').addEventListener('click', () => {
    const isOpen = $('#sidebar').classList.toggle('open');
    $('#mobile-menu').setAttribute('aria-expanded', String(isOpen));
    $('#mobile-menu').setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
  });
  $('#profile-button').addEventListener('click', showProfileModal);
  document.addEventListener('change', async (event) => {
    if (event.target.id === 'progress-exercise') {
      progressExercise = event.target.value;
      render();
      return;
    }
    if (event.target.id !== 'import-data-file' || !event.target.files?.[0]) return;
    try {
      const text = await event.target.files[0].text();
      const parsed = JSON.parse(text);
      if (!parsed || !Array.isArray(parsed.routines) || !Array.isArray(parsed.sessions) || typeof parsed.goals !== 'object') {
        return showToast('El archivo no parece una copia de FitDay válida.', 'error');
      }
      if (!window.confirm('Importar esta copia sustituirá los datos actuales de FitDay en este navegador. ¿Continuar?')) return;
      state = normalizeState(parsed); selectedRoutineId = state.routines[0]?.id || null;
      saveState(); closeModal(); render(); showToast('Copia importada correctamente.');
    } catch (error) {
      showToast('No se pudo leer el archivo JSON. Comprueba que sea una copia válida.', 'error');
    } finally { event.target.value = ''; }
  });
  $('#modal-backdrop').addEventListener('click', (event) => { if (event.target === $('#modal-backdrop')) closeModal(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') { closeModal(); $('#sidebar').classList.remove('open'); } });

  saveState();
  setTab('home');
})();
