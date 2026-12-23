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

    RENTA_DIARIA: 30,

    // 1x: 1 segundo real = 4 minutos del juego (1 hora = 15 s, 1 día = 6 min)
    TICK_MS: 250,
    MINUTOS_POR_TICK_1X: 1,
    TICKS_AUTOGUARDADO: 20, // 20 * 250 ms = 5000 ms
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
      rentasPagadas: 0,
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

    if (estado.minutosTotales % 1440 === 0) {
      if (estado.dinero >= BALANCE.RENTA_DIARIA) {
        estado.dinero = normalizarDinero(estado.dinero - BALANCE.RENTA_DIARIA);
        estado.rentasPagadas += 1;
      } else {
        estado.dinero = 0;
      }
    }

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

    let rentasPagadas = 0;
    if (raw.rentasPagadas !== undefined) {
      if (
        typeof raw.rentasPagadas !== 'number' ||
        !Number.isInteger(raw.rentasPagadas) ||
        raw.rentasPagadas < 0
      ) {
        return null;
      }
      rentasPagadas = raw.rentasPagadas;
    }

    return {
      dinero: normalizarDinero(raw.dinero),
      energia: clampBarra(raw.energia),
      hambre: clampBarra(raw.hambre),
      vejiga: clampBarra(raw.vejiga),
      minutosTotales: Math.floor(raw.minutosTotales),
      accionActual: accionActual,
      entregaEn: entregaEn,
      rentasPagadas: rentasPagadas,
    };
  }

  function hayPartida() {
    if (ultima && ultima.estado) return true;
    try {
      const texto = globalThis.localStorage.getItem(STORAGE_KEY);
      if (!texto) return false;
      return validarEstado(JSON.parse(texto)) !== null;
    } catch (_err) {
      return false;
    }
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

  function formatearFaltante(cantidad) {
    const n = Math.ceil(cantidad * 100) / 100;
    return Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`;
  }

  function infoAccionMenu(id) {
    switch (id) {
      case 'trabajar':
        return t('Trabajar (+$12, 60 min)', 'Work (+$12, 60 min)');
      case 'cocinar':
        return t('Cocinar (-$8, 60 min)', 'Cook (-$8, 60 min)');
      case 'sopa':
        return t('Hacer sopa (gratis, 20 min)', 'Make soup (free, 20 min)');
      case 'delivery':
        return t('Pedir delivery (-$25, 30 min)', 'Order delivery (-$25, 30 min)');
      case 'dormir':
        return t('Dormir (hasta 100%)', 'Sleep (until 100%)');
      case 'despertar':
        return t('Despertar', 'Wake up');
      case 'bano':
        return t('Ir al baño (15 min)', 'Use bathroom (15 min)');
      default:
        return id;
    }
  }

  function motivoNoDisponible(estado, id) {
    if (id === 'despertar') {
      return t('No estás durmiendo', 'Not sleeping');
    }
    if (id === 'delivery') {
      if (estado.entregaEn !== null) return t('Pedido ya en camino', 'Order on the way');
      if (estado.accionActual !== null && estado.accionActual.id === 'desmayo') {
        return t('Estás desmayado', 'Passed out');
      }
      if (estado.dinero < BALANCE.DELIVERY_COSTO) {
        const f = formatearFaltante(BALANCE.DELIVERY_COSTO - estado.dinero);
        return t(`Te faltan ${f}`, `Need ${f} more`);
      }
    }
    if (estado.accionActual !== null) {
      return `${t('Ocupado', 'Busy')}: ${nombreAccion(estado.accionActual.id)}`;
    }
    if (id === 'cocinar' && estado.dinero < BALANCE.COCINAR_COSTO) {
      const f = formatearFaltante(BALANCE.COCINAR_COSTO - estado.dinero);
      return t(`Te faltan ${f}`, `Need ${f} more`);
    }
    if (id === 'dormir' && estado.energia >= 100) {
      return t('Energía al 100%', 'Energy is full');
    }
    if (id === 'sopa') {
      if (estado.dinero >= BALANCE.SOPA_MAX_DINERO) {
        return t('Solo con menos de $8', 'Only under $8');
      }
      if (estado.hambre > BALANCE.SOPA_MAX_HAMBRE) {
        return t('Solo con hambre ≤ 20%', 'Only at ≤ 20% hunger');
      }
    }
    return t('No disponible', 'Unavailable');
  }

  function accionesDeZona(zonaId, estado) {
    switch (zonaId) {
      case 'laptop':
        return ['trabajar'];
      case 'cocina':
        return ['cocinar', 'sopa'];
      case 'telefono':
        return ['delivery'];
      case 'cama':
        return estado.accionActual !== null && estado.accionActual.id === 'dormir'
          ? ['despertar']
          : ['dormir'];
      case 'bano':
        return ['bano'];
      default:
        return [];
    }
  }

  function claseNivelBarra(valor) {
    if (valor < 20) return 'est-level-crit';
    if (valor < 50) return 'est-level-warn';
    return 'est-level-ok';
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
    root.setAttribute('aria-label', t('The Devs — Simulador de estudio', 'The Devs — Studio life simulator'));

    // --- Cuarto visto de frente (pixel art en CSS) ---
    const room = crearElemento('div', 'est-room');
    const wall = crearElemento('div', 'est-wall');
    const win = crearElemento('div', 'est-window');
    win.setAttribute('aria-hidden', 'true');
    const sky = crearElemento('div', 'est-window-sky');
    const moon = crearElemento('div', 'est-window-moon');
    const city = crearElemento('div', 'est-window-city');
    sky.append(moon, city);
    win.append(sky);
    wall.append(win);

    const floor = crearElemento('div', 'est-floor');
    const nightVeil = crearElemento('div', 'est-night-veil');
    nightVeil.setAttribute('aria-hidden', 'true');

    // Personaje en CSS
    const charEl = crearElemento('div', 'est-char est-pos-idle');
    charEl.setAttribute('aria-hidden', 'true');
    const charHead = crearElemento('div', 'est-char-head');
    const charBody = crearElemento('div', 'est-char-body');
    const charLegs = crearElemento('div', 'est-char-legs');
    charEl.append(charHead, charBody, charLegs);

    // 5 zonas interactivas (<button> reales)
    const zonasDef = [
      { id: 'cocina', nombre: t('Cocina', 'Kitchen'), art: 'est-art-cocina' },
      { id: 'laptop', nombre: t('Laptop', 'Laptop'), art: 'est-art-laptop' },
      { id: 'telefono', nombre: t('Teléfono', 'Phone'), art: 'est-art-telefono' },
      { id: 'cama', nombre: t('Cama', 'Bed'), art: 'est-art-cama' },
      { id: 'bano', nombre: t('Baño', 'Bathroom'), art: 'est-art-bano' },
    ];

    const botonesZona = {};
    const zonesLayer = crearElemento('div', 'est-zones');
    for (let i = 0; i < zonasDef.length; i += 1) {
      const def = zonasDef[i];
      const btn = crearElemento('button', `est-zone est-zone-${def.id}`);
      btn.type = 'button';
      btn.dataset.zona = def.id;
      btn.setAttribute('aria-label', def.nombre);
      btn.setAttribute('aria-haspopup', 'menu');
      btn.setAttribute('aria-expanded', 'false');

      const art = crearElemento('span', `est-zone-art ${def.art}`);
      art.setAttribute('aria-hidden', 'true');
      if (def.id === 'laptop') {
        const screen = crearElemento('span', 'est-laptop-screen');
        art.append(screen);
      }

      const tag = crearElemento('span', 'est-zone-tag', def.nombre);
      btn.append(art, tag);
      botonesZona[def.id] = btn;
      zonesLayer.append(btn);
    }

    // Menú contextual de zona (se crea una sola vez, sin innerHTML por tick)
    const menuEl = crearElemento('div', 'est-menu');
    menuEl.setAttribute('role', 'menu');
    menuEl.hidden = true;
    const menuTitle = crearElemento('div', 'est-menu-title');
    menuEl.append(menuTitle);

    const menuItems = [];
    for (let i = 0; i < 2; i += 1) {
      const itemBtn = crearElemento('button', 'est-menu-item');
      itemBtn.type = 'button';
      itemBtn.setAttribute('role', 'menuitem');
      const labelSpan = crearElemento('span', 'est-menu-label');
      const reasonSpan = crearElemento('span', 'est-menu-reason');
      itemBtn.append(labelSpan, reasonSpan);
      menuEl.append(itemBtn);
      menuItems.push({ btn: itemBtn, labelSpan, reasonSpan });
    }

    room.append(wall, floor, zonesLayer, charEl, nightVeil, menuEl);

    // --- HUD azul biselado ---
    const hud = crearElemento('div', 'est-hud');

    // Columna 1: Reloj, velocidad, dinero y renta
    const hudTime = crearElemento('div', 'est-hud-block est-hud-time');
    const relojEl = crearElemento('div', 'est-clock');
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

    const dineroEl = crearElemento('div', 'est-money');
    const rentaEl = crearElemento('div', 'est-rent');
    const rentaAvisoEl = crearElemento('div', 'est-rent-notice');
    rentaAvisoEl.setAttribute('role', 'status');
    hudTime.append(relojEl, speedBar, dineroEl, rentaEl, rentaAvisoEl);

    // Columna 2: Barras de necesidades
    const statsSection = crearElemento('div', 'est-hud-block est-stats');

    function crearBarra(idAttr, etiqueta) {
      const row = crearElemento('div', 'est-stat');
      const head = crearElemento('div', 'est-stat-head');
      const label = crearElemento('label', 'est-stat-label', etiqueta);
      label.setAttribute('for', idAttr);
      const val = crearElemento('span', 'est-stat-value');
      head.append(label, val);

      const progress = crearElemento('progress', 'est-progress est-level-ok');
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

    // Columna 3: Acción actual, delivery y reiniciar
    const statusBox = crearElemento('div', 'est-hud-block est-status');
    const accionEl = crearElemento('p', 'est-status-line');
    const deliveryEl = crearElemento('p', 'est-status-line');
    const btnReiniciar = crearElemento(
      'button',
      'est-btn est-reset-btn',
      t('Reiniciar', 'Reset')
    );
    btnReiniciar.type = 'button';
    statusBox.append(accionEl, deliveryEl, btnReiniciar);

    hud.append(hudTime, statsSection, statusBox);
    root.append(room, hud);
    contenedor.append(root);

    return {
      root,
      room,
      charEl,
      botonesZona,
      menuEl,
      menuTitle,
      menuItems,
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
      rentaEl,
      rentaAvisoEl,
      btnReiniciar,
    };
  }

  function actualizarMenuZona(inst) {
    const { estado, zonaAbierta, ui } = inst;
    const zonas = Object.keys(ui.botonesZona);
    for (let i = 0; i < zonas.length; i += 1) {
      const z = zonas[i];
      ui.botonesZona[z].setAttribute('aria-expanded', String(z === zonaAbierta));
    }

    if (!zonaAbierta) {
      ui.menuEl.hidden = true;
      return;
    }

    const zonaBtn = ui.botonesZona[zonaAbierta];
    ui.menuTitle.textContent = zonaBtn ? zonaBtn.getAttribute('aria-label') : '';
    const acciones = accionesDeZona(zonaAbierta, estado);

    for (let i = 0; i < ui.menuItems.length; i += 1) {
      const slot = ui.menuItems[i];
      const accionId = acciones[i];
      if (!accionId) {
        slot.btn.hidden = true;
        slot.btn.dataset.accion = '';
      } else {
        const disponible = puedeIniciarAccion(estado, accionId);
        slot.btn.hidden = false;
        slot.btn.dataset.accion = accionId;
        slot.btn.disabled = !disponible;
        slot.labelSpan.textContent = infoAccionMenu(accionId);
        slot.reasonSpan.textContent = disponible ? '' : motivoNoDisponible(estado, accionId);
        slot.reasonSpan.hidden = disponible;
      }
    }

    ui.menuEl.dataset.anchor = zonaAbierta;
    ui.menuEl.hidden = false;
  }

  function actualizarInterfaz(inst) {
    const { estado, velocidad, ui } = inst;

    const minDia = estado.minutosTotales % 1440;
    const hora = Math.floor(minDia / 60);
    const esNoche = hora >= 20 || hora < 6;
    ui.room.classList.toggle('noche', esNoche);

    const posId = estado.accionActual ? estado.accionActual.id : 'idle';
    ui.charEl.className = `est-char est-pos-${posId}`;

    ui.relojEl.textContent = formatearTiempo(estado.minutosTotales);
    ui.dineroEl.textContent = `${t('Dinero', 'Money')}: ${formatearDinero(estado.dinero)}`;

    const e = Math.round(estado.energia);
    const h = Math.round(estado.hambre);
    const v = Math.round(estado.vejiga);

    ui.barEnergia.progress.value = estado.energia;
    ui.barEnergia.progress.className = `est-progress ${claseNivelBarra(estado.energia)}`;
    ui.barEnergia.val.textContent = `${e}%`;

    ui.barHambre.progress.value = estado.hambre;
    ui.barHambre.progress.className = `est-progress ${claseNivelBarra(estado.hambre)}`;
    ui.barHambre.val.textContent = `${h}%`;

    ui.barVejiga.progress.value = estado.vejiga;
    ui.barVejiga.progress.className = `est-progress ${claseNivelBarra(estado.vejiga)}`;
    ui.barVejiga.val.textContent = `${v}%`;

    if (estado.accionActual === null) {
      ui.accionEl.textContent = `${t('Acción', 'Action')}: ${t('Libre', 'Idle')}`;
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

    const minRenta = 1440 - (estado.minutosTotales % 1440);
    const horasRenta = Math.ceil(minRenta / 60);
    ui.rentaEl.textContent = `${t('Renta', 'Rent')}: $${BALANCE.RENTA_DIARIA} ${t('en', 'in')} ${horasRenta} h`;

    ui.btnPausa.setAttribute('aria-pressed', String(velocidad === 0));
    ui.btn1x.setAttribute('aria-pressed', String(velocidad === 1));
    ui.btn3x.setAttribute('aria-pressed', String(velocidad === 3));
    ui.btnPausa.classList.toggle('est-btn-active', velocidad === 0);
    ui.btn1x.classList.toggle('est-btn-active', velocidad === 1);
    ui.btn3x.classList.toggle('est-btn-active', velocidad === 3);

    actualizarMenuZona(inst);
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
    if (instancia.onKeyDown) {
      document.removeEventListener('keydown', instancia.onKeyDown);
    }
    if (instancia.onDocClick) {
      document.removeEventListener('click', instancia.onDocClick);
    }
    ultima = instancia;
    instancia = null;
  }

  function montar(contenedor, { alPagarRenta } = {}) {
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
      alPagarRenta: typeof alPagarRenta === 'function' ? alPagarRenta : null,
      zonaAbierta: null,
      ticksDesdeGuardado: 0,
      timerId: null,
      onPageHide: null,
      onKeyDown: null,
      onDocClick: null,
      ui,
    };

    if (inst.estado.rentasPagadas >= 1 && inst.alPagarRenta) {
      inst.alPagarRenta();
    }

    function cerrarMenu(devolverFoco) {
      const previa = inst.zonaAbierta;
      if (!previa) return;
      inst.zonaAbierta = null;
      actualizarMenuZona(inst);
      if (devolverFoco && ui.botonesZona[previa]) {
        ui.botonesZona[previa].focus();
      }
    }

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

    const zonasIds = Object.keys(ui.botonesZona);
    for (let i = 0; i < zonasIds.length; i += 1) {
      const zonaId = zonasIds[i];
      ui.botonesZona[zonaId].addEventListener('click', function () {
        if (inst.zonaAbierta === zonaId) {
          cerrarMenu(true);
          return;
        }
        inst.zonaAbierta = zonaId;
        actualizarMenuZona(inst);
        const primero = ui.menuItems.find((m) => !m.btn.hidden);
        if (primero) primero.btn.focus();
      });
    }

    for (let i = 0; i < ui.menuItems.length; i += 1) {
      const slot = ui.menuItems[i];
      slot.btn.addEventListener('click', function () {
        const accionId = slot.btn.dataset.accion;
        if (accionId && iniciarAccion(inst.estado, accionId)) {
          guardarEstado(inst.estado);
          inst.ticksDesdeGuardado = 0;
          cerrarMenu(true);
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
        inst.zonaAbierta = null;
        ui.rentaAvisoEl.textContent = '';
        guardarEstado(inst.estado);
        actualizarInterfaz(inst);
      }
    });

    inst.onKeyDown = function (ev) {
      if (ev.key === 'Escape' && inst.zonaAbierta) {
        ev.preventDefault();
        cerrarMenu(true);
      }
    };
    document.addEventListener('keydown', inst.onKeyDown);

    inst.onDocClick = function (ev) {
      if (!inst.zonaAbierta) return;
      if (ui.menuEl.contains(ev.target)) return;
      const btnZona = ev.target.closest ? ev.target.closest('.est-zone') : null;
      if (btnZona && ui.root.contains(btnZona)) return;
      cerrarMenu(true);
    };
    document.addEventListener('click', inst.onDocClick);

    inst.onPageHide = function () {
      guardarEstado(inst.estado);
    };
    globalThis.addEventListener('pagehide', inst.onPageHide);

    inst.timerId = globalThis.setInterval(function () {
      // Los navegadores frenan los timers en pestañas ocultas; mejor pausar que avanzar a medias
      if (inst.velocidad > 0 && !document.hidden) {
        const diaAntes = Math.floor(inst.estado.minutosTotales / 1440);
        const rentasAntes = inst.estado.rentasPagadas;
        const durmiendo =
          inst.estado.accionActual !== null && inst.estado.accionActual.id === 'dormir';
        const factorSueno = durmiendo ? BALANCE.DORMIR_MULTIPLICADOR_VELOCIDAD : 1;
        avanzar(inst.estado, BALANCE.MINUTOS_POR_TICK_1X * inst.velocidad * factorSueno);
        if (Math.floor(inst.estado.minutosTotales / 1440) > diaAntes) {
          if (inst.estado.rentasPagadas > rentasAntes) {
            inst.ui.rentaAvisoEl.textContent = t('Renta pagada (-$30)', 'Rent paid (-$30)');
            if (inst.alPagarRenta) inst.alPagarRenta();
          } else {
            inst.ui.rentaAvisoEl.textContent = t(
              'Renta incompleta (se cobró lo disponible)',
              'Incomplete rent (charged available funds)'
            );
          }
        }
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
    validarEstado,
    hayPartida,
    montar,
    desmontar,
  };
})();
