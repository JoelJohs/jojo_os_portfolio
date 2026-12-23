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
    const B = BALANCE;
    switch (id) {
      case 'trabajar':
        return t(`Trabajar (+$${B.TRABAJAR_PAGO}, ${B.TRABAJAR_DURACION} min)`, `Work (+$${B.TRABAJAR_PAGO}, ${B.TRABAJAR_DURACION} min)`);
      case 'cocinar':
        return t(`Cocinar (-$${B.COCINAR_COSTO}, ${B.COCINAR_DURACION} min)`, `Cook (-$${B.COCINAR_COSTO}, ${B.COCINAR_DURACION} min)`);
      case 'sopa':
        return t(`Hacer sopa (gratis, ${B.SOPA_DURACION} min)`, `Make soup (free, ${B.SOPA_DURACION} min)`);
      case 'delivery':
        return t(`Pedir delivery (-$${B.DELIVERY_COSTO}, ${B.DELIVERY_ESPERA} min)`, `Order delivery (-$${B.DELIVERY_COSTO}, ${B.DELIVERY_ESPERA} min)`);
      case 'dormir':
        return t('Dormir (hasta 100%)', 'Sleep (until 100%)');
      case 'despertar':
        return t('Despertar', 'Wake up');
      case 'bano':
        return t(`Ir al baño (${B.BANO_DURACION} min)`, `Use bathroom (${B.BANO_DURACION} min)`);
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
        return t(`Solo con menos de $${BALANCE.SOPA_MAX_DINERO}`, `Only under $${BALANCE.SOPA_MAX_DINERO}`);
      }
      if (estado.hambre > BALANCE.SOPA_MAX_HAMBRE) {
        return t(`Solo con hambre ≤ ${BALANCE.SOPA_MAX_HAMBRE}%`, `Only at ≤ ${BALANCE.SOPA_MAX_HAMBRE}% hunger`);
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

  // Base probada para el cuarto 2.5D de The Devs.
  // Ejes en cuadros: x = hacia abajo-derecha, y = hacia abajo-izquierda, z = altura.
  const iso = (x, y, z = 0) => [(x - y) * 20, (x + y) * 10 - z * 22];
  const cara = (puntos, color, luz = 1) =>
    `<polygon points="${puntos.map((p) => iso(...p).join()).join(' ')}" fill="${color}"${luz < 1 ? ` style="filter:brightness(${luz})"` : ''}/>`;

  // Caja con 3 caras visibles: arriba (clara), izquierda (media) y derecha (oscura)
  const caja = (x, y, z, w, d, h, color) =>
    cara([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], color, 0.82) +
    cara([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], color, 0.64) +
    cara([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], color);
  // Rectángulos pegados a cada pared del fondo
  const enParedX = (y, z, d, h, color) => cara([[0, y, z], [0, y + d, z], [0, y + d, z + h], [0, y, z + h]], color);
  const enParedY = (x, z, w, h, color) => cara([[x, 0, z], [x + w, 0, z], [x + w, 0, z + h], [x, 0, z + h]], color);

  const ANCHO = 13, FONDO = 9, ALTO = 5;
  const piso = () => {
    let s = caja(0, 0, -0.4, ANCHO, FONDO, 0.4, '#8b6344');
    for (let x = 0; x < ANCHO; x += 1) for (let y = 0; y < FONDO; y += 1)
      if ((x + y) % 2) s += cara([[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], '#9a7050');
    return s;
  };
  const paredes = () =>
    enParedX(0, 0, FONDO, ALTO, '#b4c4dc') + enParedY(0, 0, ANCHO, ALTO, '#cbd7e8') +
    enParedX(0, 0, FONDO, 0.3, '#7d8ea8') + enParedY(0, 0, ANCHO, 0.3, '#8fa0ba') +
    enParedX(3.2, 1.9, 3.2, 2.3, '#445572') + `<g class="est-cielo">${enParedX(3.4, 2.1, 2.8, 1.9, '#7cc4fa')}</g>` +
    enParedX(3.5, 2.1, 0.8, 0.9, '#5b7296') + enParedX(4.4, 2.1, 0.7, 1.3, '#4a6085') + enParedX(5.2, 2.1, 0.8, 0.7, '#647ba1');

  // Un grupo por zona, en orden de fondo a frente: lo que va delante se dibuja después
  const MUEBLES = {
    cocina:
      caja(0.2, 0, 0, 1.4, 1.4, 3.6, '#dbe4ee') + cara([[0.4, 1.4, 2.3], [1.4, 1.4, 2.3], [1.4, 1.4, 2.4], [0.4, 1.4, 2.4]], '#64748b') +
      caja(1.7, 0, 0, 3, 1.3, 1.5, '#64748b') + caja(1.7, 0, 1.5, 3, 1.4, 0.15, '#f1f5f9') +
      caja(3.2, 0.3, 1.65, 0.8, 0.7, 0.45, '#ef4444') + enParedY(1.9, 3.1, 2.7, 1.2, '#94a3b8'),
    laptop:
      caja(5.8, 0.2, 0, 0.25, 1.4, 1.4, '#4a3020') + caja(8.4, 0.2, 0, 0.25, 1.4, 1.4, '#4a3020') +
      caja(5.6, 0.1, 1.4, 3.2, 1.6, 0.18, '#7c5238') +
      caja(6.5, 0.6, 1.58, 1.3, 0.8, 0.08, '#334155') + caja(6.5, 0.5, 1.6, 1.3, 0.1, 1, '#1e293b') +
      `<g class="est-pantalla">${cara([[6.6, 0.6, 1.72], [7.7, 0.6, 1.72], [7.7, 0.6, 2.5], [6.6, 0.6, 2.5]], '#7dd3fc')}</g>` +
      caja(8.1, 0.7, 1.58, 0.3, 0.3, 0.35, '#f8fafc'),
    bano:
      caja(9.7, 0, 0, 0.2, 2.6, 1.9, '#a9b9d0') + enParedY(10.2, 2.4, 2, 1.7, '#93c5fd') +
      caja(10.7, 0, 0, 1.2, 0.6, 1.9, '#e2e8f0') + caja(10.8, 0.6, 0, 1, 1.2, 0.95, '#f8fafc') +
      cara([[11, 0.8, 0.96], [11.6, 0.8, 0.96], [11.6, 1.6, 0.96], [11, 1.6, 0.96]], '#7dd3fc'),
    cama:
      caja(0, 3, 0, 0.3, 3.2, 1.9, '#573826') + caja(0.3, 3, 0, 4, 3.2, 0.5, '#6b4731') +
      caja(0.3, 3.1, 0.5, 3.9, 3, 0.45, '#f1f5f9') + caja(1.7, 3, 0.55, 2.6, 3.2, 0.5, '#2563eb') +
      caja(0.5, 3.6, 0.95, 0.9, 2, 0.25, '#ffffff'),
    telefono:
      caja(0.1, 7.2, 0, 1.3, 1.3, 1.2, '#7c5238') + caja(0.4, 7.5, 1.2, 0.7, 0.7, 0.2, '#0f172a') + caja(0.4, 7.6, 1.4, 0.7, 0.25, 0.2, '#38bdf8'),
  };
  const ALFOMBRA = cara([[5.5, 3.6], [10, 3.6], [10, 7], [5.5, 7]], '#b45309') + cara([[5.8, 3.9], [9.7, 3.9], [9.7, 6.7], [5.8, 6.7]], '#d97706');

  // Personaje con los pies en (0,0) del grupo; se mueve con transform: translate(iso(x, y))
  const PERSONA = `<ellipse cx="0" cy="0" rx="13" ry="6" fill="#000" opacity=".25"/>
  <path d="M-7-16h6v16h-6zM1-16h6v16h-6z" fill="#1e293b"/><path d="M-9-36H9v21H-9z" fill="#2563eb"/>
  <path d="M-13-35h4v15h-4zM9-35h4v15H9z" fill="#1d4ed8"/><path d="M-7-51H7v15H-7z" fill="#f5cfa0"/><path d="M-8-55H8v7H-8z" fill="#1e1b2e"/>`;
  const LUGARES = { idle: [7.5, 5.2], trabajar: [7.2, 2.4], cocinar: [3.4, 2.2], sopa: [3.4, 2.2], bano: [11.3, 2.6], limpiar: [6, 6], desmayo: [7.5, 5.2], dormir: [3.4, 4.7, 1.1] };

  const escena = (accion = 'idle') => `<svg viewBox="-190 -120 460 355" shape-rendering="crispEdges" aria-hidden="true">
  ${piso()}${paredes()}${ALFOMBRA}${Object.entries(MUEBLES).map(([id, m]) => `<g data-mueble="${id}">${m}</g>`).join('')}
  <g class="est-persona" style="transform:translate(${iso(...LUGARES[accion]).map((n) => `${n}px`).join()})"><g class="est-pose-${accion}">${PERSONA}</g></g></svg>`;

  // Área clicable de cada mueble en % del SVG: [left, top, width, height]
  const ZONAS_PCT = {"cocina":[36.1,12.1,25.7,38.6],"laptop":[58.3,37.4,20.9,25.3],"bano":[72.2,37.1,22.2,35],"cama":[14.3,30.5,32.6,32.9],"telefono":[4.8,46.4,11.3,15.3]};

  // --- Estado de montaje e interfaz ---

  let instancia = null;
  // Se conserva en memoria: al cambiar idioma o sección no se pierde la pausa, ni la partida si localStorage está bloqueado
  let ultima = null;

  // Otra pestaña guardó: se adopta su partida, para no pisarla con la de esta
  globalThis.addEventListener?.('storage', (ev) => {
    if (ev.key !== STORAGE_KEY) return;
    for (const inst of [instancia, ultima]) if (inst) inst.estado = cargarEstado();
    if (instancia) actualizarInterfaz(instancia);
  });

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

    // --- Cuarto isométrico 2.5D ---
    const room = crearElemento('div', 'est-room');
    const escenaEl = crearElemento('div', 'est-escena');
    escenaEl.innerHTML = escena();

    const personaEl = escenaEl.querySelector('.est-persona');
    const poseEl = personaEl ? personaEl.firstElementChild : null;

    // 5 zonas interactivas (<button> reales): cocina antes de cama y laptop; laptop antes de bano
    const zonasDef = [
      { id: 'cocina', nombre: t('Cocina', 'Kitchen') },
      { id: 'cama', nombre: t('Cama', 'Bed') },
      { id: 'laptop', nombre: t('Laptop', 'Laptop') },
      { id: 'bano', nombre: t('Baño', 'Bathroom') },
      { id: 'telefono', nombre: t('Teléfono', 'Phone') },
    ];

    const botonesZona = {};
    for (let i = 0; i < zonasDef.length; i += 1) {
      const def = zonasDef[i];
      const [left, top, width, height] = ZONAS_PCT[def.id];
      const btn = crearElemento('button', `est-zone est-zone-${def.id}`);
      btn.type = 'button';
      btn.dataset.zona = def.id;
      btn.setAttribute('aria-label', def.nombre);
      btn.setAttribute('aria-expanded', 'false');
      btn.style.left = `${left}%`;
      btn.style.top = `${top}%`;
      btn.style.width = `${width}%`;
      btn.style.height = `${height}%`;

      const tag = crearElemento('span', 'est-zone-tag', def.nombre);
      tag.setAttribute('aria-hidden', 'true');
      btn.append(tag);
      botonesZona[def.id] = btn;
      escenaEl.append(btn);
    }

    // Menú contextual de zona (se crea una sola vez, sin innerHTML por tick)
    const menuEl = crearElemento('div', 'est-menu');
    menuEl.hidden = true;
    const menuTitle = crearElemento('div', 'est-menu-title');
    menuEl.append(menuTitle);

    const menuItems = [];
    for (let i = 0; i < 2; i += 1) {
      const itemBtn = crearElemento('button', 'est-menu-item');
      itemBtn.type = 'button';
      const labelSpan = crearElemento('span', 'est-menu-label');
      const reasonSpan = crearElemento('span', 'est-menu-reason');
      itemBtn.append(labelSpan, reasonSpan);
      menuEl.append(itemBtn);
      menuItems.push({ btn: itemBtn, labelSpan, reasonSpan });
    }

    room.append(escenaEl, menuEl);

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
      personaEl,
      poseEl,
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

  function posicionarMenuZona(inst) {
    const { zonaAbierta, ui } = inst;
    const zonaBtn = zonaAbierta ? ui.botonesZona[zonaAbierta] : null;
    if (!zonaBtn || !ui.room.getBoundingClientRect || !zonaBtn.getBoundingClientRect) return;

    const roomRect = ui.room.getBoundingClientRect();
    const zoneRect = zonaBtn.getBoundingClientRect();
    const menuRect = ui.menuEl.getBoundingClientRect();
    if (!roomRect.width || !roomRect.height) return;

    const pad = 8;
    const gap = 8;
    const w = menuRect.width;
    const h = menuRect.height;

    const rightX = zoneRect.right - roomRect.left + gap;
    const leftX = zoneRect.left - roomRect.left - w - gap;
    const centerX = zoneRect.left - roomRect.left + (zoneRect.width - w) / 2;

    let left;
    let top = zoneRect.top - roomRect.top;

    if (rightX + w <= roomRect.width - pad) {
      left = rightX;
    } else if (leftX >= pad) {
      left = leftX;
    } else {
      left = centerX;
      const aboveY = zoneRect.top - roomRect.top - h - gap;
      const belowY = zoneRect.bottom - roomRect.top + gap;
      if (aboveY >= pad) top = aboveY;
      else if (belowY + h <= roomRect.height - pad) top = belowY;
    }

    const maxLeft = Math.max(pad, roomRect.width - w - pad);
    const maxTop = Math.max(pad, roomRect.height - h - pad);
    ui.menuEl.style.left = `${Math.min(Math.max(pad, left), maxLeft)}px`;
    ui.menuEl.style.top = `${Math.min(Math.max(pad, top), maxTop)}px`;
  }

  function actualizarMenuZona(inst, reposicionar) {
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
    if (reposicionar) posicionarMenuZona(inst);
  }

  function actualizarInterfaz(inst) {
    const { estado, velocidad, ui } = inst;

    const minDia = estado.minutosTotales % 1440;
    const hora = Math.floor(minDia / 60);
    const esNoche = hora >= 20 || hora < 6;
    ui.room.classList.toggle('noche', esNoche);
    // El aviso de renta dura hasta el amanecer, para que el del día siguiente se note
    if (!esNoche) ui.rentaAvisoEl.textContent = '';

    const accionId = estado.accionActual ? estado.accionActual.id : 'idle';
    ui.room.classList.toggle('est-trabajando', accionId === 'trabajar');

    if (ui.personaEl) {
      const lugar = LUGARES[accionId] || LUGARES.idle;
      const [px, py] = iso(...lugar);
      ui.personaEl.style.transform = `translate(${px}px, ${py}px)`;
    }
    if (ui.poseEl) {
      ui.poseEl.setAttribute('class', `est-pose-${accionId}`);
    }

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
        actualizarMenuZona(inst, true);
        const primero = ui.menuItems.find((m) => !m.btn.hidden);
        if (primero && !primero.btn.disabled) primero.btn.focus();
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
      cerrarMenu(false); // El foco se queda en lo que se acaba de pulsar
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
            inst.ui.rentaAvisoEl.textContent = t(`Renta pagada (-$${BALANCE.RENTA_DIARIA})`, `Rent paid (-$${BALANCE.RENTA_DIARIA})`);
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
