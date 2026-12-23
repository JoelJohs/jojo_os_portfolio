(function () {
  'use strict';

  const Twili = (globalThis.Twili ??= {});

  const STORAGE_KEY = 'twili-estudio';

  const BALANCE = {
    DINERO_INICIAL: 50,
    ENERGIA_INICIAL: 80,
    HAMBRE_INICIAL: 80,
    VEJIGA_INICIAL: 80,
    MINUTOS_INICIALES: 480, // Día 1, 08:00

    DESGASTE_ENERGIA_HORA: -3,
    DESGASTE_HAMBRE_HORA: -4,
    DESGASTE_VEJIGA_HORA: -5,

    TRABAJAR_DURACION: 60,
    TRABAJAR_PAGO: 12,
    TRABAJAR_ENERGIA: -7,
    TRABAJAR_HAMBRE: -2,
    TRABAJAR_VEJIGA: -2,
    TRABAJAR_UMBRAL_ENERGIA: 20,
    TRABAJAR_FACTOR_PENALIZACION: 0.5,

    COCINAR_DURACION: 60,
    COCINAR_COSTO: 8,
    COCINAR_ENERGIA: -3,
    COCINAR_HAMBRE: 45,

    DELIVERY_COSTO: 25,
    DELIVERY_ESPERA: 30,
    DELIVERY_HAMBRE: 70,

    DORMIR_ENERGIA_HORA: 15,
    DORMIR_MULTIPLICADOR_VELOCIDAD: 3,

    BANO_DURACION: 15,

    SOPA_DURACION: 20,
    SOPA_HAMBRE: 20,
    SOPA_MAX_DINERO: 8,
    SOPA_MAX_HAMBRE: 20,

    DESMAYO_DURACION: 60,
    DESMAYO_ENERGIA_FINAL: 20,
    LIMPIAR_DURACION: 60,

    TICK_MS: 200,
    MINUTOS_POR_TICK_1X: 2,
    TICKS_AUTOGUARDADO: 25, // 25 * 200 ms = 5000 ms
  };

  const DURACIONES_ACCION = {
    trabajar: BALANCE.TRABAJAR_DURACION,
    cocinar: BALANCE.COCINAR_DURACION,
    dormir: null,
    bano: BALANCE.BANO_DURACION,
    sopa: BALANCE.SOPA_DURACION,
    desmayo: BALANCE.DESMAYO_DURACION,
    limpiar: BALANCE.LIMPIAR_DURACION,
  };

  const t = (es, en) => (Twili.lang === 'en' ? en : es);

  function clampBarra(valor) {
    if (valor <= 1e-9) return 0;
    if (valor >= 100 - 1e-9) return 100;
    return valor;
  }

  function normalizarDinero(valor) {
    const redondeado = Math.round(valor * 100) / 100;
    return redondeado < 0 ? 0 : redondeado;
  }

  function nuevoEstado() {
    return {
      dinero: BALANCE.DINERO_INICIAL,
      energia: BALANCE.ENERGIA_INICIAL,
      hambre: BALANCE.HAMBRE_INICIAL,
      vejiga: BALANCE.VEJIGA_INICIAL,
      minutosTotales: BALANCE.MINUTOS_INICIALES,
      accionActual: null,
      entregaEn: null,
    };
  }

  function puedeIniciarAccion(estado, id) {
    if (!estado || typeof id !== 'string') return false;

    if (id === 'despertar') {
      return estado.accionActual !== null && estado.accionActual.id === 'dormir';
    }

    if (id === 'delivery') {
      if (estado.entregaEn !== null) return false;
      if (estado.dinero < BALANCE.DELIVERY_COSTO) return false;
      if (estado.accionActual !== null && estado.accionActual.id === 'desmayo') return false;
      return true;
    }

    if (estado.accionActual !== null) return false;

    switch (id) {
      case 'trabajar':
      case 'bano':
        return true;
      case 'cocinar':
        return estado.dinero >= BALANCE.COCINAR_COSTO;
      case 'dormir':
        return estado.energia < 100;
      case 'sopa':
        return estado.dinero < BALANCE.SOPA_MAX_DINERO && estado.hambre <= BALANCE.SOPA_MAX_HAMBRE;
      default:
        return false;
    }
  }

  function iniciarAccion(estado, id) {
    if (!puedeIniciarAccion(estado, id)) return false;

    if (id === 'despertar') {
      estado.accionActual = null;
      return true;
    }

    if (id === 'delivery') {
      estado.dinero = normalizarDinero(estado.dinero - BALANCE.DELIVERY_COSTO);
      estado.entregaEn = estado.minutosTotales + BALANCE.DELIVERY_ESPERA;
      return true;
    }

    if (id === 'cocinar') {
      estado.dinero = normalizarDinero(estado.dinero - BALANCE.COCINAR_COSTO);
    }

    estado.accionActual = {
      id: id,
      restante: DURACIONES_ACCION[id],
    };
    return true;
  }

  function avanzarUnMinuto(estado) {
    estado.minutosTotales += 1;

    if (estado.entregaEn !== null && estado.minutosTotales >= estado.entregaEn) {
      estado.hambre = clampBarra(estado.hambre + BALANCE.DELIVERY_HAMBRE);
      estado.entregaEn = null;
    }

    const accion = estado.accionActual;
    const penalizadoTrabajar =
      accion !== null &&
      accion.id === 'trabajar' &&
      (estado.energia < BALANCE.TRABAJAR_UMBRAL_ENERGIA || estado.hambre <= 0);

    // Desgaste base (siempre activo)
    let dEnergia = BALANCE.DESGASTE_ENERGIA_HORA / 60;
    let dHambre = BALANCE.DESGASTE_HAMBRE_HORA / 60;
    let dVejiga = BALANCE.DESGASTE_VEJIGA_HORA / 60;

    if (accion !== null) {
      switch (accion.id) {
        case 'trabajar': {
          const factor = penalizadoTrabajar ? BALANCE.TRABAJAR_FACTOR_PENALIZACION : 1;
          const pagoMin = (BALANCE.TRABAJAR_PAGO / BALANCE.TRABAJAR_DURACION) * factor;
          estado.dinero = normalizarDinero(estado.dinero + pagoMin);
          dEnergia += BALANCE.TRABAJAR_ENERGIA / BALANCE.TRABAJAR_DURACION;
          dHambre += BALANCE.TRABAJAR_HAMBRE / BALANCE.TRABAJAR_DURACION;
          dVejiga += BALANCE.TRABAJAR_VEJIGA / BALANCE.TRABAJAR_DURACION;
          accion.restante -= 1;
          if (accion.restante <= 0) {
            estado.accionActual = null;
          }
          break;
        }
        case 'cocinar': {
          dEnergia += BALANCE.COCINAR_ENERGIA / BALANCE.COCINAR_DURACION;
          accion.restante -= 1;
          if (accion.restante <= 0) {
            dHambre += BALANCE.COCINAR_HAMBRE;
            estado.accionActual = null;
          }
          break;
        }
        case 'dormir': {
          dEnergia += BALANCE.DORMIR_ENERGIA_HORA / 60;
          break;
        }
        case 'bano': {
          accion.restante -= 1;
          if (accion.restante <= 0) {
            estado.accionActual = null;
            estado.energia = clampBarra(estado.energia + dEnergia);
            estado.hambre = clampBarra(estado.hambre + dHambre);
            estado.vejiga = 100;
            verificarEmergencias(estado);
            return;
          }
          break;
        }
        case 'sopa': {
          accion.restante -= 1;
          if (accion.restante <= 0) {
            dHambre += BALANCE.SOPA_HAMBRE;
            estado.accionActual = null;
          }
          break;
        }
        case 'desmayo': {
          accion.restante -= 1;
          if (accion.restante <= 0) {
            estado.accionActual = null;
            estado.energia = BALANCE.DESMAYO_ENERGIA_FINAL;
            estado.hambre = clampBarra(estado.hambre + dHambre);
            estado.vejiga = clampBarra(estado.vejiga + dVejiga);
            verificarEmergencias(estado);
            return;
          }
          break;
        }
        case 'limpiar': {
          accion.restante -= 1;
          if (accion.restante <= 0) {
            estado.accionActual = null;
          }
          break;
        }
        default:
          estado.accionActual = null;
          break;
      }
    }

    estado.energia = clampBarra(estado.energia + dEnergia);
    estado.hambre = clampBarra(estado.hambre + dHambre);
    estado.vejiga = clampBarra(estado.vejiga + dVejiga);

    if (estado.accionActual !== null && estado.accionActual.id === 'dormir' && estado.energia >= 100) {
      estado.accionActual = null;
    }

    verificarEmergencias(estado);
  }

  function verificarEmergencias(estado) {
    const enEmergencia =
      estado.accionActual !== null &&
      (estado.accionActual.id === 'desmayo' || estado.accionActual.id === 'limpiar');

    if (enEmergencia) return;

    if (estado.energia <= 0) {
      estado.accionActual = { id: 'desmayo', restante: BALANCE.DESMAYO_DURACION };
    } else if (estado.vejiga <= 0) {
      estado.vejiga = 100;
      estado.accionActual = { id: 'limpiar', restante: BALANCE.LIMPIAR_DURACION };
    }
  }

  function avanzar(estado, minutos) {
    if (!estado || typeof minutos !== 'number' || !Number.isFinite(minutos) || minutos <= 0) {
      return estado;
    }
    const pasos = Math.floor(minutos);
    for (let i = 0; i < pasos; i += 1) {
      avanzarUnMinuto(estado);
    }
    return estado;
  }

  // --- Validación y persistencia ---

  function esNumeroEnRango(v, min, max) {
    return typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
  }

  function validarEstado(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;

    if (!esNumeroEnRango(raw.dinero, 0, Number.MAX_SAFE_INTEGER)) return null;
    if (!esNumeroEnRango(raw.energia, 0, 100)) return null;
    if (!esNumeroEnRango(raw.hambre, 0, 100)) return null;
    if (!esNumeroEnRango(raw.vejiga, 0, 100)) return null;
    if (!esNumeroEnRango(raw.minutosTotales, 0, Number.MAX_SAFE_INTEGER)) return null;

    let entregaEn = null;
    if (raw.entregaEn !== null) {
      if (!esNumeroEnRango(raw.entregaEn, raw.minutosTotales, Number.MAX_SAFE_INTEGER)) {
        return null;
      }
      entregaEn = raw.entregaEn;
    }

    let accionActual = null;
    if (raw.accionActual !== null) {
      const a = raw.accionActual;
      if (!a || typeof a !== 'object' || Array.isArray(a)) return null;
      if (!Object.prototype.hasOwnProperty.call(DURACIONES_ACCION, a.id)) return null;
      const duracionMax = DURACIONES_ACCION[a.id];
      if (duracionMax === null) {
        if (a.restante !== null) return null;
        accionActual = { id: a.id, restante: null };
      } else {
        if (!esNumeroEnRango(a.restante, 1, duracionMax)) return null;
        accionActual = { id: a.id, restante: a.restante };
      }
    }

    return {
      dinero: normalizarDinero(raw.dinero),
      energia: clampBarra(raw.energia),
      hambre: clampBarra(raw.hambre),
      vejiga: clampBarra(raw.vejiga),
      minutosTotales: Math.floor(raw.minutosTotales),
      accionActual: accionActual,
      entregaEn: entregaEn,
    };
  }

  function cargarEstado() {
    try {
      const texto = globalThis.localStorage.getItem(STORAGE_KEY);
      if (!texto) return nuevoEstado();
      const parsed = JSON.parse(texto);
      return validarEstado(parsed) || nuevoEstado();
    } catch (_err) {
      return nuevoEstado();
    }
  }

  function guardarEstado(estado) {
    if (!estado) return;
    try {
      globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
    } catch (_err) {
      // Sin almacenamiento disponible: continúa sin guardar.
    }
  }

  // --- Utilidades de formato ---

  function formatearTiempo(minutosTotales) {
    const dia = Math.floor(minutosTotales / 1440) + 1;
    const minDia = minutosTotales % 1440;
    const hora = Math.floor(minDia / 60);
    const min = minDia % 60;
    const hh = String(hora).padStart(2, '0');
    const mm = String(min).padStart(2, '0');
    return `${t('Día', 'Day')} ${dia} · ${hh}:${mm}`;
  }

  function formatearDinero(dinero) {
    return `$${dinero.toFixed(2)}`;
  }

  function nombreAccion(id) {
    switch (id) {
      case 'trabajar':
        return t('Trabajando', 'Working');
      case 'cocinar':
        return t('Cocinando', 'Cooking');
      case 'dormir':
        return t('Durmiendo', 'Sleeping');
      case 'bano':
        return t('En el baño', 'Using bathroom');
      case 'sopa':
        return t('Preparando sopa', 'Making soup');
      case 'desmayo':
        return t('Desmayado', 'Passed out');
      case 'limpiar':
        return t('Limpiando accidente', 'Cleaning up');
      default:
        return t('Libre', 'Idle');
    }
  }

  // --- Estado de montaje e interfaz ---

  let instancia = null;
  // Se conserva en memoria: al cambiar idioma o sección no se pierde la pausa, ni la partida si localStorage está bloqueado
  let ultima = null;

  function crearElemento(tag, clase, texto) {
    const el = document.createElement(tag);
    if (clase) el.className = clase;
    if (texto !== undefined) el.textContent = texto;
    return el;
  }

  function construirInterfaz(contenedor) {
    contenedor.replaceChildren();

    const root = crearElemento('section', 'est-root');
    root.setAttribute('aria-label', t('Simulador de estudio', 'Studio life simulator'));

    // Cabecera: tiempo y dinero
    const header = crearElemento('header', 'est-header');
    const relojEl = crearElemento('div', 'est-clock');
    const dineroEl = crearElemento('div', 'est-money');
    header.append(relojEl, dineroEl);

    // Controles de velocidad
    const speedBar = crearElemento('div', 'est-controls');
    speedBar.setAttribute('role', 'group');
    speedBar.setAttribute('aria-label', t('Velocidad del tiempo', 'Time speed'));

    const btnPausa = crearElemento('button', 'est-btn est-speed-btn', t('Pausa', 'Pause'));
    btnPausa.type = 'button';
    const btn1x = crearElemento('button', 'est-btn est-speed-btn', '1x');
    btn1x.type = 'button';
    const btn3x = crearElemento('button', 'est-btn est-speed-btn', '3x');
    btn3x.type = 'button';
    speedBar.append(btnPausa, btn1x, btn3x);

    // Barras de necesidades
    const statsSection = crearElemento('div', 'est-stats');

    function crearBarra(idAttr, etiqueta) {
      const row = crearElemento('div', 'est-stat');
      const head = crearElemento('div', 'est-stat-head');
      const label = crearElemento('label', 'est-stat-label', etiqueta);
      label.setAttribute('for', idAttr);
      const val = crearElemento('span', 'est-stat-value');
      head.append(label, val);

      const progress = crearElemento('progress', 'est-progress');
      progress.id = idAttr;
      progress.max = 100;
      progress.value = 0;

      row.append(head, progress);
      return { row, progress, val };
    }

    const barEnergia = crearBarra('est-bar-energia', t('Energía', 'Energy'));
    const barHambre = crearBarra('est-bar-hambre', t('Hambre', 'Hunger'));
    const barVejiga = crearBarra('est-bar-vejiga', t('Vejiga', 'Bladder'));
    statsSection.append(barEnergia.row, barHambre.row, barVejiga.row);

    // Estado actual (acción y delivery)
    const statusBox = crearElemento('div', 'est-status');
    const accionEl = crearElemento('p', 'est-status-line');
    const deliveryEl = crearElemento('p', 'est-status-line');
    statusBox.append(accionEl, deliveryEl);

    // Botones de acciones
    const actionsGrid = crearElemento('div', 'est-actions');

    const accionesDef = [
      { id: 'trabajar', texto: t('Trabajar (60 min, +$12)', 'Work (60 min, +$12)') },
      { id: 'cocinar', texto: t('Cocinar (60 min, -$8)', 'Cook (60 min, -$8)') },
      { id: 'delivery', texto: t('Pedir delivery (-$25, 30 min)', 'Order delivery (-$25, 30 min)') },
      { id: 'dormir', texto: t('Dormir', 'Sleep') },
      { id: 'despertar', texto: t('Despertar', 'Wake up') },
      { id: 'bano', texto: t('Ir al baño (15 min)', 'Bathroom (15 min)') },
      { id: 'sopa', texto: t('Hacer sopa (gratis, 20 min)', 'Make soup (free, 20 min)') },
    ];

    const botonesAccion = {};
    for (let i = 0; i < accionesDef.length; i += 1) {
      const def = accionesDef[i];
      const btn = crearElemento('button', 'est-btn est-action-btn', def.texto);
      btn.type = 'button';
      btn.dataset.accion = def.id;
      botonesAccion[def.id] = btn;
      actionsGrid.append(btn);
    }

    // Pie: reiniciar partida
    const footer = crearElemento('footer', 'est-footer');
    const btnReiniciar = crearElemento(
      'button',
      'est-btn est-reset-btn',
      t('Reiniciar partida', 'Reset game')
    );
    btnReiniciar.type = 'button';
    footer.append(btnReiniciar);

    root.append(header, speedBar, statsSection, statusBox, actionsGrid, footer);
    contenedor.append(root);

    return {
      relojEl,
      dineroEl,
      btnPausa,
      btn1x,
      btn3x,
      barEnergia,
      barHambre,
      barVejiga,
      accionEl,
      deliveryEl,
      botonesAccion,
      btnReiniciar,
    };
  }

  function actualizarInterfaz(inst) {
    const { estado, velocidad, ui } = inst;

    ui.relojEl.textContent = formatearTiempo(estado.minutosTotales);
    ui.dineroEl.textContent = `${t('Dinero', 'Money')}: ${formatearDinero(estado.dinero)}`;

    const e = Math.round(estado.energia);
    const h = Math.round(estado.hambre);
    const v = Math.round(estado.vejiga);

    ui.barEnergia.progress.value = estado.energia;
    ui.barEnergia.val.textContent = `${e}%`;

    ui.barHambre.progress.value = estado.hambre;
    ui.barHambre.val.textContent = `${h}%`;

    ui.barVejiga.progress.value = estado.vejiga;
    ui.barVejiga.val.textContent = `${v}%`;

    if (estado.accionActual === null) {
      ui.accionEl.textContent = `${t('Acción', 'Action')}: ${t('Ninguna', 'None')}`;
    } else if (estado.accionActual.restante === null) {
      ui.accionEl.textContent = `${t('Acción', 'Action')}: ${nombreAccion(estado.accionActual.id)} (${t('hasta 100%', 'until 100%')})`;
    } else {
      ui.accionEl.textContent = `${t('Acción', 'Action')}: ${nombreAccion(estado.accionActual.id)} (${estado.accionActual.restante} min)`;
    }

    if (estado.entregaEn === null) {
      ui.deliveryEl.textContent = `${t('Delivery', 'Delivery')}: ${t('Sin pedido', 'None')}`;
    } else {
      const faltan = Math.max(0, estado.entregaEn - estado.minutosTotales);
      ui.deliveryEl.textContent = `${t('Delivery', 'Delivery')}: ${t('llega en', 'arrives in')} ${faltan} min`;
    }

    ui.btnPausa.setAttribute('aria-pressed', String(velocidad === 0));
    ui.btn1x.setAttribute('aria-pressed', String(velocidad === 1));
    ui.btn3x.setAttribute('aria-pressed', String(velocidad === 3));
    ui.btnPausa.classList.toggle('est-btn-active', velocidad === 0);
    ui.btn1x.classList.toggle('est-btn-active', velocidad === 1);
    ui.btn3x.classList.toggle('est-btn-active', velocidad === 3);

    const ids = Object.keys(ui.botonesAccion);
    for (let i = 0; i < ids.length; i += 1) {
      const id = ids[i];
      ui.botonesAccion[id].disabled = !puedeIniciarAccion(estado, id);
    }
  }

  function desmontar() {
    if (!instancia) return;
    guardarEstado(instancia.estado);
    if (instancia.timerId !== null) {
      globalThis.clearInterval(instancia.timerId);
    }
    if (instancia.onPageHide) {
      globalThis.removeEventListener('pagehide', instancia.onPageHide);
    }
    ultima = instancia;
    instancia = null;
  }

  function montar(contenedor) {
    if (!contenedor) return;
    if (instancia) {
      desmontar();
    }

    const estado = ultima?.estado ?? cargarEstado();
    const ui = construirInterfaz(contenedor);

    const inst = {
      contenedor,
      estado,
      velocidad: ultima?.velocidad ?? 1,
      ticksDesdeGuardado: 0,
      timerId: null,
      onPageHide: null,
      ui,
    };

    ui.btnPausa.addEventListener('click', function () {
      inst.velocidad = 0;
      actualizarInterfaz(inst);
    });

    ui.btn1x.addEventListener('click', function () {
      inst.velocidad = 1;
      actualizarInterfaz(inst);
    });

    ui.btn3x.addEventListener('click', function () {
      inst.velocidad = 3;
      actualizarInterfaz(inst);
    });

    const ids = Object.keys(ui.botonesAccion);
    for (let i = 0; i < ids.length; i += 1) {
      const id = ids[i];
      ui.botonesAccion[id].addEventListener('click', function () {
        if (iniciarAccion(inst.estado, id)) {
          guardarEstado(inst.estado);
          inst.ticksDesdeGuardado = 0;
          actualizarInterfaz(inst);
        }
      });
    }

    ui.btnReiniciar.addEventListener('click', function () {
      const msg = t(
        '¿Reiniciar la partida? Se perderá el progreso actual.',
        'Reset the game? Current progress will be lost.'
      );
      if (globalThis.confirm(msg)) {
        inst.estado = nuevoEstado();
        inst.velocidad = 1;
        inst.ticksDesdeGuardado = 0;
        guardarEstado(inst.estado);
        actualizarInterfaz(inst);
      }
    });

    inst.onPageHide = function () {
      guardarEstado(inst.estado);
    };
    globalThis.addEventListener('pagehide', inst.onPageHide);

    inst.timerId = globalThis.setInterval(function () {
      // Los navegadores frenan los timers en pestañas ocultas; mejor pausar que avanzar a medias
      if (inst.velocidad > 0 && !document.hidden) {
        const durmiendo =
          inst.estado.accionActual !== null && inst.estado.accionActual.id === 'dormir';
        const factorSueno = durmiendo ? BALANCE.DORMIR_MULTIPLICADOR_VELOCIDAD : 1;
        avanzar(inst.estado, BALANCE.MINUTOS_POR_TICK_1X * inst.velocidad * factorSueno);
        actualizarInterfaz(inst);
      }
      inst.ticksDesdeGuardado += 1;
      if (inst.ticksDesdeGuardado >= BALANCE.TICKS_AUTOGUARDADO) {
        guardarEstado(inst.estado);
        inst.ticksDesdeGuardado = 0;
      }
    }, BALANCE.TICK_MS);

    instancia = inst;
    actualizarInterfaz(inst);
  }

  Twili.estudio = {
    nuevoEstado,
    avanzar,
    iniciarAccion,
    montar,
    desmontar,
  };
})();
