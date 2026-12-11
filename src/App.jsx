import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';

const APP_VERSION = 'v1.3.9';
const STORAGE_KEY = 'dubante_celulares_persistent_data';
const SYNC_ROW_ID = 'duban_taller_main_state';
const ROLE_PREF_KEY = 'duban_taller_selected_role';
const SESSION_USER_KEY = 'duban_taller_pin_session_v1';

const SUPABASE_URL = 'https://qynuomrlffenkhcklhyu.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_LNkULYrK7V6PVnhhIOzfeQ_-A1b9Doe';

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

const INITIAL_APP_USERS = [
  {
    id: 'usr-dueno-1',
    username: 'dueno',
    displayName: 'Administrador Principal',
    pin: '123456',
    role: 'dueno',
    active: true,
    createdAt: '2026-12-06T00:00:00.000Z',
  },
  {
    id: 'usr-trabajador-1',
    username: 'trabajador',
    displayName: 'Trabajador Taller',
    pin: '654321',
    role: 'trabajador',
    active: true,
    createdAt: '2026-12-06T00:00:00.000Z',
  },
];

const sanitizeUsernameInput = (val) =>
  String(val || '')
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '')
    .slice(0, 24);

const sanitizeSixDigitPin = (val) =>
  String(val || '')
    .replace(/[^0-9]/g, '')
    .slice(0, 6);

const resolveUserRole = (userOrEmail, preferredRole = 'dueno') => {
  if (userOrEmail && typeof userOrEmail === 'object') {
    if (userOrEmail.role === 'trabajador') return 'trabajador';
    if (userOrEmail.role === 'dueno') return 'dueno';
  }
  const clean = String(
    typeof userOrEmail === 'string' ? userOrEmail : userOrEmail?.username || userOrEmail?.email || ''
  )
    .trim()
    .toLowerCase();
  if (clean.startsWith('trabajador')) return 'trabajador';
  if (preferredRole === 'trabajador' && !clean) return 'trabajador';
  return 'dueno';
};

const getActorLabel = (userOrEmail, preferredRole = 'dueno') => {
  const role = resolveUserRole(userOrEmail, preferredRole);
  if (userOrEmail && typeof userOrEmail === 'object') {
    const labelName = userOrEmail.displayName || userOrEmail.username;
    if (labelName) {
      return role === 'trabajador' ? `Trabajador (${labelName})` : `Administrador (${labelName})`;
    }
  }
  return role === 'trabajador' ? 'Trabajador' : 'Administrador';
};

// Catálogo base organizado por Marca -> Línea / Serie numérica -> Modelos exactos
const INITIAL_DEVICE_CATALOG = [
  {
    id: 'iphone',
    name: 'iPhone',
    series: [
      {
        id: 'iphone_6_8_se',
        name: 'Línea 6 / 7 / 8 / SE',
        models: [
          'iPhone 6',
          'iPhone 6 Plus',
          'iPhone 6s',
          'iPhone 6s Plus',
          'iPhone 7',
          'iPhone 7 Plus',
          'iPhone 8',
          'iPhone 8 Plus',
          'iPhone SE (1.ª gen.)',
          'iPhone SE (2.ª gen.)',
          'iPhone SE (3.ª gen.)',
        ],
      },
      {
        id: 'iphone_x_xs_xr',
        name: 'Línea X / XR / XS',
        models: ['iPhone X', 'iPhone XR', 'iPhone XS', 'iPhone XS Max'],
      },
      {
        id: 'iphone_11',
        name: 'Línea 11',
        models: ['iPhone 11', 'iPhone 11 Pro', 'iPhone 11 Pro Max'],
      },
      {
        id: 'iphone_12',
        name: 'Línea 12',
        models: ['iPhone 12', 'iPhone 12 mini', 'iPhone 12 Pro', 'iPhone 12 Pro Max'],
      },
      {
        id: 'iphone_13',
        name: 'Línea 13',
        models: ['iPhone 13', 'iPhone 13 mini', 'iPhone 13 Pro', 'iPhone 13 Pro Max'],
      },
      {
        id: 'iphone_14',
        name: 'Línea 14',
        models: ['iPhone 14', 'iPhone 14 Plus', 'iPhone 14 Pro', 'iPhone 14 Pro Max'],
      },
      {
        id: 'iphone_15',
        name: 'Línea 15',
        models: ['iPhone 15', 'iPhone 15 Plus', 'iPhone 15 Pro', 'iPhone 15 Pro Max'],
      },
      {
        id: 'iphone_16',
        name: 'Línea 16',
        models: ['iPhone 16', 'iPhone 16 Plus', 'iPhone 16 Pro', 'iPhone 16 Pro Max', 'iPhone 16e'],
      },
      {
        id: 'iphone_17_18',
        name: 'Línea 17 / 18',
        models: [
          'iPhone 17',
          'iPhone 17 Air',
          'iPhone 17 Pro',
          'iPhone 17 Pro Max',
          'iPhone 18 Pro',
          'iPhone 18 Pro Max',
        ],
      },
    ],
  },
  {
    id: 'samsung',
    name: 'Samsung',
    series: [
      {
        id: 'samsung_linea_a',
        name: 'Línea A (A0x / A1x / A2x / A3x / A5x / A7x)',
        models: [
          'Samsung A01',
          'Samsung A02',
          'Samsung A02s',
          'Samsung A03',
          'Samsung A03 Core',
          'Samsung A03s',
          'Samsung A04',
          'Samsung A04e',
          'Samsung A04s',
          'Samsung A05',
          'Samsung A05s',
          'Samsung A06',
          'Samsung A07',
          'Samsung A10',
          'Samsung A10s',
          'Samsung A11',
          'Samsung A12',
          'Samsung A13',
          'Samsung A14 4G',
          'Samsung A14 5G',
          'Samsung A15 4G',
          'Samsung A15 5G',
          'Samsung A16 4G',
          'Samsung A16 5G',
          'Samsung A17',
          'Samsung A20',
          'Samsung A20s',
          'Samsung A21s',
          'Samsung A22 4G',
          'Samsung A22 5G',
          'Samsung A23',
          'Samsung A24',
          'Samsung A25 5G',
          'Samsung A26',
          'Samsung A27',
          'Samsung A30',
          'Samsung A30s',
          'Samsung A31',
          'Samsung A32 4G',
          'Samsung A32 5G',
          'Samsung A33 5G',
          'Samsung A34 5G',
          'Samsung A35 5G',
          'Samsung A36',
          'Samsung A37',
          'Samsung A50',
          'Samsung A51',
          'Samsung A52',
          'Samsung A52s 5G',
          'Samsung A53 5G',
          'Samsung A54 5G',
          'Samsung A55 5G',
          'Samsung A56',
          'Samsung A57',
          'Samsung A70',
          'Samsung A71',
          'Samsung A72',
        ],
      },
      {
        id: 'samsung_linea_s',
        name: 'Línea S (S10 / S20 / S21 / S22 / S23 / S24 / S25)',
        models: [
          'Samsung S10',
          'Samsung S10e',
          'Samsung S10+',
          'Samsung S20',
          'Samsung S20 FE',
          'Samsung S20 Ultra',
          'Samsung S21',
          'Samsung S21 FE',
          'Samsung S21 Ultra',
          'Samsung S22',
          'Samsung S22+',
          'Samsung S22 Ultra',
          'Samsung S23',
          'Samsung S23 FE',
          'Samsung S23+',
          'Samsung S23 Ultra',
          'Samsung S24',
          'Samsung S24 FE',
          'Samsung S24+',
          'Samsung S24 Ultra',
          'Samsung S25',
          'Samsung S25 Ultra',
        ],
      },
      {
        id: 'samsung_linea_z_note_j',
        name: 'Línea Z (Flip / Fold) / Note / J',
        models: [
          'Samsung Z Flip 3',
          'Samsung Z Flip 4',
          'Samsung Z Flip 5',
          'Samsung Z Flip 6',
          'Samsung Z Fold 3',
          'Samsung Z Fold 4',
          'Samsung Z Fold 5',
          'Samsung Z Fold 6',
          'Samsung Note 8',
          'Samsung Note 9',
          'Samsung Note 10',
          'Samsung Note 10+',
          'Samsung Note 20',
          'Samsung Note 20 Ultra',
          'Samsung J4+',
          'Samsung J6+',
          'Samsung J7 Prime',
        ],
      },
    ],
  },
  {
    id: 'xiaomi',
    name: 'Xiaomi / Redmi / Poco',
    series: [
      {
        id: 'redmi_note_series',
        name: 'Línea Redmi Note',
        models: [
          'Redmi Note 7',
          'Redmi Note 8',
          'Redmi Note 8 Pro',
          'Redmi Note 9',
          'Redmi Note 9S',
          'Redmi Note 9 Pro',
          'Redmi Note 10',
          'Redmi Note 10S',
          'Redmi Note 10 Pro',
          'Redmi Note 11',
          'Redmi Note 11S',
          'Redmi Note 11 Pro',
          'Redmi Note 12',
          'Redmi Note 12S',
          'Redmi Note 12 Pro',
          'Redmi Note 13',
          'Redmi Note 13 5G',
          'Redmi Note 13 Pro',
          'Redmi Note 13 Pro Plus',
          'Redmi Note 14',
          'Redmi Note 14 5G',
          'Redmi Note 14 Pro',
          'Redmi Note 14 Pro Plus',
          'Redmi Note 15',
          'Redmi Note 15 Pro',
          'Redmi Note 15 Pro Plus',
          'Redmi Note 17',
        ],
      },
      {
        id: 'redmi_poco_mi',
        name: 'Línea Redmi / Poco / Mi',
        models: [
          'Redmi 9',
          'Redmi 9A',
          'Redmi 9C',
          'Redmi 9T',
          'Redmi 10',
          'Redmi 10C',
          'Redmi 12',
          'Redmi 12C',
          'Redmi 13',
          'Redmi 13C',
          'Redmi 14C',
          'Redmi 15',
          'Redmi 15C',
          'Redmi A1',
          'Redmi A2',
          'Redmi A3',
          'Redmi A5',
          'Poco M5',
          'Poco X5 Pro',
          'Poco X6 Pro',
          'Poco X7 Pro',
          'Xiaomi 13T',
          'Xiaomi 14T',
          'Xiaomi Mi 10T',
          'Xiaomi Mi 11T Pro',
          'Redmi Pad 2',
        ],
      },
    ],
  },
  {
    id: 'motorola',
    name: 'Motorola',
    series: [
      {
        id: 'moto_g_series',
        name: 'Línea Moto G',
        models: [
          'Moto G7',
          'Moto G8',
          'Moto G9 Play',
          'Moto G13',
          'Moto G14',
          'Moto G15',
          'Moto G16',
          'Moto G17 Power',
          'Moto G20',
          'Moto G22',
          'Moto G23',
          'Moto G24',
          'Moto G30',
          'Moto G31',
          'Moto G32',
          'Moto G34',
          'Moto G41',
          'Moto G50 5G',
          'Moto G52',
          'Moto G53',
          'Moto G54 5G',
          'Moto G55 5G',
          'Moto G60',
          'Moto G77',
          'Moto G82',
          'Moto G84',
          'Moto G85',
        ],
      },
      {
        id: 'moto_e_edge_series',
        name: 'Línea Moto E / Edge / One',
        models: [
          'Moto E6i',
          'Moto E6s',
          'Moto E7',
          'Moto E7 Plus',
          'Moto E13',
          'Moto E14',
          'Moto E15',
          'Moto E20',
          'Moto E22',
          'Moto E40',
          'Moto Edge 30',
          'Moto Edge 40',
          'Moto Edge 40 Neo',
          'Moto Edge 50 Fusion',
          'Moto Edge 50 Pro',
          'Moto Edge 60 Fusion',
          'Motorola One Fusion',
        ],
      },
    ],
  },
  {
    id: 'honor',
    name: 'Honor',
    series: [
      {
        id: 'honor_x_num',
        name: 'Línea Honor X / Numérica',
        models: [
          'Honor X5',
          'Honor X5b',
          'Honor X5b Plus',
          'Honor X5c',
          'Honor X6',
          'Honor X6a',
          'Honor X6b',
          'Honor X6b Plus',
          'Honor X6s',
          'Honor X7',
          'Honor X7a',
          'Honor X7b',
          'Honor X7c',
          'Honor X8',
          'Honor X8a',
          'Honor X8b',
          'Honor X8d',
          'Honor X9a',
          'Honor X9b',
          'Honor 90 Lite',
          'Honor 200 Smart',
          'Honor 400 Smart',
          'Honor Magic 5 Lite',
          'Honor Magic 6 Lite',
          'Honor Magic 7 Lite',
          'Honor Pad X8a',
        ],
      },
    ],
  },
  {
    id: 'tecno_infinix',
    name: 'Tecno / Infinix',
    series: [
      {
        id: 'tecno_spark_line',
        name: 'Tecno Spark / Pop / Camon',
        models: [
          'Tecno Spark Go 1',
          'Tecno Spark Go 2',
          'Tecno Spark Go 2024',
          'Tecno Spark 8C',
          'Tecno Spark 10C',
          'Tecno Spark 10 Pro',
          'Tecno Spark 20',
          'Tecno Spark 20C',
          'Tecno Spark 30',
          'Tecno Spark 30C',
          'Tecno Spark 50',
          'Tecno Pop 8',
          'Tecno Camon 30',
        ],
      },
      {
        id: 'infinix_hot_smart_note',
        name: 'Infinix Hot / Smart / Note',
        models: [
          'Infinix Hot 20',
          'Infinix Hot 30',
          'Infinix Hot 30i',
          'Infinix Hot 40i',
          'Infinix Hot 50i',
          'Infinix Hot 50 Pro+',
          'Infinix Hot 60 Pro+',
          'Infinix Smart 7',
          'Infinix Smart 8',
          'Infinix Smart 9',
          'Infinix Smart 10',
          'Infinix Smart 20',
          'Infinix Note 30',
          'Infinix Note 40',
          'Infinix Note Edge 5G',
          'Infinix Note 60 Pro',
        ],
      },
    ],
  },
  {
    id: 'otras_marcas',
    name: 'Realme / Vivo / Oppo / ZTE',
    series: [
      {
        id: 'realme_line',
        name: 'Realme',
        models: [
          'Realme C51',
          'Realme C53',
          'Realme C55',
          'Realme C61',
          'Realme C65',
          'Realme C67 4G',
          'Realme C71',
          'Realme Note 50',
          'Realme Note 60',
        ],
      },
      {
        id: 'vivo_line',
        name: 'Vivo',
        models: [
          'Vivo Y03',
          'Vivo Y04',
          'Vivo Y16',
          'Vivo Y17s',
          'Vivo Y19s',
          'Vivo Y21s',
          'Vivo Y22',
          'Vivo Y27 4G',
          'Vivo Y28',
          'Vivo Y35',
          'Vivo Y36',
        ],
      },
      {
        id: 'oppo_zte_nokia',
        name: 'Oppo / ZTE / Nokia / TCL',
        models: [
          'Oppo A18',
          'Oppo A20',
          'Oppo A40',
          'Oppo A54',
          'Oppo A57',
          'Oppo A58 5G',
          'Oppo A60',
          'Oppo A78',
          'Oppo A80',
          'Oppo A5 Pro 5G',
          'ZTE Blade A35e',
          'ZTE Blade A54',
          'ZTE Blade A55',
          'ZTE Blade A56',
          'ZTE Blade V50',
          'ZTE Blade V50 Vita',
          'Nokia C21 Plus',
          'Nokia G11',
          'Nokia G21',
          'TCL 40 SE',
        ],
      },
    ],
  },
  {
    id: 'insumos_taller',
    name: 'Insumos y Accesorios',
    series: [
      {
        id: 'insumos_list',
        name: 'Cables, Cargadores e Insumos',
        models: [
          'Cargador Tipo C 4A / 6A',
          'Cubo iPhone 20W / Caja Morada',
          'Cargador Samsung 25W',
          'Cable Tipo C 2 metros',
          'Cable Lightning iPhone',
          'Audífonos Tipo C / Inalámbricos',
          'Alcohol isopropílico / Goteros',
          'Estaño / Pega transparente / Cinta',
          'Control Wireless X3 / Play 4',
          'Memoria Micro SD / USB',
        ],
      },
    ],
  },
];

const INITIAL_PART_PRESETS = [
  'Cambio de pantalla',
  'Cambio de batería',
  'Cambio de pin de carga',
  'Cambio de flex de carga',
  'Cambio de flex power / volumen',
  'Cambio de tapa trasera',
  'Cambio de glass / táctil',
  'Limpieza por humedad / sulfato',
  'Mantenimiento general y limpieza',
  'Cambio de parlante / auricular',
  'Cambio de micrófono',
  'Cambio de cámara trasera / frontal',
  'Reballing / Reparación de placa',
  'Liberación / Software / Cuenta',
  'LCD',
  'AMOLED',
  'JK',
  'GX',
  'Incell con marco',
  'LCD sin marco',
  'Vidrio templado',
  'Vidrio antiespía',
  'Talco',
  'Forro / Silicon',
  'Forro Space',
  'Aritos de cámara',
  'Bandeja SIM',
];

const INITIAL_SUPPLIERS = [
  'Local 57 San Andrecito',
  'Distribuidora Norte Tech',
  'Repuestos Express BAQ',
  'MegaRepuestos Centro',
  'Accesorios del Caribe',
  'AliExpress / China',
];

const INITIAL_TRAY_OPTIONS = [
  { id: 'con_bandeja', label: 'Con bandeja SIM' },
  { id: 'sin_carro', label: 'Sin carro (sin bandeja)' },
  { id: 'sin_tapa', label: 'Sin tapa / sin accesorios' },
];

const INITIAL_PRODUCT_CATEGORIES = [
  'Celular',
  'Scooter',
  'Aire acondicionado',
  'Bafle',
  'Otro',
];

const HERO_KPI_OPTIONS = [
  { id: 'pendingBalance', label: 'Saldo por cobrar' },
  { id: 'deliveredCount', label: 'Arreglos entregados' },
  { id: 'activeRepairs', label: 'Equipos en taller' },
  { id: 'totalCollectedAll', label: 'Total recaudado histórico' },
  { id: 'phoneSalesIncome', label: 'Ventas de celulares' },
  { id: 'pendingOrders', label: 'Pedidos pendientes' },
  { id: 'chinaOrders', label: 'Pedidos AliExpress / China' },
  { id: 'availablePhones', label: 'Celulares disponibles' },
];

const DEFAULT_DATA = {
  shopName: 'Dubante de celulares',
  ownerName: 'Duban Taller',
  shopPhone: '',
  shopAddress: '',
  shopLogo: '/logotipo%20duban.jpg',
  theme: 'dark',
  currency: 'COP',
  repairs: [],
  orders: [],
  chinaOrders: [],
  wishes: [],
  phones: [],
  phoneSales: [],
  suppliers: INITIAL_SUPPLIERS,
  trayOptions: INITIAL_TRAY_OPTIONS,
  productCategories: INITIAL_PRODUCT_CATEGORIES,
  showBrandPicker: false,
  showSupplierPicker: true,
  waRepairTemplate: 'Hola {cliente}, te escribimos de {taller}. Tu {equipo} ({trabajo}) ya está LISTO para entregar. Orden #{orden}.{saldo_texto}',
  waSaleTemplate: 'Hola {cliente}, gracias por tu compra en {taller}. Adjuntamos el detalle de tu {producto} por {total}.',
  shopSocial: '@dubantaller',
  shopEmail: '',
  shopBankInfo: '',
  heroSlots: ['pendingBalance', 'deliveredCount'],
  deviceCatalog: INITIAL_DEVICE_CATALOG,
  partPresets: INITIAL_PART_PRESETS,
  appUsers: INITIAL_APP_USERS,
  nextOrderNumber: 1001,
  firstOpenedAt: null,
  lastBackupAt: null,
  updatedAt: null,
};

const REPAIR_STATUSES = [
  { id: 'recibido', label: 'Recibido', color: '#25D366', bg: 'rgba(37, 211, 102, 0.16)' },
  { id: 'en_proceso', label: 'En reparación', color: '#FBBF24', bg: 'rgba(245, 158, 11, 0.18)' },
  { id: 'listo', label: 'Listo', color: '#34D399', bg: 'rgba(16, 185, 129, 0.18)' },
  { id: 'entregado', label: 'Entregado', color: '#94A3B8', bg: 'rgba(148, 163, 184, 0.18)' },
];

const ORDER_STATUSES = [
  { id: 'pendiente', label: 'Por pedir', color: '#FBBF24', bg: 'rgba(245, 158, 11, 0.18)' },
  { id: 'encargado', label: 'Encargado', color: '#25D366', bg: 'rgba(37, 211, 102, 0.16)' },
  { id: 'recibido', label: 'Recibido', color: '#34D399', bg: 'rgba(16, 185, 129, 0.18)' },
];

const CHINA_ORDER_STATUSES = [
  { id: 'por_pedir', label: 'Por pedir', color: '#FBBF24', bg: 'rgba(245, 158, 11, 0.18)' },
  { id: 'en_camino', label: 'En camino', color: '#60A5FA', bg: 'rgba(59, 130, 246, 0.18)' },
  { id: 'recibido', label: 'Recibido', color: '#25D366', bg: 'rgba(37, 211, 102, 0.18)' },
];

const PATTERN_DOTS = [
  { id: 1, x: 40, y: 40 },
  { id: 2, x: 120, y: 40 },
  { id: 3, x: 200, y: 40 },
  { id: 4, x: 40, y: 120 },
  { id: 5, x: 120, y: 120 },
  { id: 6, x: 200, y: 120 },
  { id: 7, x: 40, y: 200 },
  { id: 8, x: 120, y: 200 },
  { id: 9, x: 200, y: 200 },
];

const getIntermediateDot = (fromId, toId) => {
  const pair = `${Math.min(fromId, toId)}-${Math.max(fromId, toId)}`;
  const mids = {
    '1-3': 2,
    '4-6': 5,
    '7-9': 8,
    '1-7': 4,
    '2-8': 5,
    '3-9': 6,
    '1-9': 5,
    '3-7': 5,
  };
  return mids[pair] || null;
};

const formatPatternSequence = (seq) => {
  if (!Array.isArray(seq) || seq.length === 0) return '';
  return seq.join(' → ');
};

const TWENTY_DAYS_MS = 20 * 24 * 60 * 60 * 1000;

const purgeExpiredDeliveredRepairs = (repairsList) => {
  if (!Array.isArray(repairsList)) return [];
  const now = Date.now();
  return repairsList.filter((r) => {
    if (r.status !== 'entregado') return true;
    const refIso = r.deliveredAt || r.createdAt;
    if (!refIso) return true;
    const ts = new Date(refIso).getTime();
    if (Number.isNaN(ts)) return true;
    return now - ts < TWENTY_DAYS_MS;
  });
};

const getRemainingWarrantyDays = (rep) => {
  if (rep.status !== 'entregado') return null;
  const refIso = rep.deliveredAt || rep.createdAt;
  if (!refIso) return 20;
  const ts = new Date(refIso).getTime();
  if (Number.isNaN(ts)) return 20;
  const elapsedDays = Math.floor((Date.now() - ts) / (24 * 60 * 60 * 1000));
  return Math.max(0, 20 - elapsedDays);
};

// Emblema / Logo del taller (soporta PNG/JPG en public/ o logo subido en Configuración)
const BrandLogoMark = ({ logoSrc, size = 40, borderRadius = '12px', theme }) => {
  const candidateSources = useMemo(() => {
    const custom = (logoSrc || '').trim();
    const defaults = [
      '/logotipo%20duban.jpg',
      '/logotipo duban.jpg',
      '/logo-duban.png',
      '/logo-duban.png.jpg',
      '/logo-duban.jpg',
    ];
    if (custom && custom !== '/logo-duban.png') {
      return [custom, ...defaults];
    }
    return defaults;
  }, [logoSrc]);

  const [srcIndex, setSrcIndex] = useState(0);

  useEffect(() => {
    setSrcIndex(0);
  }, [candidateSources]);

  const activeSrc = candidateSources[srcIndex] || null;

  if (activeSrc) {
    return (
      <div
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius,
          overflow: 'hidden',
          backgroundColor: theme.cardSolid,
          border: `1.5px solid ${theme.borderStrong}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.25)',
        }}
      >
        <img
          src={activeSrc}
          alt="Logo Duban Taller"
          onError={() => setSrcIndex((idx) => idx + 1)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      </div>
    );
  }

  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius,
        background: theme.iconCircleBg,
        color: '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 800,
        fontSize: `${Math.round(size * 0.38)}px`,
        flexShrink: 0,
        boxShadow: '0 4px 12px rgba(14, 165, 233, 0.35)',
      }}
    >
      DT
    </div>
  );
};

// Sección plegable estilo acordeón con transición suave estilo iOS
const CollapsibleSection = ({ title, subtitle, isOpen, onToggle, theme, children }) => (
  <section
    style={{
      background: theme.card,
      border: `1px solid ${isOpen ? theme.borderStrong : theme.border}`,
      borderRadius: '18px',
      overflow: 'hidden',
      transition: 'border-color 0.32s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.32s cubic-bezier(0.22, 1, 0.36, 1)',
    }}
  >
    <button
      type="button"
      onClick={onToggle}
      className="ios-tap"
      style={{
        width: '100%',
        padding: '15px 16px',
        background: 'none',
        border: 'none',
        color: theme.textPrimary,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '10px',
        cursor: 'pointer',
        textAlign: 'left',
      }}
    >
      <div>
        <div
          style={{
            fontSize: '14.5px',
            fontWeight: 800,
            color: isOpen ? theme.accentGreenText : theme.textPrimary,
            transition: 'color 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {title}
        </div>
        {subtitle && (
          <div style={{ fontSize: '11px', color: theme.textSecondary, marginTop: '2px' }}>
            {subtitle}
          </div>
        )}
      </div>
      <span
        style={{
          fontSize: '16px',
          fontWeight: 800,
          color: theme.accentGreenText,
          flexShrink: 0,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '24px',
          height: '24px',
          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 0.34s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {isOpen ? '−' : '+'}
      </span>
    </button>

    <div
      style={{
        display: 'grid',
        gridTemplateRows: isOpen ? '1fr' : '0fr',
        opacity: isOpen ? 1 : 0,
        transition:
          'grid-template-rows 0.36s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <div style={{ overflow: 'hidden' }}>
        <div
          style={{
            padding: '0 16px 16px',
            borderTop: `1px solid ${theme.border}`,
            paddingTop: '12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  </section>
);

// Selector jerárquico: Marca -> Línea / Número -> Modelo -> Repuesto (con transiciones suaves estilo iOS)
const HierarchicalCatalogPicker = ({
  catalog,
  partPresets,
  showPartSelector = true,
  storageTags = false,
  includeSupplies = false,
  onSelectResult,
  theme,
}) => {
  const filteredCatalog = useMemo(
    () =>
      (catalog || []).filter((b) =>
        includeSupplies ? true : b.id !== 'insumos_taller' && !String(b.name || '').toLowerCase().includes('insumo')
      ),
    [catalog, includeSupplies]
  );
  const [selectedBrandId, setSelectedBrandId] = useState('');
  const [selectedSeriesId, setSelectedSeriesId] = useState('');
  const [selectedModel, setSelectedModel] = useState('');
  const [selectedPart, setSelectedPart] = useState('');

  const selectedBrand = useMemo(
    () => filteredCatalog.find((b) => b.id === selectedBrandId) || null,
    [catalog, selectedBrandId]
  );

  const selectedSeries = useMemo(() => {
    if (!selectedBrand) return null;
    if (selectedBrand.series.length === 1) return selectedBrand.series[0];
    return selectedBrand.series.find((s) => s.id === selectedSeriesId) || null;
  }, [selectedBrand, selectedSeriesId]);

  const handlePickBrand = (brand) => {
    setSelectedBrandId(brand.id);
    setSelectedModel('');
    setSelectedPart('');
    if (brand.series.length === 1) {
      setSelectedSeriesId(brand.series[0].id);
    } else {
      setSelectedSeriesId('');
    }
  };

  const handlePickSeries = (series) => {
    setSelectedSeriesId(series.id);
    setSelectedModel('');
    setSelectedPart('');
  };

  const handlePickModel = (modelName) => {
    setSelectedModel(modelName);
    if (showPartSelector && selectedPart) {
      onSelectResult(`${selectedPart} ${modelName}`);
    } else {
      onSelectResult(modelName);
    }
  };

  const handlePickPartOrTag = (tagLabel) => {
    setSelectedPart(tagLabel);
    if (selectedModel) {
      if (storageTags) {
        onSelectResult(`${selectedModel} ${tagLabel}`);
      } else {
        onSelectResult(`${tagLabel} ${selectedModel}`);
      }
    } else {
      onSelectResult(tagLabel);
    }
  };

  const handleResetAll = () => {
    setSelectedBrandId('');
    setSelectedSeriesId('');
    setSelectedModel('');
    setSelectedPart('');
  };

  const phoneSpecsTags = ['64GB', '128GB', '256GB', 'Libre', 'Con caja', 'Batería +85%'];
  const stageKey = !selectedBrand
    ? 'brands'
    : !selectedSeries
    ? `series-${selectedBrand.id}`
    : `models-${selectedBrand.id}-${selectedSeries.id}`;

  return (
    <div
      style={{
        backgroundColor: theme.cardSubtle,
        border: `1px solid ${selectedBrand ? theme.borderStrong : theme.border}`,
        borderRadius: '14px',
        padding: '10px 11px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        transition:
          'border-color 0.3s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
        <span
          key={`lbl-${stageKey}`}
          className="ios-chip-stage"
          style={{ fontSize: '11px', fontWeight: 700, color: theme.accentGreenText }}
        >
          {!selectedBrand
            ? 'Elegir predeterminado por marca:'
            : !selectedSeries
            ? `${selectedBrand.name} → Elige línea:`
            : `${selectedBrand.name}${selectedBrand.series.length > 1 ? ` • ${selectedSeries.name}` : ''}`}
        </span>

        {selectedBrand && (
          <div className="ios-chip-stage" style={{ display: 'flex', gap: '8px' }}>
            {selectedBrand.series.length > 1 && selectedSeries && (
              <button
                type="button"
                className="ios-tap"
                onClick={() => {
                  setSelectedSeriesId('');
                  setSelectedModel('');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: theme.textSecondary,
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  padding: '2px 4px',
                }}
              >
                ← Líneas
              </button>
            )}
            <button
              type="button"
              className="ios-tap"
              onClick={handleResetAll}
              style={{
                background: 'none',
                border: 'none',
                color: theme.accentGreenText,
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                padding: '2px 4px',
              }}
            >
              ← Marcas
            </button>
          </div>
        )}
      </div>

      {!selectedBrand && (
        <div key="stage-brands" className="ios-chip-stage" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {filteredCatalog.map((brand) => (
            <button
              key={brand.id}
              type="button"
              className="ios-tap"
              onClick={() => handlePickBrand(brand)}
              style={{
                padding: '6px 10px',
                borderRadius: '999px',
                border: `1px solid ${theme.borderStrong}`,
                backgroundColor: theme.inputBg,
                color: theme.textPrimary,
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {brand.name}
            </button>
          ))}
        </div>
      )}

      {selectedBrand && !selectedSeries && (
        <div
          key={`stage-series-${selectedBrand.id}`}
          className="ios-chip-stage"
          style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}
        >
          {selectedBrand.series.map((ser) => (
            <button
              key={ser.id}
              type="button"
              className="ios-tap"
              onClick={() => handlePickSeries(ser)}
              style={{
                padding: '7px 11px',
                borderRadius: '10px',
                border: `1.5px solid ${theme.accentGreenBright}`,
                background: theme.accentGreenSoft,
                color: theme.accentGreenText,
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {ser.name} ({ser.models.length})
            </button>
          ))}
        </div>
      )}

      {selectedBrand && selectedSeries && (
        <div
          key={`stage-models-${selectedSeries.id}`}
          className="ios-chip-stage"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '5px',
            maxHeight: '124px',
            overflowY: 'auto',
            paddingRight: '2px',
          }}
        >
          {selectedSeries.models.map((mod) => {
            const active = selectedModel === mod;
            return (
              <button
                key={mod}
                type="button"
                className="ios-tap"
                onClick={() => handlePickModel(mod)}
                style={{
                  padding: '6px 9px',
                  borderRadius: '9px',
                  border: active ? `1.5px solid ${theme.accentGreenBright}` : `1px solid ${theme.border}`,
                  backgroundColor: active ? theme.accentGreen : theme.inputBg,
                  color: active ? '#FFFFFF' : theme.textPrimary,
                  fontSize: '11.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.24s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {mod}
              </button>
            );
          })}
        </div>
      )}

      {selectedModel && showPartSelector && (
        <div
          key={`parts-${selectedModel}`}
          className="ios-chip-stage"
          style={{ borderTop: `1px solid ${theme.border}`, paddingTop: '7px' }}
        >
          <div style={{ fontSize: '10.5px', color: theme.textSecondary, marginBottom: '5px' }}>
            Selecciona el repuesto / tipo para <strong>{selectedModel}</strong>:
          </div>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '5px',
              maxHeight: '88px',
              overflowY: 'auto',
            }}
          >
            {(partPresets || []).map((part) => {
              const active = selectedPart === part;
              return (
                <button
                  key={part}
                  type="button"
                  className="ios-tap"
                  onClick={() => handlePickPartOrTag(part)}
                  style={{
                    padding: '5px 9px',
                    borderRadius: '999px',
                    border: active ? `1.5px solid ${theme.accentGreenBright}` : `1px solid ${theme.border}`,
                    backgroundColor: active ? theme.accentGreenSoft : theme.inputBg,
                    color: active ? theme.accentGreenText : theme.textSecondary,
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.24s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  {part}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {selectedModel && storageTags && (
        <div
          key={`tags-${selectedModel}`}
          className="ios-chip-stage"
          style={{ borderTop: `1px solid ${theme.border}`, paddingTop: '7px' }}
        >
          <div style={{ fontSize: '10.5px', color: theme.textSecondary, marginBottom: '5px' }}>
            Añadir detalle rápido a <strong>{selectedModel}</strong>:
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
            {phoneSpecsTags.map((tag) => {
              const active = selectedPart === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  className="ios-tap"
                  onClick={() => handlePickPartOrTag(tag)}
                  style={{
                    padding: '5px 9px',
                    borderRadius: '999px',
                    border: active ? `1.5px solid ${theme.accentGreenBright}` : `1px solid ${theme.border}`,
                    backgroundColor: active ? theme.accentGreenSoft : theme.inputBg,
                    color: active ? theme.accentGreenText : theme.textSecondary,
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.24s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

// Componente interactivo para dibujar patrón deslizando el dedo/mouse con física suave estilo iOS
const PatternPadInput = ({ sequence, onChange, theme }) => {
  const svgRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [pointerPos, setPointerPos] = useState(null);

  const getSvgCoords = (clientX, clientY) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const x = ((clientX - rect.left) / rect.width) * 240;
    const y = ((clientY - rect.top) / rect.height) * 240;
    return { x, y };
  };

  const tryAddPointAt = useCallback(
    (x, y, currentSeq) => {
      const hitRadius = 26;
      for (let i = 0; i < PATTERN_DOTS.length; i += 1) {
        const dot = PATTERN_DOTS[i];
        const dist = Math.hypot(x - dot.x, y - dot.y);
        if (dist <= hitRadius) {
          if (!currentSeq.includes(dot.id)) {
            const next = [...currentSeq];
            if (next.length > 0) {
              const lastId = next[next.length - 1];
              const mid = getIntermediateDot(lastId, dot.id);
              if (mid && !next.includes(mid)) {
                next.push(mid);
              }
            }
            next.push(dot.id);
            onChange(next);
            return next;
          }
          break;
        }
      }
      return currentSeq;
    },
    [onChange]
  );

  const handlePointerDown = (e) => {
    e.preventDefault();
    if (e.currentTarget.setPointerCapture) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignorar
      }
    }
    const coords = getSvgCoords(e.clientX, e.clientY);
    if (!coords) return;
    setIsDrawing(true);
    setPointerPos(coords);
    tryAddPointAt(coords.x, coords.y, []);
  };

  const handlePointerMove = (e) => {
    if (!isDrawing) return;
    e.preventDefault();
    const coords = getSvgCoords(e.clientX, e.clientY);
    if (!coords) return;
    setPointerPos(coords);
    tryAddPointAt(coords.x, coords.y, sequence);
  };

  const handlePointerUp = () => {
    setIsDrawing(false);
    setPointerPos(null);
  };

  const activeDots = sequence
    .map((id) => PATTERN_DOTS.find((d) => d.id === id))
    .filter(Boolean);

  const lastDot = activeDots[activeDots.length - 1] || null;

  return (
    <div
      className="ios-chip-stage"
      style={{
        backgroundColor: theme.cardSubtle,
        border: `1px solid ${sequence.length > 0 ? theme.accentGreenBright : theme.border}`,
        borderRadius: '14px',
        padding: '12px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '8px',
        transition: 'border-color 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <div
        style={{
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '11px',
        }}
      >
        <span style={{ color: theme.textSecondary, fontWeight: 700 }}>
          {sequence.length > 0
            ? `Secuencia: ${formatPatternSequence(sequence)}`
            : 'Desliza sobre los puntos para trazar el patrón'}
        </span>
        {sequence.length > 0 && (
          <button
            type="button"
            className="ios-tap"
            onClick={() => onChange([])}
            style={{
              background: 'none',
              border: 'none',
              color: theme.danger,
              fontSize: '11px',
              fontWeight: 700,
              cursor: 'pointer',
              padding: 0,
            }}
          >
            Limpiar
          </button>
        )}
      </div>

      <svg
        ref={svgRef}
        viewBox="0 0 240 240"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{
          width: '215px',
          height: '215px',
          touchAction: 'none',
          userSelect: 'none',
          cursor: 'pointer',
          backgroundColor: theme.inputBg,
          borderRadius: '16px',
          border: `1px solid ${theme.border}`,
        }}
      >
        {activeDots.length > 1 && (
          <polyline
            fill="none"
            stroke={theme.accentGreenBright}
            strokeOpacity="0.22"
            strokeWidth="12"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={activeDots.map((d) => `${d.x},${d.y}`).join(' ')}
          />
        )}

        {activeDots.length > 1 && (
          <polyline
            fill="none"
            stroke={theme.accentGreenBright}
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={activeDots.map((d) => `${d.x},${d.y}`).join(' ')}
          />
        )}

        {isDrawing && lastDot && pointerPos && (
          <line
            x1={lastDot.x}
            y1={lastDot.y}
            x2={pointerPos.x}
            y2={pointerPos.y}
            stroke={theme.accentGreenBright}
            strokeOpacity="0.45"
            strokeWidth="4"
            strokeLinecap="round"
          />
        )}

        {PATTERN_DOTS.map((dot) => {
          const orderIdx = sequence.indexOf(dot.id);
          const isSelected = orderIdx !== -1;
          const isLast = isSelected && orderIdx === sequence.length - 1;
          return (
            <g key={dot.id}>
              {isSelected && (
                <circle
                  cx={dot.x}
                  cy={dot.y}
                  r={isLast ? 26 : 22}
                  fill="none"
                  stroke={theme.accentGreenBright}
                  strokeOpacity={isLast ? 0.45 : 0.2}
                  strokeWidth="2"
                  style={{
                    transition: 'all 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                />
              )}
              <circle
                cx={dot.x}
                cy={dot.y}
                r={isSelected ? 19 : 15}
                fill={isSelected ? theme.accentGreen : 'rgba(148, 163, 184, 0.14)'}
                stroke={isSelected ? theme.accentGreenBright : theme.textMuted}
                strokeWidth={isSelected ? 2.5 : 1.5}
                style={{
                  transition: 'all 0.26s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />
              <text
                x={dot.x}
                y={dot.y + 4}
                textAnchor="middle"
                fontSize="12"
                fontWeight="800"
                fill={isSelected ? '#FFFFFF' : theme.textSecondary}
                style={{
                  transition: 'fill 0.24s ease',
                }}
              >
                {isSelected ? `${orderIdx + 1}` : dot.id}
              </text>
            </g>
          );
        })}
      </svg>

      <div style={{ fontSize: '10.5px', color: theme.textMuted, textAlign: 'center' }}>
        Los círculos verdes muestran el orden (1°, 2°, 3°...) en que se deslizó
      </div>
    </div>
  );
};

// Visor animado del patrón guardado con trazo fluido estilo iOS
const PatternPlaybackViewer = ({ sequence, theme }) => {
  const [visibleSteps, setVisibleSteps] = useState(sequence.length);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    setVisibleSteps(sequence.length);
    setIsPlaying(false);
  }, [sequence]);

  useEffect(() => {
    if (!isPlaying) return;
    if (visibleSteps >= sequence.length) {
      const doneTimer = setTimeout(() => setIsPlaying(false), 700);
      return () => clearTimeout(doneTimer);
    }
    const stepTimer = setTimeout(() => {
      setVisibleSteps((prev) => prev + 1);
    }, 380);
    return () => clearTimeout(stepTimer);
  }, [isPlaying, visibleSteps, sequence.length]);

  const handleReplay = () => {
    setVisibleSteps(1);
    setIsPlaying(true);
  };

  const shownSeq = sequence.slice(0, Math.max(1, visibleSteps));
  const activeDots = shownSeq
    .map((id) => PATTERN_DOTS.find((d) => d.id === id))
    .filter(Boolean);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
      <div
        style={{
          fontSize: '13px',
          fontWeight: 800,
          color: theme.accentGreenText,
          background: theme.accentGreenSoft,
          padding: '6px 12px',
          borderRadius: '999px',
        }}
      >
        Puntos: {formatPatternSequence(sequence)}
      </div>

      <svg
        viewBox="0 0 240 240"
        style={{
          width: '225px',
          height: '225px',
          backgroundColor: theme.inputBg,
          borderRadius: '18px',
          border: `1.5px solid ${theme.borderStrong}`,
        }}
      >
        {activeDots.length > 1 && (
          <polyline
            fill="none"
            stroke={theme.accentGreenBright}
            strokeOpacity="0.22"
            strokeWidth="13"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={activeDots.map((d) => `${d.x},${d.y}`).join(' ')}
          />
        )}

        {activeDots.length > 1 && (
          <polyline
            fill="none"
            stroke={theme.accentGreenBright}
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={activeDots.map((d) => `${d.x},${d.y}`).join(' ')}
          />
        )}

        {PATTERN_DOTS.map((dot) => {
          const orderIdx = shownSeq.indexOf(dot.id);
          const isSelected = orderIdx !== -1;
          const isFirst = orderIdx === 0;
          const isLastShown = orderIdx === shownSeq.length - 1;

          return (
            <g key={dot.id}>
              {isSelected && (
                <circle
                  cx={dot.x}
                  cy={dot.y}
                  r={isLastShown ? 27 : 22}
                  fill="none"
                  stroke={theme.accentGreenBright}
                  strokeOpacity={isLastShown ? 0.5 : 0.22}
                  strokeWidth="2"
                  style={{
                    transition: 'all 0.32s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                />
              )}
              <circle
                cx={dot.x}
                cy={dot.y}
                r={isSelected ? 20 : 14}
                fill={
                  isFirst
                    ? '#38BDF8'
                    : isSelected
                    ? theme.accentGreen
                    : 'rgba(148, 163, 184, 0.14)'
                }
                stroke={
                  isLastShown
                    ? '#FFFFFF'
                    : isSelected
                    ? theme.accentGreenBright
                    : theme.textMuted
                }
                strokeWidth={isLastShown ? 3 : isSelected ? 2 : 1.5}
                style={{
                  transition: 'all 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />
              <text
                x={dot.x}
                y={dot.y + 4}
                textAnchor="middle"
                fontSize="12"
                fontWeight="800"
                fill={isSelected ? '#FFFFFF' : theme.textMuted}
              >
                {isSelected ? `${orderIdx + 1}°` : dot.id}
              </text>
            </g>
          );
        })}
      </svg>

      <div style={{ fontSize: '11px', color: theme.textSecondary, textAlign: 'center' }}>
        1° marca el inicio del trazo; los números indican cada paso del patrón
      </div>

      <button
        type="button"
        className="ios-tap"
        onClick={handleReplay}
        style={{
          width: '100%',
          padding: '10px',
          borderRadius: '11px',
          border: `1.5px solid ${theme.accentGreenBright}`,
          background: theme.accentGreenSoft,
          color: theme.accentGreenText,
          fontSize: '13px',
          fontWeight: 700,
          cursor: 'pointer',
        }}
      >
        {isPlaying ? 'Reproduciendo trazo...' : '↻ Reproducir cómo se hizo'}
      </button>
    </div>
  );
};

const formatMoney = (value) => {
  const num = Number(value) || 0;
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(num);
};

const parseMoneyInput = (str) => {
  const cleaned = String(str || '').replace(/[^\d]/g, '');
  return cleaned ? Number(cleaned) : 0;
};

const formatMoneyInput = (str) => {
  const cleaned = String(str || '').replace(/[^\d]/g, '');
  if (!cleaned) return '';
  return Number(cleaned).toLocaleString('es-CO');
};

const getLocalDayKey = (dateObj = new Date()) => {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const getStampFilePart = (dateObj = new Date()) => {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  const hh = String(dateObj.getHours()).padStart(2, '0');
  const mm = String(dateObj.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d}_${hh}-${mm}`;
};

const formatDateTimeLabel = (isoStr) => {
  if (!isoStr) return '';
  const dt = new Date(isoStr);
  if (Number.isNaN(dt.getTime())) return '';
  const datePart = dt.toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const timePart = dt.toLocaleTimeString('es-CO', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${datePart} • ${timePart}`;
};

const buildWhatsAppLink = (rawPhone, messageText) => {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (!digits || digits.length < 7) return null;
  let normalized = digits;
  if (normalized.length === 10 && normalized.startsWith('3')) {
    normalized = `57${normalized}`;
  } else if (normalized.length === 10 && !normalized.startsWith('57')) {
    normalized = `57${normalized}`;
  }
  const encoded = encodeURIComponent(messageText || '');
  return `https://wa.me/${normalized}?text=${encoded}`;
};

const formatCustomWhatsAppMessage = (templateStr, vars) => {
  const raw = String(templateStr || '').trim();
  const hasPlaceholders = /\{[a-z_]+\}/i.test(raw);
  if (hasPlaceholders) {
    let out = raw;
    Object.entries(vars || {}).forEach(([k, v]) => {
      out = out.split(`{${k}}`).join(v !== undefined && v !== null ? String(v) : '');
    });
    return out.replace(/\s{2,}/g, ' ').trim();
  }
  // Si el usuario escribió un texto libre sin llaves (o borró las etiquetas), armamos el saludo + texto + resumen del equipo automáticamente
  const clientName = vars?.cliente || '';
  const summaryAuto = vars?.resumen_auto || '';
  const greeting = clientName ? `Hola ${clientName}, ` : 'Hola, ';
  const body = raw || 'te escribimos del taller.';
  return `${greeting}${body}${summaryAuto ? ` (${summaryAuto})` : ''}`.replace(/\s{2,}/g, ' ').trim();
};

const formatDateDividerLabel = (isoStr) => {
  if (!isoStr) return 'Sin fecha';
  const dt = new Date(isoStr);
  if (Number.isNaN(dt.getTime())) return 'Sin fecha';
  const todayKey = getLocalDayKey(new Date());
  const itemKey = getLocalDayKey(dt);
  const yesterdayObj = new Date();
  yesterdayObj.setDate(yesterdayObj.getDate() - 1);
  const yesterdayKey = getLocalDayKey(yesterdayObj);

  const longDate = dt.toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  if (itemKey === todayKey) return `Hoy • ${longDate}`;
  if (itemKey === yesterdayKey) return `Ayer • ${longDate}`;
  return longDate.charAt(0).toUpperCase() + longDate.slice(1);
};

const INVOICE_WARRANTY_NO_CASES = [
  'Equipos golpeados, doblados o con señales de caída.',
  'Pantalla, vidrio, tapa trasera o cámara quebrados o rayados.',
  'Daños ocasionados por agua, humedad o cualquier otro líquido.',
  'Manipulación, apertura o reparación realizada por terceros.',
  'Daños causados por sobrecargas eléctricas o uso de cargadores defectuosos.',
  'Instalación de software no autorizado que afecte el funcionamiento del equipo.',
  'Desgaste normal por el uso (batería, pintura, botones, etc.).',
  'Daños ocasionados por mal uso o negligencia del usuario.',
];

const INVOICE_SALE_POLICIES = [
  'Una vez entregado el equipo, el cliente declara haberlo recibido en perfecto estado físico y de funcionamiento.',
  'No se realizan devoluciones de dinero una vez finalizada la venta.',
  'Los equipos usados pueden presentar leves señales estéticas de uso que no afectan su funcionamiento.',
  'Es responsabilidad del cliente verificar el estado físico y el correcto funcionamiento del equipo antes de retirarlo del establecimiento.',
  'Los accesorios incluidos como cargador, cable, vidrio templado, estuche u otros son considerados obsequios o complementos y no cuentan con garantía, salvo que se indique lo contrario.',
  'El saldo pendiente deberá cancelarse en la fecha acordada entre las partes.',
];

const normalizeStoredData = (parsed) => {
  const cleanedRepairs = purgeExpiredDeliveredRepairs(
    Array.isArray(parsed?.repairs) ? parsed.repairs : []
  );
  const slots =
    Array.isArray(parsed?.heroSlots) && parsed.heroSlots.length === 2
      ? parsed.heroSlots
      : ['pendingBalance', 'deliveredCount'];

  let catalog =
    Array.isArray(parsed?.deviceCatalog) && parsed.deviceCatalog.length > 0
      ? parsed.deviceCatalog
      : INITIAL_DEVICE_CATALOG;

  const iphoneEntry = catalog.find((b) => b.id === 'iphone');
  if (iphoneEntry && iphoneEntry.series.length === 1 && iphoneEntry.series[0].id === 'iphone_general') {
    const defaultIphone = INITIAL_DEVICE_CATALOG.find((b) => b.id === 'iphone');
    if (defaultIphone) {
      catalog = catalog.map((b) => (b.id === 'iphone' ? defaultIphone : b));
    }
  }

  const trayOpts =
    Array.isArray(parsed?.trayOptions) && parsed.trayOptions.length > 0
      ? parsed.trayOptions
      : INITIAL_TRAY_OPTIONS;

  const prodCats =
    Array.isArray(parsed?.productCategories) && parsed.productCategories.length > 0
      ? parsed.productCategories
      : INITIAL_PRODUCT_CATEGORIES;

  const resolvedShopLogo =
    !parsed?.shopLogo || parsed.shopLogo === '/logo-duban.png'
      ? '/logotipo%20duban.jpg'
      : parsed.shopLogo;

  return {
    ...DEFAULT_DATA,
    ...parsed,
    shopLogo: resolvedShopLogo,
    repairs: cleanedRepairs,
    orders: Array.isArray(parsed?.orders) ? parsed.orders : [],
    chinaOrders: Array.isArray(parsed?.chinaOrders) ? parsed.chinaOrders : [],
    wishes: Array.isArray(parsed?.wishes) ? parsed.wishes : [],
    phones: Array.isArray(parsed?.phones) ? parsed.phones : [],
    phoneSales: Array.isArray(parsed?.phoneSales) ? parsed.phoneSales : [],
    suppliers:
      Array.isArray(parsed?.suppliers) && parsed.suppliers.length > 0
        ? parsed.suppliers
        : INITIAL_SUPPLIERS,
    trayOptions: trayOpts,
    productCategories: prodCats,
    showBrandPicker: Boolean(parsed?.showBrandPicker),
    showSupplierPicker: parsed?.showSupplierPicker !== undefined ? Boolean(parsed.showSupplierPicker) : true,
    waRepairTemplate: parsed?.waRepairTemplate || DEFAULT_DATA.waRepairTemplate,
    waSaleTemplate: parsed?.waSaleTemplate || DEFAULT_DATA.waSaleTemplate,
    shopSocial: parsed?.shopSocial !== undefined ? parsed.shopSocial : DEFAULT_DATA.shopSocial,
    shopEmail: parsed?.shopEmail || '',
    shopBankInfo: parsed?.shopBankInfo || '',
    heroSlots: slots,
    deviceCatalog: catalog,
    partPresets:
      Array.isArray(parsed?.partPresets) && parsed.partPresets.length > 0
        ? parsed.partPresets
        : INITIAL_PART_PRESETS,
    appUsers:
      Array.isArray(parsed?.appUsers) && parsed.appUsers.length > 0
        ? parsed.appUsers
        : INITIAL_APP_USERS,
    nextOrderNumber: Number(parsed?.nextOrderNumber) || 1001,
    firstOpenedAt: parsed?.firstOpenedAt || new Date().toISOString(),
    lastBackupAt: parsed?.lastBackupAt || null,
    updatedAt: parsed?.updatedAt || null,
  };
};

export default function App() {
  // Estado de autenticación por Usuario + PIN numérico de 6 dígitos y sincronización en Supabase
  const [authLoading, setAuthLoading] = useState(false);
  const [sessionUser, setSessionUser] = useState(() => {
    try {
      const raw = localStorage.getItem(SESSION_USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [selectedRoleMode, setSelectedRoleMode] = useState(() => {
    try {
      const savedRole = localStorage.getItem(ROLE_PREF_KEY);
      return savedRole === 'trabajador' ? 'trabajador' : 'dueno';
    } catch {
      return 'dueno';
    }
  });
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPin, setLoginPin] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const [syncStatus, setSyncStatus] = useState('local'); // 'synced' | 'syncing' | 'offline' | 'local'

  // Estados para crear/administrar usuarios dinámicos desde Configuración (sin editar código)
  const [newAppUsername, setNewAppUsername] = useState('');
  const [newAppDisplayName, setNewAppDisplayName] = useState('');
  const [newAppPin, setNewAppPin] = useState('');
  const [newAppRole, setNewAppRole] = useState('trabajador');
  const [editingUserPinId, setEditingUserPinId] = useState(null);
  const [editingUserPinVal, setEditingUserPinVal] = useState('');

  const isOwner = useMemo(
    () => resolveUserRole(sessionUser, selectedRoleMode) === 'dueno',
    [sessionUser, selectedRoleMode]
  );
  const actorLabel = useMemo(
    () => getActorLabel(sessionUser, selectedRoleMode),
    [sessionUser, selectedRoleMode]
  );

  const canModifyRecord = useCallback(
    (record) => {
      if (isOwner) return true;
      if (!record || !sessionUser) return false;
      const currentUsername = sanitizeUsernameInput(sessionUser.username);
      if (record.createdByUsername && sanitizeUsernameInput(record.createdByUsername) === currentUsername) {
        return true;
      }
      if (record.soldByUsername && sanitizeUsernameInput(record.soldByUsername) === currentUsername) {
        return true;
      }
      const creatorStr = String(record.createdBy || record.soldBy || '').toLowerCase();
      if (currentUsername && creatorStr.includes(`(${currentUsername})`)) {
        return true;
      }
      if (record.createdBy && record.createdBy === actorLabel) {
        return true;
      }
      return false;
    },
    [isOwner, sessionUser, actorLabel]
  );

  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return normalizeStoredData(JSON.parse(saved));
    } catch (e) {
      console.error(e);
    }
    return { ...DEFAULT_DATA, firstOpenedAt: new Date().toISOString() };
  });

  const skipNextCloudPushRef = useRef(false);
  const lastCloudUpdatedAtRef = useRef(data.updatedAt || null);

  const isInitialMountRef = useRef(true);

  const applyRemoteRowIfNewer = useCallback((row, forceAccept = false) => {
    if (!row || !row.data || typeof row.data !== 'object') return false;
    const hasKeys = Object.keys(row.data).length > 0;
    if (!hasKeys) return false;

    const remoteNormalized = preserveLocalTheme(normalizeStoredData(row.data));
    const remoteStamp = remoteNormalized.updatedAt || row.updated_at || '';
    const remoteTs = new Date(remoteStamp || 0).getTime();
    const localTs = new Date(lastCloudUpdatedAtRef.current || 0).getTime();

    if (
      forceAccept ||
      !lastCloudUpdatedAtRef.current ||
      (remoteStamp && remoteStamp !== lastCloudUpdatedAtRef.current && remoteTs >= localTs - 120000)
    ) {
      skipNextCloudPushRef.current = true;
      lastCloudUpdatedAtRef.current = remoteStamp || new Date().toISOString();
      setData(remoteNormalized);
      return true;
    }
    return false;
  }, []);

  // Sincronización multi-dispositivo: descarga inicial, Realtime, foco de ventana y refresco periódico
  useEffect(() => {
    let cancelled = false;

    const pullCloudState = async (isFirstLoad = false) => {
      setSyncStatus('syncing');
      try {
        const { data: row, error } = await supabase
          .from('taller_sync')
          .select('id, data, updated_at')
          .eq('id', SYNC_ROW_ID)
          .maybeSingle();

        if (cancelled) return;
        if (error) {
          setSyncStatus('offline');
          return;
        }

        if (row && row.data && typeof row.data === 'object' && Object.keys(row.data).length > 0) {
          applyRemoteRowIfNewer(row, isFirstLoad);
          setSyncStatus('synced');
        } else if (sessionUser) {
          const initialPayload = {
            ...data,
            updatedAt: data.updatedAt || new Date().toISOString(),
          };
          lastCloudUpdatedAtRef.current = initialPayload.updatedAt;
          const { error: upErr } = await supabase
            .from('taller_sync')
            .upsert({
              id: SYNC_ROW_ID,
              data: initialPayload,
              updated_at: initialPayload.updatedAt,
            });
          setSyncStatus(upErr ? 'offline' : 'synced');
        } else {
          setSyncStatus('synced');
        }
      } catch {
        if (!cancelled) setSyncStatus('offline');
      }
    };

    pullCloudState(true);

    const onVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        pullCloudState(false);
      }
    };
    window.addEventListener('focus', onVisibilityOrFocus);
    document.addEventListener('visibilitychange', onVisibilityOrFocus);

    const pollInterval = setInterval(() => {
      pullCloudState(false);
    }, 4000);

    const channel = supabase
      .channel('taller-sync-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'taller_sync',
          filter: `id=eq.${SYNC_ROW_ID}`,
        },
        (payload) => {
          if (cancelled) return;
          if (payload?.new) {
            applyRemoteRowIfNewer(payload.new, false);
            setSyncStatus('synced');
          }
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      clearInterval(pollInterval);
      window.removeEventListener('focus', onVisibilityOrFocus);
      document.removeEventListener('visibilitychange', onVisibilityOrFocus);
      supabase.removeChannel(channel);
    };
  }, [applyRemoteRowIfNewer, sessionUser]);

  // Guardar en localStorage y empujar cambios a Supabase automáticamente solo cuando hay sesión activa
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error(e);
    }

    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      return;
    }

    if (!sessionUser) return;

    if (skipNextCloudPushRef.current) {
      skipNextCloudPushRef.current = false;
      return;
    }

    const pushTimer = setTimeout(async () => {
      setSyncStatus('syncing');
      const nowIso = new Date().toISOString();
      lastCloudUpdatedAtRef.current = nowIso;
      const payloadToSave = {
        ...data,
        updatedAt: nowIso,
      };
      try {
        const { error } = await supabase
          .from('taller_sync')
          .upsert({
            id: SYNC_ROW_ID,
            data: payloadToSave,
            updated_at: nowIso,
          });
        setSyncStatus(error ? 'offline' : 'synced');
      } catch {
        setSyncStatus('offline');
      }
    }, 350);

    return () => clearTimeout(pushTimer);
  }, [data, sessionUser]);

  const DEVICE_THEME_KEY = 'duban_taller_device_theme_v1';
  const [deviceTheme, setDeviceTheme] = useState(() => {
    try {
      const savedLocalTheme = localStorage.getItem(DEVICE_THEME_KEY);
      if (savedLocalTheme === 'dark' || savedLocalTheme === 'light' || savedLocalTheme === 'system') {
        return savedLocalTheme;
      }
      const savedDataRaw = localStorage.getItem(STORAGE_KEY);
      if (savedDataRaw) {
        const parsedData = JSON.parse(savedDataRaw);
        if (parsedData?.theme === 'dark' || parsedData?.theme === 'light' || parsedData?.theme === 'system') {
          return parsedData.theme;
        }
      }
    } catch {
      // Ignorar
    }
    return 'dark';
  });

  useEffect(() => {
    try {
      localStorage.setItem(DEVICE_THEME_KEY, deviceTheme);
    } catch {
      // Ignorar
    }
  }, [deviceTheme]);

  // Al recibir datos remotos de la nube, conservar el tema local de este dispositivo para no pisar al trabajador/dueño
  const preserveLocalTheme = useCallback(
    (normalizedRemote) => ({
      ...normalizedRemote,
      theme: deviceTheme,
    }),
    [deviceTheme]
  );

  const [systemPrefersDark, setSystemPrefersDark] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : true
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e) => setSystemPrefersDark(e.matches);
    if (mq.addEventListener) {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  const [currentDayKey, setCurrentDayKey] = useState(() => getLocalDayKey(new Date()));

  useEffect(() => {
    const interval = setInterval(() => {
      const nowKey = getLocalDayKey(new Date());
      setCurrentDayKey((prev) => (prev !== nowKey ? nowKey : prev));
      setData((prev) => {
        const filtered = purgeExpiredDeliveredRepairs(prev.repairs);
        if (filtered.length !== prev.repairs.length) {
          return { ...prev, repairs: filtered };
        }
        return prev;
      });
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const isDark = deviceTheme === 'system' ? systemPrefersDark : deviceTheme === 'dark';

  useEffect(() => {
    const rootBg = isDark ? '#05090E' : '#F0F7FC';
    document.documentElement.style.backgroundColor = rootBg;
    document.body.style.backgroundColor = rootBg;
    document.body.style.margin = '0';
    document.documentElement.style.touchAction = 'manipulation';
    document.body.style.touchAction = 'manipulation';
  }, [isDark]);

  // Bloquear zoom automático en iOS Safari y sincronizar logo de inicio / favicon
  useEffect(() => {
    try {
      let metaViewport = document.querySelector('meta[name="viewport"]');
      if (!metaViewport) {
        metaViewport = document.createElement('meta');
        metaViewport.setAttribute('name', 'viewport');
        document.head.appendChild(metaViewport);
      }
      metaViewport.setAttribute(
        'content',
        'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover'
      );

      const preventGesture = (ev) => ev.preventDefault();
      document.addEventListener('gesturestart', preventGesture, { passive: false });
      document.addEventListener('gesturechange', preventGesture, { passive: false });
      document.addEventListener('gestureend', preventGesture, { passive: false });

      let cancelledIconSync = false;
      const customLogo = (data.shopLogo || '').trim();
      const candidates = [
        customLogo,
        '/logotipo%20duban.jpg',
        '/logotipo duban.jpg',
        '/logo-duban.png',
        '/logo-duban.png.jpg',
        '/logo-duban.jpg',
      ].filter((v, idx, arr) => v && arr.indexOf(v) === idx);

      const applyHeadIcons = (resolvedHref) => {
        if (cancelledIconSync || !resolvedHref) return;
        const rels = ['icon', 'shortcut icon', 'apple-touch-icon', 'apple-touch-icon-precomposed'];
        rels.forEach((relName) => {
          const existing = document.querySelectorAll(`link[rel="${relName}"]`);
          if (existing.length > 0) {
            existing.forEach((el) => {
              el.setAttribute('href', resolvedHref);
              if (relName === 'icon') el.setAttribute('type', 'image/png');
            });
          } else {
            const linkEl = document.createElement('link');
            linkEl.setAttribute('rel', relName);
            if (relName === 'icon') linkEl.setAttribute('type', 'image/png');
            linkEl.setAttribute('href', resolvedHref);
            document.head.appendChild(linkEl);
          }
        });

        try {
          const manifestObj = {
            name: data.shopName || 'Duban Taller de Celulares',
            short_name: 'Duban Taller',
            start_url: '/',
            display: 'standalone',
            background_color: '#05090E',
            theme_color: '#05090E',
            icons: [
              { src: resolvedHref, sizes: '192x192', type: 'image/png' },
              { src: resolvedHref, sizes: '512x512', type: 'image/png' },
            ],
          };
          const manifestBlob = new Blob([JSON.stringify(manifestObj)], {
            type: 'application/manifest+json',
          });
          const manifestUrl = URL.createObjectURL(manifestBlob);
          let manifestLink = document.querySelector('link[rel="manifest"]');
          if (!manifestLink) {
            manifestLink = document.createElement('link');
            manifestLink.setAttribute('rel', 'manifest');
            document.head.appendChild(manifestLink);
          }
          manifestLink.setAttribute('href', manifestUrl);
        } catch {
          // Ignorar
        }
      };

      const tryLoadCandidate = (index) => {
        if (cancelledIconSync || index >= candidates.length) return;
        const urlToTry = candidates[index];
        const testImg = new Image();
        testImg.crossOrigin = 'anonymous';
        testImg.onload = () => {
          if (cancelledIconSync) return;
          try {
            const canvas = document.createElement('canvas');
            canvas.width = 180;
            canvas.height = 180;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(testImg, 0, 0, 180, 180);
            const pngDataUrl = canvas.toDataURL('image/png', 0.95);
            applyHeadIcons(pngDataUrl);
          } catch {
            applyHeadIcons(urlToTry);
          }
        };
        testImg.onerror = () => {
          tryLoadCandidate(index + 1);
        };
        testImg.src = urlToTry.startsWith('data:')
          ? urlToTry
          : `${urlToTry}${urlToTry.includes('?') ? '&' : '?'}v=${APP_VERSION}`;
      };

      tryLoadCandidate(0);

      return () => {
        cancelledIconSync = true;
        document.removeEventListener('gesturestart', preventGesture);
        document.removeEventListener('gesturechange', preventGesture);
        document.removeEventListener('gestureend', preventGesture);
      };
    } catch {
      return undefined;
    }
  }, [data.shopLogo]);

  // Navegación
  const [activeTab, setActiveTab] = useState('reparaciones');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hideAmounts, setHideAmounts] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [showQuickAddSheet, setShowQuickAddSheet] = useState(false);

  // Si un trabajador estaba en Estadísticas y cambia de sesión, volver a Taller
  useEffect(() => {
    if (sessionUser && !isOwner && (activeTab === 'estadisticas' || activeTab === 'deseos')) {
      setActiveTab('reparaciones');
    }
  }, [sessionUser, isOwner, activeTab]);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3200);
  }, []);

  // Gestos de deslizamiento lateral
  const swipeStartX = useRef(null);
  const swipeStartY = useRef(null);

  const handleScreenTouchStart = (e) => {
    const t = e.touches[0];
    swipeStartX.current = t.clientX;
    swipeStartY.current = t.clientY;
  };

  const handleScreenTouchEnd = (e) => {
    if (swipeStartX.current === null || swipeStartY.current === null) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - swipeStartX.current;
    const dy = Math.abs(t.clientY - swipeStartY.current);
    const startX = swipeStartX.current;
    swipeStartX.current = null;
    swipeStartY.current = null;

    if (dy < 60) {
      if (!drawerOpen && dx > 75 && startX < 65) setDrawerOpen(true);
      else if (drawerOpen && dx < -70) setDrawerOpen(false);
    }
  };

  // Buscador rápido con lupa en pantalla principal de Taller
  const [homeSearchOpen, setHomeSearchOpen] = useState(false);
  const [homeSearchQuery, setHomeSearchQuery] = useState('');

  // Filtros avanzados en Todos los movimientos
  const [movSearch, setMovSearch] = useState('');
  const [movCategoryFilter, setMovCategoryFilter] = useState('todos');
  const [movStatusFilter, setMovStatusFilter] = useState('todos');
  const [movBalanceFilter, setMovBalanceFilter] = useState('todos');
  const [movDateFilter, setMovDateFilter] = useState('todos');
  const [movSortOrder, setMovSortOrder] = useState('activos_primero');

  // Modal Crear / Editar Reparación
  const [showRepairModal, setShowRepairModal] = useState(false);
  const [editingRepairId, setEditingRepairId] = useState(null);
  const [repClientName, setRepClientName] = useState('');
  const [repClientPhone, setRepClientPhone] = useState('');
  const [repClientAddress, setRepClientAddress] = useState('');
  const [repDeviceModel, setRepDeviceModel] = useState('');
  const [repReceivedState, setRepReceivedState] = useState('');
  const [repTrayStatus, setRepTrayStatus] = useState('con_bandeja');
  const [repWorkDesc, setRepWorkDesc] = useState('');
  const [repLockType, setRepLockType] = useState('pin');
  const [repPassword, setRepPassword] = useState('');
  const [repPatternSeq, setRepPatternSeq] = useState([]);
  const [repTotalPrice, setRepTotalPrice] = useState('');
  const [repDeposit, setRepDeposit] = useState('');
  const [repStatus, setRepStatus] = useState('recibido');
  const [repNotes, setRepNotes] = useState('');
  const [repError, setRepError] = useState('');

  // Detalle / Abonar / Factura / Visor Patrón / Borrar reparación
  const [selectedRepairDetail, setSelectedRepairDetail] = useState(null);
  const [patternViewerRepair, setPatternViewerRepair] = useState(null);
  const [invoiceRepair, setInvoiceRepair] = useState(null);
  const [repairToDelete, setRepairToDelete] = useState(null);
  const [extraDepositInput, setExtraDepositInput] = useState('');

  // Apartado Realizar Pedido (Pedido fácil vs Pedido detallado + ver movimientos de pedidos)
  const [ordersSubTab, setOrdersSubTab] = useState('ahora');
  const [orderEntryMode, setOrderEntryMode] = useState('facil');
  const [showOrdersMovementsModal, setShowOrdersMovementsModal] = useState(false);
  const [orderItemName, setOrderItemName] = useState('');
  const [orderClientRef, setOrderClientRef] = useState('');
  const [orderSupplier, setOrderSupplier] = useState('');
  const [orderQuantity, setOrderQuantity] = useState('1');
  const [orderCost, setOrderCost] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [orderFormError, setOrderFormError] = useState('');
  const [orderFilter, setOrderFilter] = useState('todos');
  const [orderToDelete, setOrderToDelete] = useState(null);

  // Agrupación, detalle y edición de pedidos
  const [selectedOrderDetail, setSelectedOrderDetail] = useState(null);
  const [editingOrderId, setEditingOrderId] = useState(null);
  const [groupSelectMode, setGroupSelectMode] = useState(false);
  const [selectedOrderIdsForGroup, setSelectedOrderIdsForGroup] = useState([]);
  const [groupedOrdersSummaryModal, setGroupedOrdersSummaryModal] = useState(null);

  // Pedidos AliExpress / China
  const [chinaItemName, setChinaItemName] = useState('');
  const [chinaQuantity, setChinaQuantity] = useState('1');
  const [chinaEstPrice, setChinaEstPrice] = useState('');
  const [chinaLinkOrStore, setChinaLinkOrStore] = useState('');
  const [chinaNotes, setChinaNotes] = useState('');
  const [chinaFormError, setChinaFormError] = useState('');
  const [chinaFilter, setChinaFilter] = useState('todos');
  const [chinaToDelete, setChinaToDelete] = useState(null);

  // Lista de Deseos
  const [wishNameInput, setWishNameInput] = useState('');
  const [wishPriceInput, setWishPriceInput] = useState('');
  const [wishNotesInput, setWishNotesInput] = useState('');
  const [wishFormError, setWishFormError] = useState('');
  const [wishToDelete, setWishToDelete] = useState(null);

  // Productos en venta (Modo sencillo vs detallado + venta con cédula, WhatsApp y factura Juan Asoya)
  const [productEntryMode, setProductEntryMode] = useState('sencillo');
  const [productCategoryInput, setProductCategoryInput] = useState('Celular');
  const [phoneModelInput, setPhoneModelInput] = useState('');
  const [phoneSpecsInput, setPhoneSpecsInput] = useState('');
  const [phoneImeiInput, setPhoneImeiInput] = useState('');
  const [phoneColorInput, setPhoneColorInput] = useState('');
  const [phoneCostInput, setPhoneCostInput] = useState('');
  const [phoneSalePriceInput, setPhoneSalePriceInput] = useState('');
  const [phoneNotesInput, setPhoneNotesInput] = useState('');
  const [phoneFormError, setPhoneFormError] = useState('');
  const [phoneFilter, setPhoneFilter] = useState('disponible');
  const [phoneToSell, setPhoneToSell] = useState(null);
  const [sellBuyerName, setSellBuyerName] = useState('');
  const [sellBuyerCedula, setSellBuyerCedula] = useState('');
  const [sellBuyerPhone, setSellBuyerPhone] = useState('');
  const [sellPaymentMethod, setSellPaymentMethod] = useState('Pago en efectivo');
  const [sellWarrantyMonths, setSellWarrantyMonths] = useState('1');
  const [sellFinalPrice, setSellFinalPrice] = useState('');
  const [phoneToDelete, setPhoneToDelete] = useState(null);
  const [selectedSaleDetail, setSelectedSaleDetail] = useState(null);
  const [editingSaleId, setEditingSaleId] = useState(null);
  const [editSaleModel, setEditSaleModel] = useState('');
  const [editSaleCategory, setEditSaleCategory] = useState('Celular');
  const [editSaleSpecs, setEditSaleSpecs] = useState('');
  const [editSaleImei, setEditSaleImei] = useState('');
  const [editSaleBuyer, setEditSaleBuyer] = useState('');
  const [editSaleBuyerCedula, setEditSaleBuyerCedula] = useState('');
  const [editSaleBuyerPhone, setEditSaleBuyerPhone] = useState('');
  const [editSalePaymentMethod, setEditSalePaymentMethod] = useState('Pago en efectivo');
  const [editSalePrice, setEditSalePrice] = useState('');
  const [saleToDelete, setSaleToDelete] = useState(null);
  const [invoiceSale, setInvoiceSale] = useState(null);
  const [showProductSalesMovementsModal, setShowProductSalesMovementsModal] = useState(false);
  const [cfgNewProductCat, setCfgNewProductCat] = useState('');
  const [repClientCedula, setRepClientCedula] = useState('');

  // Estadísticas (solo dueño)
  const [statsPeriod, setStatsPeriod] = useState('hoy');

  // Configuración y secciones minimizadas/abiertas
  const [openCfgSections, setOpenCfgSections] = useState({
    cuenta: true,
    apariencia: true,
    hero: false,
    bandejas: false,
    proveedores: false,
    catalogo: false,
    taller: false,
    respaldo: false,
  });

  const toggleCfgSection = (key) => {
    setOpenCfgSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const [resetStep, setResetStep] = useState(0);
  const [cfgBrandId, setCfgBrandId] = useState('iphone');
  const [cfgSeriesId, setCfgSeriesId] = useState('iphone_11');
  const [cfgNewModelName, setCfgNewModelName] = useState('');
  const [cfgNewBrandName, setCfgNewBrandName] = useState('');
  const [cfgNewSeriesName, setCfgNewSeriesName] = useState('');
  const [cfgNewPartName, setCfgNewPartName] = useState('');
  const [cfgNewSupplierName, setCfgNewSupplierName] = useState('');
  const [cfgNewTrayLabel, setCfgNewTrayLabel] = useState('');
  const importInputRef = useRef(null);

  const iosEase = 'cubic-bezier(0.22, 1, 0.36, 1)';

  const theme = useMemo(
    () =>
      isDark
        ? {
            bg: '#05090E',
            headerBg: 'rgba(6, 12, 20, 0.94)',
            card: 'linear-gradient(165deg, #0E1A28 0%, #081019 60%, #060B12 100%)',
            heroCard: 'linear-gradient(145deg, #0C4A6E 0%, #075985 45%, #0B192C 100%)',
            heroBorder: 'rgba(125, 211, 252, 0.58)',
            heroShadow: '0 16px 38px rgba(2, 132, 199, 0.28), 0 0 0 1px rgba(56, 189, 248, 0.25)',
            heroLabel: '#BAE6FD',
            heroSubCard: 'linear-gradient(180deg, rgba(8, 20, 34, 0.72) 0%, rgba(5, 13, 24, 0.84) 100%)',
            heroSubBorder: 'rgba(125, 211, 252, 0.26)',
            heroMuted: '#BAE6FD',
            silverGradient: 'linear-gradient(180deg, #FFFFFF 0%, #E0F2FE 55%, #7DD3FC 100%)',
            cardSolid: '#09121C',
            cardSubtle: '#0E1B2A',
            border: 'rgba(125, 211, 252, 0.12)',
            borderStrong: 'rgba(56, 189, 248, 0.42)',
            textPrimary: '#F8FAFC',
            textSecondary: '#C7DDF0',
            textMuted: '#7E9BB5',
            accentGreen: '#0284C7',
            accentGreenBright: '#38BDF8',
            accentGreenSoft: 'linear-gradient(135deg, rgba(56, 189, 248, 0.22) 0%, rgba(2, 132, 199, 0.12) 100%)',
            accentGreenText: '#38BDF8',
            iconCircleBg: 'linear-gradient(145deg, #7DD3FC 0%, #0EA5E9 52%, #0369A1 100%)',
            iconCircleColor: '#FFFFFF',
            inputBg: '#060D15',
            navBg: 'rgba(6, 11, 18, 0.96)',
            danger: '#F87171',
            dangerBg: 'rgba(239, 68, 68, 0.14)',
            success: '#38BDF8',
            successBg: 'rgba(56, 189, 248, 0.16)',
            warning: '#FBBF24',
            warningBg: 'rgba(245, 158, 11, 0.16)',
          }
        : {
            bg: '#F0F7FC',
            headerBg: 'rgba(255, 255, 255, 0.94)',
            card: 'linear-gradient(165deg, #FFFFFF 0%, #F4FAFE 65%, #EBF5FC 100%)',
            heroCard: 'linear-gradient(145deg, #0369A1 0%, #0284C7 50%, #0C2D48 100%)',
            heroBorder: 'rgba(56, 189, 248, 0.65)',
            heroShadow: '0 14px 30px rgba(2, 132, 199, 0.24)',
            heroLabel: '#E0F2FE',
            heroSubCard: 'rgba(6, 22, 38, 0.34)',
            heroSubBorder: 'rgba(224, 242, 254, 0.26)',
            heroMuted: '#BAE6FD',
            silverGradient: 'linear-gradient(180deg, #FFFFFF 0%, #E0F2FE 65%, #BAE6FD 100%)',
            cardSolid: '#FFFFFF',
            cardSubtle: '#E6F3FB',
            border: 'rgba(3, 105, 161, 0.12)',
            borderStrong: 'rgba(2, 132, 199, 0.34)',
            textPrimary: '#081826',
            textSecondary: '#33526B',
            textMuted: '#5C7C96',
            accentGreen: '#0284C7',
            accentGreenBright: '#0EA5E9',
            accentGreenSoft: 'linear-gradient(135deg, rgba(14, 165, 233, 0.16) 0%, rgba(2, 132, 199, 0.08) 100%)',
            accentGreenText: '#0369A1',
            iconCircleBg: 'linear-gradient(155deg, #38BDF8 0%, #0284C7 55%, #0369A1 100%)',
            iconCircleColor: '#FFFFFF',
            inputBg: '#F7FBFE',
            navBg: 'rgba(255, 255, 255, 0.96)',
            danger: '#DC2626',
            dangerBg: 'rgba(220, 38, 38, 0.1)',
            success: '#0284C7',
            successBg: 'rgba(2, 132, 199, 0.12)',
            warning: '#B45309',
            warningBg: 'rgba(217, 119, 6, 0.12)',
          },
    [isDark]
  );

  const fontStack =
    "'UberMoveCustom', -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Roboto, sans-serif";

  const baseInputStyle = {
    width: '100%',
    minWidth: 0,
    boxSizing: 'border-box',
    backgroundColor: theme.inputBg,
    border: `1px solid ${theme.border}`,
    borderRadius: '11px',
    padding: '10px 12px',
    color: theme.textPrimary,
    fontSize: '16px',
    fontFamily: fontStack,
    outline: 'none',
    touchAction: 'manipulation',
    transition: `border-color 0.24s ${iosEase}, background-color 0.25s ${iosEase}, box-shadow 0.24s ${iosEase}`,
  };

  const handleSelectRoleMode = (role) => {
    setSelectedRoleMode(role);
    setLoginError('');
    try {
      localStorage.setItem(ROLE_PREF_KEY, role);
    } catch {
      // Ignorar
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    const cleanUser = sanitizeUsernameInput(loginUsername);
    const cleanPin = sanitizeSixDigitPin(loginPin);

    if (!cleanUser) {
      setLoginError('Escribe tu usuario.');
      return;
    }
    if (cleanPin.length !== 6) {
      setLoginError('La contraseña / PIN debe tener exactamente 6 dígitos numéricos.');
      return;
    }

    setLoginSubmitting(true);
    try {
      let latestUsers = Array.isArray(data.appUsers) && data.appUsers.length > 0
        ? data.appUsers
        : INITIAL_APP_USERS;

      let cloudFetchError = null;
      try {
        const { data: row, error } = await supabase
          .from('taller_sync')
          .select('id, data, updated_at')
          .eq('id', SYNC_ROW_ID)
          .maybeSingle();

        if (error) {
          cloudFetchError = error.message || 'Error de conexión con Supabase';
          setSyncStatus('offline');
        } else if (row && row.data && typeof row.data === 'object') {
          const remoteNorm = preserveLocalTheme(normalizeStoredData(row.data));
          if (Array.isArray(remoteNorm.appUsers) && remoteNorm.appUsers.length > 0) {
            latestUsers = remoteNorm.appUsers;
          }
          skipNextCloudPushRef.current = true;
          lastCloudUpdatedAtRef.current =
            remoteNorm.updatedAt || row.updated_at || new Date().toISOString();
          setData(remoteNorm);
          setSyncStatus('synced');
        }
      } catch {
        cloudFetchError = 'Sin conexión con la nube';
        setSyncStatus('offline');
      }

      const matched = latestUsers.find(
        (u) =>
          u.active !== false &&
          sanitizeUsernameInput(u.username) === cleanUser &&
          sanitizeSixDigitPin(u.pin) === cleanPin
      );

      if (!matched) {
        if (cloudFetchError) {
          setLoginError(
            `No se pudo verificar en la nube (${cloudFetchError}). Revisa las políticas de "taller_sync" en Supabase o usa un usuario ya guardado.`
          );
        } else {
          setLoginError(
            `Usuario "${cleanUser}" o PIN de 6 dígitos no coincide en este dispositivo ni en la nube.`
          );
        }
        return;
      }

      const resolvedRole = matched.role === 'trabajador' ? 'trabajador' : 'dueno';
      setSelectedRoleMode(resolvedRole);
      try {
        localStorage.setItem(ROLE_PREF_KEY, resolvedRole);
      } catch {
        // Ignorar
      }

      const nextSession = {
        id: matched.id,
        username: matched.username,
        displayName: matched.displayName || matched.username,
        role: resolvedRole,
        loggedAt: new Date().toISOString(),
      };

      try {
        localStorage.setItem(SESSION_USER_KEY, JSON.stringify(nextSession));
      } catch {
        // Ignorar
      }

      setSessionUser(nextSession);
      setLoginPin('');
      showToast(`Sesión iniciada (${getActorLabel(nextSession, resolvedRole)})`);
    } finally {
      setLoginSubmitting(false);
    }
  };

  const handleLogout = async () => {
    setDrawerOpen(false);
    try {
      localStorage.removeItem(SESSION_USER_KEY);
    } catch {
      // Ignorar
    }
    setSessionUser(null);
    showToast('Sesión cerrada');
  };

  // --- Administración de Usuarios y PIN de 6 dígitos (sincronizado en nube sin tocar código) ---
  const handleAddAppUser = (e) => {
    e.preventDefault();
    if (!isOwner) return;
    const cleanUser = sanitizeUsernameInput(newAppUsername);
    const cleanPin = sanitizeSixDigitPin(newAppPin);
    const cleanName = newAppDisplayName.trim() || cleanUser;

    if (!cleanUser || cleanUser.length < 2) {
      showToast('Escribe un usuario válido (mínimo 2 caracteres)');
      return;
    }
    if (cleanPin.length !== 6) {
      showToast('El PIN debe tener exactamente 6 números');
      return;
    }
    const existingList = Array.isArray(data.appUsers) ? data.appUsers : INITIAL_APP_USERS;
    if (existingList.some((u) => sanitizeUsernameInput(u.username) === cleanUser)) {
      showToast('Ese usuario ya existe');
      return;
    }

    const createdUser = {
      id: `usr-${Date.now()}`,
      username: cleanUser,
      displayName: cleanName,
      pin: cleanPin,
      role: newAppRole === 'dueno' ? 'dueno' : 'trabajador',
      active: true,
      createdAt: new Date().toISOString(),
    };

    setData((prev) => ({
      ...prev,
      appUsers: [...(Array.isArray(prev.appUsers) ? prev.appUsers : INITIAL_APP_USERS), createdUser],
    }));

    setNewAppUsername('');
    setNewAppDisplayName('');
    setNewAppPin('');
    setNewAppRole('trabajador');
    showToast(`Usuario "${createdUser.username}" creado y sincronizado`);
  };

  const handleSaveEditedUserPin = (userId) => {
    if (!isOwner) return;
    const cleanPin = sanitizeSixDigitPin(editingUserPinVal);
    if (cleanPin.length !== 6) {
      showToast('El nuevo PIN debe tener 6 números');
      return;
    }
    setData((prev) => ({
      ...prev,
      appUsers: (prev.appUsers || INITIAL_APP_USERS).map((u) =>
        u.id === userId ? { ...u, pin: cleanPin } : u
      ),
    }));
    setEditingUserPinId(null);
    setEditingUserPinVal('');
    showToast('PIN actualizado y sincronizado');
  };

  const handleToggleAppUserActive = (userId) => {
    if (!isOwner) return;
    const list = data.appUsers || INITIAL_APP_USERS;
    const target = list.find((u) => u.id === userId);
    if (!target) return;
    const activeOwners = list.filter((u) => u.role === 'dueno' && u.active !== false);
    if (target.role === 'dueno' && target.active !== false && activeOwners.length <= 1) {
      showToast('Debe quedar al menos un Administrador activo');
      return;
    }
    setData((prev) => ({
      ...prev,
      appUsers: (prev.appUsers || INITIAL_APP_USERS).map((u) =>
        u.id === userId ? { ...u, active: u.active === false ? true : false } : u
      ),
    }));
  };

  const handleDeleteAppUser = (userId) => {
    if (!isOwner) return;
    const list = data.appUsers || INITIAL_APP_USERS;
    const target = list.find((u) => u.id === userId);
    if (!target) return;
    const activeOwners = list.filter((u) => u.role === 'dueno' && u.active !== false);
    if (target.role === 'dueno' && activeOwners.length <= 1) {
      showToast('No puedes eliminar el único Administrador');
      return;
    }
    setData((prev) => ({
      ...prev,
      appUsers: (prev.appUsers || INITIAL_APP_USERS).filter((u) => u.id !== userId),
    }));
    showToast('Usuario eliminado');
  };

  const renderMoney = (val) => (hideAmounts ? '••••••' : formatMoney(val));

  const getLockSummaryLabel = (rep) => {
    const seq = rep.patternSequence || rep.patternPoints;
    if ((rep.lockType === 'patron' || rep.passwordType === 'pattern') && Array.isArray(seq) && seq.length > 0) {
      return `Patrón: ${formatPatternSequence(seq)}`;
    }
    if (rep.password) {
      return rep.password;
    }
    return 'Sin clave';
  };

  // --- Administración de Catálogo, Bandejas y Proveedores en Configuración ---
  const activeCfgBrand = useMemo(
    () => data.deviceCatalog.find((b) => b.id === cfgBrandId) || data.deviceCatalog[0] || null,
    [data.deviceCatalog, cfgBrandId]
  );

  const activeCfgSeries = useMemo(() => {
    if (!activeCfgBrand) return null;
    return activeCfgBrand.series.find((s) => s.id === cfgSeriesId) || activeCfgBrand.series[0] || null;
  }, [activeCfgBrand, cfgSeriesId]);

  const handleAddTrayOption = (e) => {
    e.preventDefault();
    if (!isOwner) return;
    const label = cfgNewTrayLabel.trim();
    if (!label) return;
    if (data.trayOptions.some((t) => t.label.toLowerCase() === label.toLowerCase())) {
      setCfgNewTrayLabel('');
      return;
    }
    const newId = `tray-${Date.now()}`;
    setData((prev) => ({
      ...prev,
      trayOptions: [...prev.trayOptions, { id: newId, label }],
    }));
    setCfgNewTrayLabel('');
    showToast(`Condición "${label}" agregada`);
  };

  const handleRemoveTrayOption = (trayId) => {
    if (!isOwner) return;
    if (data.trayOptions.length <= 1) {
      showToast('Debe quedar al menos una condición');
      return;
    }
    setData((prev) => ({
      ...prev,
      trayOptions: prev.trayOptions.filter((t) => t.id !== trayId),
    }));
  };

  const handleAddModelToCatalog = (e) => {
    e.preventDefault();
    if (!isOwner) return;
    const cleanModel = cfgNewModelName.trim();
    if (!cleanModel || !activeCfgBrand || !activeCfgSeries) return;

    setData((prev) => ({
      ...prev,
      deviceCatalog: prev.deviceCatalog.map((b) => {
        if (b.id !== activeCfgBrand.id) return b;
        return {
          ...b,
          series: b.series.map((s) => {
            if (s.id !== activeCfgSeries.id) return s;
            if (s.models.some((m) => m.toLowerCase() === cleanModel.toLowerCase())) return s;
            return { ...s, models: [...s.models, cleanModel] };
          }),
        };
      }),
    }));
    setCfgNewModelName('');
    showToast(`Modelo "${cleanModel}" agregado`);
  };

  const handleRemoveModelFromCatalog = (modelName) => {
    if (!isOwner || !activeCfgBrand || !activeCfgSeries) return;
    setData((prev) => ({
      ...prev,
      deviceCatalog: prev.deviceCatalog.map((b) => {
        if (b.id !== activeCfgBrand.id) return b;
        return {
          ...b,
          series: b.series.map((s) =>
            s.id === activeCfgSeries.id
              ? { ...s, models: s.models.filter((m) => m !== modelName) }
              : s
          ),
        };
      }),
    }));
  };

  const handleAddCustomBrandOrSeries = (e) => {
    e.preventDefault();
    if (!isOwner) return;
    const bName = cfgNewBrandName.trim();
    const sName = cfgNewSeriesName.trim() || 'Modelos generales';
    if (!bName) return;

    const existing = data.deviceCatalog.find((b) => b.name.toLowerCase() === bName.toLowerCase());
    if (existing) {
      const newSerId = `ser-${Date.now()}`;
      setData((prev) => ({
        ...prev,
        deviceCatalog: prev.deviceCatalog.map((b) =>
          b.id === existing.id
            ? { ...b, series: [...b.series, { id: newSerId, name: sName, models: [] }] }
            : b
        ),
      }));
      setCfgBrandId(existing.id);
      setCfgSeriesId(newSerId);
      setCfgNewBrandName('');
      setCfgNewSeriesName('');
      showToast(`Línea "${sName}" agregada a ${existing.name}`);
      return;
    }

    const newBrandId = `brand-${Date.now()}`;
    const newSerId = `ser-${Date.now()}-1`;
    setData((prev) => ({
      ...prev,
      deviceCatalog: [
        ...prev.deviceCatalog,
        {
          id: newBrandId,
          name: bName,
          series: [{ id: newSerId, name: sName, models: [] }],
        },
      ],
    }));
    setCfgBrandId(newBrandId);
    setCfgSeriesId(newSerId);
    setCfgNewBrandName('');
    setCfgNewSeriesName('');
    showToast(`Marca "${bName}" creada`);
  };

  const handleAddPartPreset = (e) => {
    e.preventDefault();
    if (!isOwner) return;
    const pName = cfgNewPartName.trim();
    if (!pName) return;
    if (data.partPresets.some((p) => p.toLowerCase() === pName.toLowerCase())) {
      setCfgNewPartName('');
      return;
    }
    setData((prev) => ({
      ...prev,
      partPresets: [...prev.partPresets, pName],
    }));
    setCfgNewPartName('');
    showToast(`Repuesto "${pName}" añadido`);
  };

  const handleRemovePartPreset = (partName) => {
    if (!isOwner) return;
    setData((prev) => ({
      ...prev,
      partPresets: prev.partPresets.filter((p) => p !== partName),
    }));
  };

  const handleAddSupplierPreset = (e) => {
    e.preventDefault();
    if (!isOwner) return;
    const sName = cfgNewSupplierName.trim();
    if (!sName) return;
    if (data.suppliers.some((s) => s.toLowerCase() === sName.toLowerCase())) {
      setCfgNewSupplierName('');
      return;
    }
    setData((prev) => ({
      ...prev,
      suppliers: [...prev.suppliers, sName],
    }));
    setCfgNewSupplierName('');
    showToast(`Proveedor "${sName}" agregado`);
  };

  const handleRemoveSupplierPreset = (supName) => {
    if (!isOwner) return;
    setData((prev) => ({
      ...prev,
      suppliers: prev.suppliers.filter((s) => s !== supName),
    }));
  };

  // --- Métricas generales y de hoy ---
  const summaryMetrics = useMemo(() => {
    let todayCollected = 0;
    let totalCollectedAll = 0;
    let pendingBalanceTotal = 0;
    let activeRepairsCount = 0;
    let completedRepairsCount = 0;
    let totalPhoneSales = 0;

    data.repairs.forEach((rep) => {
      const total = Number(rep.totalPrice) || 0;
      const paid = Number(rep.deposit) || 0;
      const pending = Math.max(0, total - paid);

      totalCollectedAll += paid;
      if (rep.status !== 'entregado') activeRepairsCount += 1;
      else completedRepairsCount += 1;
      pendingBalanceTotal += pending;

      const payments = Array.isArray(rep.payments) ? rep.payments : [];
      if (payments.length > 0) {
        payments.forEach((p) => {
          if (p.date && getLocalDayKey(new Date(p.date)) === currentDayKey) {
            todayCollected += Number(p.amount) || 0;
          }
        });
      } else if (rep.createdAt && getLocalDayKey(new Date(rep.createdAt)) === currentDayKey) {
        todayCollected += paid;
      }
    });

    data.phoneSales.forEach((sale) => {
      const val = Number(sale.salePrice) || 0;
      totalPhoneSales += val;
      totalCollectedAll += val;
      if (sale.soldAt && getLocalDayKey(new Date(sale.soldAt)) === currentDayKey) {
        todayCollected += val;
      }
    });

    const pendingOrdersCount = data.orders.filter((o) => o.status !== 'recibido').length;
    const chinaOrdersCount = data.chinaOrders.filter((c) => c.status !== 'recibido').length;
    const availablePhonesCount = data.phones.filter((p) => p.status !== 'vendido').length;

    return {
      todayCollected,
      totalCollectedAll,
      pendingBalanceTotal,
      activeRepairsCount,
      completedRepairsCount,
      totalPhoneSales,
      pendingOrdersCount,
      chinaOrdersCount,
      availablePhonesCount,
    };
  }, [data.repairs, data.phoneSales, data.orders, data.chinaOrders, data.phones, currentDayKey]);

  const getHeroSlotDisplay = useCallback(
    (slotId) => {
      switch (slotId) {
        case 'deliveredCount':
          return {
            label: 'Arreglos entregados',
            value: `${summaryMetrics.completedRepairsCount} equipos`,
            color: '#34D399',
          };
        case 'activeRepairs':
          return {
            label: 'Equipos en taller',
            value: `${summaryMetrics.activeRepairsCount} activos`,
            color: '#60A5FA',
          };
        case 'totalCollectedAll':
          return {
            label: 'Total recaudado',
            value: renderMoney(summaryMetrics.totalCollectedAll),
            color: '#34D399',
          };
        case 'phoneSalesIncome':
          return {
            label: 'Ventas de celulares',
            value: renderMoney(summaryMetrics.totalPhoneSales),
            color: '#34D399',
          };
        case 'pendingOrders':
          return {
            label: 'Pedidos pendientes',
            value: `${summaryMetrics.pendingOrdersCount} por pedir`,
            color: '#FBBF24',
          };
        case 'chinaOrders':
          return {
            label: 'Pedidos AliExpress',
            value: `${summaryMetrics.chinaOrdersCount} pendientes`,
            color: '#60A5FA',
          };
        case 'availablePhones':
          return {
            label: 'Celulares en vitrina',
            value: `${summaryMetrics.availablePhonesCount} disp.`,
            color: '#34D399',
          };
        case 'pendingBalance':
        default:
          return {
            label: 'Saldo por cobrar',
            value: renderMoney(summaryMetrics.pendingBalanceTotal),
            color: '#FBBF24',
          };
      }
    },
    [summaryMetrics, hideAmounts]
  );

  // Para trabajador solo permitimos: ingresos hoy, saldo por cobrar y arreglos entregados
  const workerVisibleSlots = useMemo(() => {
    const allowed = ['pendingBalance', 'deliveredCount'];
    const current = Array.isArray(data.heroSlots) ? data.heroSlots : allowed;
    const filtered = current.filter((id) => allowed.includes(id));
    return filtered.length === 2 ? filtered : allowed;
  }, [data.heroSlots]);

  // --- Lista de movimientos en Taller: SOLO reparaciones de celulares (entregados al final) ---
  const unifiedMovements = useMemo(() => {
    const items = [];

    data.repairs.forEach((rep) => {
      const total = Number(rep.totalPrice) || 0;
      const paid = Number(rep.deposit) || 0;
      const pending = Math.max(0, total - paid);
      items.push({
        uid: `rep-${rep.id}`,
        kind: 'reparacion',
        title: `${rep.clientName} • ${rep.deviceModel}`,
        subtitle: `Orden #${rep.orderNumber} — ${rep.workDescription}`,
        amount: paid,
        total,
        pending,
        status: rep.status,
        isDelivered: rep.status === 'entregado',
        date: rep.createdAt,
        rawRepair: rep,
      });
    });

    return items.sort((a, b) => {
      if (a.isDelivered !== b.isDelivered) {
        return a.isDelivered ? 1 : -1;
      }
      return new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime();
    });
  }, [data.repairs]);

  const homeFilteredMovements = useMemo(() => {
    const q = homeSearchQuery.trim().toLowerCase();
    if (!q) return unifiedMovements;
    return unifiedMovements.filter((item) => {
      const extra = item.rawRepair
        ? `${item.rawRepair.clientCedula || ''} ${item.rawRepair.clientPhone || ''} ${item.rawRepair.clientAddress || ''} ${item.rawRepair.notes || ''} ${item.rawRepair.receivedState || ''}`
        : item.rawSale
        ? `${item.rawSale.category || ''} ${item.rawSale.specs || ''} ${item.rawSale.buyerPhone || ''} ${item.rawSale.notes || ''}`
        : item.rawOrder
        ? `${item.rawOrder.clientRef || ''} ${item.rawOrder.notes || ''}`
        : '';
      return `${item.title} ${item.subtitle} ${extra}`.toLowerCase().includes(q);
    });
  }, [unifiedMovements, homeSearchQuery]);

  // --- Estadísticas por rango (solo dueño) ---
  const periodStats = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfWeek = startOfToday - 6 * 24 * 60 * 60 * 1000;
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

    const isInPeriod = (isoStr) => {
      if (statsPeriod === 'todo') return true;
      if (!isoStr) return false;
      const t = new Date(isoStr).getTime();
      if (Number.isNaN(t)) return false;
      if (statsPeriod === 'hoy') return getLocalDayKey(new Date(isoStr)) === currentDayKey;
      if (statsPeriod === 'semana') return t >= startOfWeek;
      return t >= startOfMonth;
    };

    let incomeInPeriod = 0;
    let phoneSalesIncomeInPeriod = 0;
    let pendingInPeriod = 0;
    let repairsCountInPeriod = 0;
    let deliveredInPeriod = 0;
    const workBreakdown = {};

    data.repairs.forEach((rep) => {
      const payments = Array.isArray(rep.payments) ? rep.payments : [];
      if (payments.length > 0) {
        payments.forEach((p) => {
          if (isInPeriod(p.date)) {
            incomeInPeriod += Number(p.amount) || 0;
          }
        });
      } else if (isInPeriod(rep.createdAt)) {
        incomeInPeriod += Number(rep.deposit) || 0;
      }

      if (isInPeriod(rep.createdAt)) {
        repairsCountInPeriod += 1;
        const total = Number(rep.totalPrice) || 0;
        const paid = Number(rep.deposit) || 0;
        pendingInPeriod += Math.max(0, total - paid);
        if (rep.status === 'entregado' || rep.status === 'listo') {
          deliveredInPeriod += 1;
        }
        const key = (rep.workDescription || 'Reparación general').trim();
        workBreakdown[key] = (workBreakdown[key] || 0) + 1;
      }
    });

    data.phoneSales.forEach((sale) => {
      if (isInPeriod(sale.soldAt)) {
        const val = Number(sale.salePrice) || 0;
        incomeInPeriod += val;
        phoneSalesIncomeInPeriod += val;
      }
    });

    const topWorks = Object.entries(workBreakdown).sort((a, b) => b[1] - a[1]);

    const fmtShortDate = (dObj) =>
      dObj.toLocaleDateString('es-CO', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    const fmtMonthName = (dObj) =>
      dObj.toLocaleDateString('es-CO', {
        month: 'long',
        year: 'numeric',
      });

    let rangeDescription = '';
    if (statsPeriod === 'hoy') {
      rangeDescription = `Hoy • ${fmtShortDate(now)}`;
    } else if (statsPeriod === 'semana') {
      const weekStartObj = new Date(startOfWeek);
      rangeDescription = `Últimos 7 días • Del ${fmtShortDate(weekStartObj)} al ${fmtShortDate(now)}`;
    } else if (statsPeriod === 'mes') {
      const monthStartObj = new Date(now.getFullYear(), now.getMonth(), 1);
      const capMonth = fmtMonthName(now);
      rangeDescription = `${capMonth.charAt(0).toUpperCase() + capMonth.slice(1)} • Desde ${fmtShortDate(monthStartObj)} al ${fmtShortDate(now)}`;
    } else {
      const yearNum = now.getFullYear();
      rangeDescription = `Acumulado anual ${yearNum} • Todo el historial activo`;
    }

    // Serie diaria para diagrama de barras estilo ArtPay (últimos 7 días o días del período)
    const chartBars = [];
    for (let i = 6; i >= 0; i -= 1) {
      const dObj = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const dKey = getLocalDayKey(dObj);
      let dayRepIncome = 0;
      let daySaleIncome = 0;

      data.repairs.forEach((rep) => {
        const payments = Array.isArray(rep.payments) ? rep.payments : [];
        if (payments.length > 0) {
          payments.forEach((p) => {
            if (p.date && getLocalDayKey(new Date(p.date)) === dKey) {
              dayRepIncome += Number(p.amount) || 0;
            }
          });
        } else if (rep.createdAt && getLocalDayKey(new Date(rep.createdAt)) === dKey) {
          dayRepIncome += Number(rep.deposit) || 0;
        }
      });

      data.phoneSales.forEach((sale) => {
        if (sale.soldAt && getLocalDayKey(new Date(sale.soldAt)) === dKey) {
          daySaleIncome += Number(sale.salePrice) || 0;
        }
      });

      const shortLbl = dObj.toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });
      chartBars.push({
        key: dKey,
        label: shortLbl,
        repIncome: dayRepIncome,
        saleIncome: daySaleIncome,
        total: dayRepIncome + daySaleIncome,
      });
    }

    const maxBarValue = Math.max(1, ...chartBars.map((b) => b.total));
    const repairOnlyIncomeInPeriod = Math.max(0, incomeInPeriod - phoneSalesIncomeInPeriod);

    return {
      incomeInPeriod,
      repairOnlyIncomeInPeriod,
      phoneSalesIncomeInPeriod,
      pendingInPeriod,
      repairsCountInPeriod,
      deliveredInPeriod,
      topWorks,
      rangeDescription,
      chartBars,
      maxBarValue,
    };
  }, [data.repairs, data.phoneSales, statsPeriod, currentDayKey]);

  // --- Copiado rápido al portapapeles ---
  const copyTextToClipboard = useCallback(
    async (textToCopy, successLabel = 'Copiado al portapapeles') => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(textToCopy);
        } else {
          const ta = document.createElement('textarea');
          ta.value = textToCopy;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        }
        showToast(successLabel);
      } catch {
        showToast('No se pudo copiar automáticamente');
      }
    },
    [showToast]
  );

  const handleCopyRepairInfo = (rep) => {
    const trayObj = (data.trayOptions || INITIAL_TRAY_OPTIONS).find(
      (t) => t.id === rep.trayStatus
    );
    const total = Number(rep.totalPrice) || 0;
    const paid = Number(rep.deposit) || 0;
    const balance = Math.max(0, total - paid);

    const lines = [
      `*${data.shopName || 'Dubante de celulares'} — Orden #${rep.orderNumber}*`,
      `• Cliente: ${rep.clientName}`,
      rep.clientPhone ? `• Teléfono: ${rep.clientPhone}` : null,
      rep.clientAddress ? `• Dirección: ${rep.clientAddress}` : null,
      `• Equipo: ${rep.deviceModel}`,
      `• Arreglo: ${rep.workDescription}`,
      rep.receivedState ? `• Cómo se recibe: ${rep.receivedState}` : null,
      `• Bandeja / Accesorios: ${trayObj ? trayObj.label : 'Con bandeja SIM'}`,
      `• Clave / Patrón: ${getLockSummaryLabel(rep)}`,
      `• Valor total: ${formatMoney(total)}`,
      `• Abonado: ${formatMoney(paid)}`,
      `• Saldo pendiente: ${formatMoney(balance)}`,
      rep.notes ? `• Notas: ${rep.notes}` : null,
    ].filter(Boolean);

    copyTextToClipboard(lines.join('\n'), `Datos de ${rep.clientName} copiados`);
  };

  // --- Abrir modal nueva reparación (siempre inicia en estado 'recibido') ---
  const openNewRepairModal = () => {
    const firstTray = (data.trayOptions && data.trayOptions[0]?.id) || 'con_bandeja';
    setEditingRepairId(null);
    setRepClientName('');
    setRepClientCedula('');
    setRepClientPhone('');
    setRepClientAddress('');
    setRepDeviceModel('');
    setRepReceivedState('');
    setRepTrayStatus(firstTray);
    setRepWorkDesc('');
    setRepLockType('pin');
    setRepPassword('');
    setRepPatternSeq([]);
    setRepTotalPrice('');
    setRepDeposit('');
    setRepStatus('recibido');
    setRepNotes('');
    setRepError('');
    setShowRepairModal(true);
  };

  const openEditRepairModal = (rep) => {
    const firstTray = (data.trayOptions && data.trayOptions[0]?.id) || 'con_bandeja';
    setEditingRepairId(rep.id);
    setRepClientName(rep.clientName || '');
    setRepClientCedula(rep.clientCedula || '');
    setRepClientPhone(rep.clientPhone || '');
    setRepClientAddress(rep.clientAddress || '');
    setRepDeviceModel(rep.deviceModel || '');
    setRepReceivedState(rep.receivedState || '');
    setRepTrayStatus(rep.trayStatus || firstTray);
    setRepWorkDesc(rep.workDescription || '');

    const seq = rep.patternSequence || rep.patternPoints;
    const hasPattern =
      (rep.lockType === 'patron' || rep.passwordType === 'pattern') &&
      Array.isArray(seq) &&
      seq.length > 0;
    if (hasPattern) {
      setRepLockType('patron');
      setRepPatternSeq(seq);
      setRepPassword('');
    } else if (rep.password) {
      setRepLockType('pin');
      setRepPassword(rep.password);
      setRepPatternSeq([]);
    } else {
      setRepLockType('ninguna');
      setRepPassword('');
      setRepPatternSeq([]);
    }

    setRepTotalPrice(rep.totalPrice ? Number(rep.totalPrice).toLocaleString('es-CO') : '');
    setRepDeposit(rep.deposit ? Number(rep.deposit).toLocaleString('es-CO') : '');
    setRepStatus(rep.status || 'recibido');
    setRepNotes(rep.notes || '');
    setRepError('');
    setShowRepairModal(true);
  };

  const handleSaveRepair = (e) => {
    e.preventDefault();
    setRepError('');

    if (!repClientName.trim()) {
      setRepError('Escribe el nombre del cliente.');
      return;
    }
    if (!repDeviceModel.trim()) {
      setRepError('Escribe o selecciona el modelo del celular.');
      return;
    }
    if (!repWorkDesc.trim()) {
      setRepError('Describe qué arreglo se va a realizar (ej: Cambio de pantalla).');
      return;
    }

    const totalNum = parseMoneyInput(repTotalPrice);
    const depositNum = parseMoneyInput(repDeposit);

    if (depositNum > totalNum && totalNum > 0) {
      setRepError('El abono no puede ser mayor al valor total del arreglo.');
      return;
    }

    const finalLockType =
      repLockType === 'patron' && repPatternSeq.length > 0
        ? 'patron'
        : repLockType === 'pin' && repPassword.trim()
        ? 'pin'
        : 'ninguna';

    const finalPassword = finalLockType === 'pin' ? repPassword.trim() : '';
    const finalPatternSeq = finalLockType === 'patron' ? repPatternSeq : [];

    const nowIso = new Date().toISOString();

    if (editingRepairId) {
      setData((prev) => ({
        ...prev,
        repairs: prev.repairs.map((r) => {
          if (r.id !== editingRepairId) return r;
          const prevDeposit = Number(r.deposit) || 0;
          const diff = depositNum - prevDeposit;
          const existingPayments = Array.isArray(r.payments) ? r.payments : [];
          const nextPayments =
            diff > 0
              ? [...existingPayments, { id: Date.now().toString(), amount: diff, date: nowIso }]
              : existingPayments;
          const becameDelivered = repStatus === 'entregado' && r.status !== 'entregado';
          return {
            ...r,
            clientName: repClientName.trim(),
            clientCedula: repClientCedula.trim(),
            clientPhone: repClientPhone.trim(),
            clientAddress: repClientAddress.trim(),
            deviceModel: repDeviceModel.trim(),
            receivedState: repReceivedState.trim(),
            trayStatus: repTrayStatus,
            workDescription: repWorkDesc.trim(),
            lockType: finalLockType,
            password: finalPassword,
            patternSequence: finalPatternSeq,
            totalPrice: totalNum,
            deposit: depositNum,
            status: repStatus,
            deliveredAt:
              repStatus === 'entregado'
                ? becameDelivered
                  ? nowIso
                  : r.deliveredAt || nowIso
                : null,
            notes: repNotes.trim(),
            updatedBy: actorLabel,
            payments: nextPayments,
          };
        }),
      }));
      showToast('Reparación actualizada');
    } else {
      const orderNum = data.nextOrderNumber || 1001;
      const newRepair = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        orderNumber: orderNum,
        clientName: repClientName.trim(),
        clientCedula: repClientCedula.trim(),
        clientPhone: repClientPhone.trim(),
        clientAddress: repClientAddress.trim(),
        deviceModel: repDeviceModel.trim(),
        receivedState: repReceivedState.trim(),
        trayStatus: repTrayStatus,
        workDescription: repWorkDesc.trim(),
        lockType: finalLockType,
        password: finalPassword,
        patternSequence: finalPatternSeq,
        totalPrice: totalNum,
        deposit: depositNum,
        status: 'recibido',
        deliveredAt: null,
        notes: repNotes.trim(),
        createdAt: nowIso,
        createdBy: actorLabel,
        createdByUsername: sessionUser?.username || '',
        payments: depositNum > 0 ? [{ id: Date.now().toString(), amount: depositNum, date: nowIso }] : [],
      };

      setData((prev) => ({
        ...prev,
        nextOrderNumber: orderNum + 1,
        repairs: [newRepair, ...prev.repairs],
      }));
      showToast(`Orden #${orderNum} registrada en Recibido`);
    }

    setShowRepairModal(false);
  };

  const handleUpdateRepairStatus = (repairId, nextStatus) => {
    const nowIso = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      repairs: prev.repairs.map((r) => {
        if (r.id !== repairId) return r;
        return {
          ...r,
          status: nextStatus,
          deliveredAt: nextStatus === 'entregado' ? r.deliveredAt || nowIso : null,
          updatedBy: actorLabel,
        };
      }),
    }));
    if (selectedRepairDetail?.id === repairId) {
      setSelectedRepairDetail((prev) =>
        prev
          ? {
              ...prev,
              status: nextStatus,
              deliveredAt: nextStatus === 'entregado' ? prev.deliveredAt || nowIso : null,
              updatedBy: actorLabel,
            }
          : null
      );
    }
    if (nextStatus === 'entregado') {
      showToast('Entregado: pasó al final y se borrará en 20 días de garantía');
    }
  };

  const handleAddRepairPayment = (e) => {
    e.preventDefault();
    if (!selectedRepairDetail) return;
    const addAmt = parseMoneyInput(extraDepositInput);
    if (!addAmt || addAmt <= 0) return;

    const total = Number(selectedRepairDetail.totalPrice) || 0;
    const currentPaid = Number(selectedRepairDetail.deposit) || 0;
    const maxAllowed = total > 0 ? Math.max(0, total - currentPaid) : addAmt;
    const finalPay = total > 0 ? Math.min(addAmt, maxAllowed) : addAmt;
    if (finalPay <= 0) return;

    const nowIso = new Date().toISOString();
    const nextDeposit = currentPaid + finalPay;

    setData((prev) => ({
      ...prev,
      repairs: prev.repairs.map((r) => {
        if (r.id !== selectedRepairDetail.id) return r;
        const existingPayments = Array.isArray(r.payments) ? r.payments : [];
        return {
          ...r,
          deposit: nextDeposit,
          updatedBy: actorLabel,
          payments: [...existingPayments, { id: Date.now().toString(), amount: finalPay, date: nowIso }],
        };
      }),
    }));

    setSelectedRepairDetail((prev) =>
      prev
        ? {
            ...prev,
            deposit: nextDeposit,
            updatedBy: actorLabel,
            payments: [...(prev.payments || []), { id: Date.now().toString(), amount: finalPay, date: nowIso }],
          }
        : null
    );
    setExtraDepositInput('');
    showToast(`Abono de ${formatMoney(finalPay)} registrado`);
  };

  const confirmDeleteRepair = () => {
    if (!repairToDelete || !canModifyRecord(repairToDelete)) return;
    setData((prev) => ({
      ...prev,
      repairs: prev.repairs.filter((r) => r.id !== repairToDelete.id),
    }));
    if (selectedRepairDetail?.id === repairToDelete.id) setSelectedRepairDetail(null);
    setRepairToDelete(null);
    showToast('Registro eliminado');
  };

  // --- Apartado Realizar Pedido (crear o editar sin mostrar proveedor al trabajador) ---
  const orderFormRef = useRef(null);

  const startEditPurchaseOrder = (ord) => {
    setOrdersSubTab('ahora');
    setOrderEntryMode('detallado');
    setEditingOrderId(ord.id);
    setOrderItemName(ord.itemName || '');
    setOrderClientRef(ord.clientRef || '');
    setOrderSupplier(isOwner ? ord.supplier || '' : '');
    setOrderQuantity(String(ord.quantity || 1));
    setOrderCost(ord.totalCost ? Number(ord.totalCost).toLocaleString('es-CO') : '');
    setOrderNotes(ord.notes || '');
    setOrderFormError('');
    setSelectedOrderDetail(null);
    setTimeout(() => {
      if (orderFormRef.current && orderFormRef.current.scrollIntoView) {
        orderFormRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 80);
  };

  const cancelEditPurchaseOrder = () => {
    setEditingOrderId(null);
    setOrderItemName('');
    setOrderClientRef('');
    setOrderSupplier('');
    setOrderQuantity('1');
    setOrderCost('');
    setOrderNotes('');
    setOrderFormError('');
  };

  const handleAddPurchaseOrder = (e) => {
    e.preventDefault();
    setOrderFormError('');

    if (!orderItemName.trim()) {
      setOrderFormError('Escribe o selecciona el repuesto o producto que vas a pedir.');
      return;
    }

    const qty = Math.max(1, Number(orderQuantity) || 1);
    const totalCost = parseMoneyInput(orderCost);

    if (editingOrderId) {
      setData((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => {
          if (o.id !== editingOrderId) return o;
          return {
            ...o,
            itemName: orderItemName.trim(),
            clientRef: orderClientRef.trim(),
            // Si edita el trabajador, se conserva intacto el proveedor original del administrador sin mostrarlo
            supplier: isOwner ? orderSupplier.trim() : o.supplier || '',
            quantity: qty,
            totalCost,
            notes: orderNotes.trim(),
            updatedBy: actorLabel,
          };
        }),
      }));
      cancelEditPurchaseOrder();
      showToast('Pedido actualizado');
      return;
    }

    const newOrder = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      itemName: orderItemName.trim(),
      clientRef: orderClientRef.trim(),
      supplier: isOwner ? orderSupplier.trim() : '',
      quantity: qty,
      totalCost,
      status: 'pendiente',
      notes: orderNotes.trim(),
      createdAt: new Date().toISOString(),
      createdBy: actorLabel,
      createdByUsername: sessionUser?.username || '',
    };

    setData((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
    }));

    setOrderItemName('');
    setOrderClientRef('');
    setOrderSupplier('');
    setOrderQuantity('1');
    setOrderCost('');
    setOrderNotes('');
    showToast('Pedido agregado a la lista');
  };

  const handleCycleOrderStatus = (orderId, nextStatus) => {
    setData((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)),
    }));
    if (selectedOrderDetail?.id === orderId) {
      setSelectedOrderDetail((prev) => (prev ? { ...prev, status: nextStatus } : null));
    }
  };

  const toggleOrderSelectionForGroup = (orderId) => {
    setSelectedOrderIdsForGroup((prev) =>
      prev.includes(orderId) ? prev.filter((id) => id !== orderId) : [...prev, orderId]
    );
  };

  const handleBuildGroupedOrders = (mergeIntoSingleCard = false) => {
    const selectedList = data.orders.filter((o) => selectedOrderIdsForGroup.includes(o.id));
    if (selectedList.length < 2) {
      showToast('Selecciona al menos 2 pedidos para agrupar');
      return;
    }

    const totalCostSum = selectedList.reduce((acc, o) => acc + (Number(o.totalCost) || 0), 0);
    const suppliersSet = isOwner
      ? Array.from(new Set(selectedList.map((o) => (o.supplier || '').trim()).filter(Boolean)))
      : [];
    const combinedSupplier = suppliersSet.join(' / ');

    const formattedText = selectedList
      .map((o) => {
        const qtyPrefix = Number(o.quantity) > 1 ? `${o.quantity}x ` : '';
        const noteExtra = o.notes ? ` (${o.notes})` : '';
        return `- ${qtyPrefix}${o.itemName}${noteExtra}`;
      })
      .join('\n\n');

    if (mergeIntoSingleCard) {
      const mergedTitle = selectedList
        .map((o) => `${Number(o.quantity) > 1 ? `${o.quantity}x ` : ''}${o.itemName}`)
        .join(' / ');
      const mergedNotes = selectedList
        .map((o) => o.notes || '')
        .filter(Boolean)
        .join(' • ');

      const consolidatedOrder = {
        id: `${Date.now()}-grp`,
        itemName: mergedTitle,
        clientRef: selectedList
          .map((o) => o.clientRef)
          .filter(Boolean)
          .join(', '),
        supplier: combinedSupplier,
        quantity: 1,
        totalCost: totalCostSum,
        status: 'pendiente',
        notes: mergedNotes,
        groupedItems: selectedList,
        createdAt: new Date().toISOString(),
        createdBy: actorLabel,
        createdByUsername: sessionUser?.username || '',
      };

      setData((prev) => ({
        ...prev,
        orders: [
          consolidatedOrder,
          ...prev.orders.filter((o) => !selectedOrderIdsForGroup.includes(o.id)),
        ],
      }));
      setGroupSelectMode(false);
      setSelectedOrderIdsForGroup([]);
      copyTextToClipboard(formattedText, 'Pedidos unificados en 1 y copiados');
      return;
    }

    setGroupedOrdersSummaryModal({
      items: selectedList,
      totalCostSum,
      combinedSupplier,
      formattedText,
    });
  };

  const confirmDeleteOrder = () => {
    if (!orderToDelete || !canModifyRecord(orderToDelete)) return;
    setData((prev) => ({
      ...prev,
      orders: prev.orders.filter((o) => o.id !== orderToDelete.id),
    }));
    if (selectedOrderDetail?.id === orderToDelete.id) setSelectedOrderDetail(null);
    setOrderToDelete(null);
    showToast('Pedido eliminado');
  };

  // --- Apartado Pedidos AliExpress / China ---
  const handleAddChinaOrder = (e) => {
    e.preventDefault();
    setChinaFormError('');
    if (!chinaItemName.trim()) {
      setChinaFormError('Escribe qué quieres comprar en AliExpress / China.');
      return;
    }
    const newChina = {
      id: `${Date.now()}-cn`,
      itemName: chinaItemName.trim(),
      quantity: Math.max(1, Number(chinaQuantity) || 1),
      estPrice: parseMoneyInput(chinaEstPrice),
      storeOrLink: chinaLinkOrStore.trim(),
      notes: chinaNotes.trim(),
      status: 'por_pedir',
      createdAt: new Date().toISOString(),
      createdBy: actorLabel,
    };
    setData((prev) => ({
      ...prev,
      chinaOrders: [newChina, ...prev.chinaOrders],
    }));
    setChinaItemName('');
    setChinaQuantity('1');
    setChinaEstPrice('');
    setChinaLinkOrStore('');
    setChinaNotes('');
    showToast('Agregado a Pedidos AliExpress / China');
  };

  const handleCycleChinaStatus = (chinaId, nextStatus) => {
    setData((prev) => ({
      ...prev,
      chinaOrders: prev.chinaOrders.map((c) => (c.id === chinaId ? { ...c, status: nextStatus } : c)),
    }));
  };

  const confirmDeleteChinaOrder = () => {
    if (!chinaToDelete || !isOwner) return;
    setData((prev) => ({
      ...prev,
      chinaOrders: prev.chinaOrders.filter((c) => c.id !== chinaToDelete.id),
    }));
    setChinaToDelete(null);
    showToast('Pedido de AliExpress eliminado');
  };

  // --- Apartado Lista de Deseos ---
  const handleAddWish = (e) => {
    e.preventDefault();
    setWishFormError('');
    if (!wishNameInput.trim()) {
      setWishFormError('Escribe qué deseas comprar más adelante.');
      return;
    }
    const newWish = {
      id: `${Date.now()}-wish`,
      name: wishNameInput.trim(),
      estPrice: parseMoneyInput(wishPriceInput),
      notes: wishNotesInput.trim(),
      createdAt: new Date().toISOString(),
      createdBy: actorLabel,
    };
    setData((prev) => ({
      ...prev,
      wishes: [newWish, ...prev.wishes],
    }));
    setWishNameInput('');
    setWishPriceInput('');
    setWishNotesInput('');
    showToast('Agregado a tu Lista de Deseos');
  };

  const handleMoveWishToChinaOrder = (wish) => {
    const newChina = {
      id: `${Date.now()}-cn-from-wish`,
      itemName: wish.name,
      quantity: 1,
      estPrice: Number(wish.estPrice) || 0,
      storeOrLink: 'AliExpress',
      notes: wish.notes || 'Pasado desde Lista de Deseos',
      status: 'por_pedir',
      createdAt: new Date().toISOString(),
      createdBy: actorLabel,
    };
    setData((prev) => ({
      ...prev,
      wishes: prev.wishes.filter((w) => w.id !== wish.id),
      chinaOrders: [newChina, ...prev.chinaOrders],
    }));
    showToast(`"${wish.name}" pasó a Pedidos AliExpress / China`);
  };

  const confirmDeleteWish = () => {
    if (!wishToDelete || !isOwner) return;
    setData((prev) => ({
      ...prev,
      wishes: prev.wishes.filter((w) => w.id !== wishToDelete.id),
    }));
    setWishToDelete(null);
    showToast('Deseo eliminado');
  };

  // --- Apartado Productos (Celulares, Scooters, Aires, Bafles, etc.) ---
  const handleAddPhoneToStock = (e) => {
    e.preventDefault();
    setPhoneFormError('');

    if (!phoneModelInput.trim()) {
      setPhoneFormError('Escribe o selecciona el producto o modelo.');
      return;
    }

    const salePrice = parseMoneyInput(phoneSalePriceInput);
    if (!salePrice || salePrice <= 0) {
      setPhoneFormError('Escribe el precio de venta del producto.');
      return;
    }

    const costPrice = isOwner ? parseMoneyInput(phoneCostInput) : 0;
    const chosenCat = (productCategoryInput || 'Celular').trim();

    const newPhone = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      category: chosenCat,
      model: phoneModelInput.trim(),
      specs: phoneSpecsInput.trim(),
      imei: phoneImeiInput.trim(),
      color: phoneColorInput.trim(),
      costPrice,
      salePrice,
      notes: phoneNotesInput.trim(),
      status: 'disponible',
      createdAt: new Date().toISOString(),
      createdBy: actorLabel,
      createdByUsername: sessionUser?.username || '',
      soldAt: null,
      buyerName: '',
    };

    setData((prev) => ({
      ...prev,
      phones: [newPhone, ...prev.phones],
    }));

    setPhoneModelInput('');
    setPhoneSpecsInput('');
    setPhoneImeiInput('');
    setPhoneColorInput('');
    setPhoneCostInput('');
    setPhoneSalePriceInput('');
    setPhoneNotesInput('');
    showToast('Producto agregado al inventario');
  };

  const openSellPhoneModal = (phone) => {
    setPhoneToSell(phone);
    setSellBuyerName('');
    setSellBuyerCedula('');
    setSellBuyerPhone('');
    setSellPaymentMethod('Pago en efectivo');
    setSellWarrantyMonths('1');
    setSellFinalPrice(Number(phone.salePrice || 0).toLocaleString('es-CO'));
  };

  const handleConfirmSellPhone = (e) => {
    e.preventDefault();
    if (!phoneToSell) return;

    const finalPrice = parseMoneyInput(sellFinalPrice) || Number(phoneToSell.salePrice) || 0;
    const nowIso = new Date().toISOString();
    const buyer = sellBuyerName.trim();
    const buyerCedula = sellBuyerCedula.trim();
    const buyerPhone = sellBuyerPhone.trim();
    const paymentMethod = sellPaymentMethod.trim() || 'Pago en efectivo';
    const warrantyMonths = sellWarrantyMonths.trim() || '1';
    const saleOrderNum = data.nextOrderNumber || 1001;

    const saleRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      orderNumber: saleOrderNum,
      phoneId: phoneToSell.id,
      category: phoneToSell.category || 'Celular',
      model: phoneToSell.model,
      specs: phoneToSell.specs || '',
      imei: phoneToSell.imei || '',
      color: phoneToSell.color || '',
      notes: phoneToSell.notes || '',
      salePrice: finalPrice,
      costPrice: Number(phoneToSell.costPrice) || 0,
      buyerName: buyer,
      buyerCedula,
      buyerPhone,
      paymentMethod,
      warrantyMonths,
      soldAt: nowIso,
      soldBy: actorLabel,
      createdBy: actorLabel,
      createdByUsername: sessionUser?.username || '',
      soldByUsername: sessionUser?.username || '',
    };

    setData((prev) => ({
      ...prev,
      nextOrderNumber: saleOrderNum + 1,
      phones: prev.phones.map((p) =>
        p.id === phoneToSell.id
          ? {
              ...p,
              status: 'vendido',
              salePrice: finalPrice,
              buyerName: buyer,
              buyerCedula,
              buyerPhone,
              paymentMethod,
              warrantyMonths,
              soldAt: nowIso,
              soldBy: actorLabel,
              soldByUsername: sessionUser?.username || '',
            }
          : p
      ),
      phoneSales: [saleRecord, ...prev.phoneSales],
    }));

    setPhoneToSell(null);
    showToast(`¡Vendido! ${phoneToSell.model} por ${formatMoney(finalPrice)}`);
  };

  const openEditSaleModal = (sale) => {
    setEditingSaleId(sale.id);
    setEditSaleCategory(sale.category || 'Celular');
    setEditSaleModel(sale.model || '');
    setEditSaleSpecs(sale.specs || '');
    setEditSaleImei(sale.imei || '');
    setEditSaleBuyer(sale.buyerName || '');
    setEditSaleBuyerCedula(sale.buyerCedula || '');
    setEditSaleBuyerPhone(sale.buyerPhone || '');
    setEditSalePaymentMethod(sale.paymentMethod || 'Pago en efectivo');
    setEditSalePrice(Number(sale.salePrice || 0).toLocaleString('es-CO'));
    setSelectedSaleDetail(null);
  };

  const handleSaveEditedSale = (e) => {
    e.preventDefault();
    if (!editingSaleId || !editSaleModel.trim()) return;
    const updatedPrice = parseMoneyInput(editSalePrice);
    if (!updatedPrice || updatedPrice <= 0) return;

    const targetSale = data.phoneSales.find((s) => s.id === editingSaleId);
    if (!targetSale || !canModifyRecord(targetSale)) return;

    setData((prev) => ({
      ...prev,
      phoneSales: prev.phoneSales.map((s) =>
        s.id === editingSaleId
          ? {
              ...s,
              category: editSaleCategory || s.category || 'Celular',
              model: editSaleModel.trim(),
              specs: editSaleSpecs.trim(),
              imei: editSaleImei.trim(),
              buyerName: editSaleBuyer.trim(),
              buyerCedula: editSaleBuyerCedula.trim(),
              buyerPhone: editSaleBuyerPhone.trim(),
              paymentMethod: editSalePaymentMethod.trim() || 'Pago en efectivo',
              salePrice: updatedPrice,
              updatedBy: actorLabel,
            }
          : s
      ),
      phones: targetSale.phoneId
        ? prev.phones.map((p) =>
            p.id === targetSale.phoneId
              ? {
                  ...p,
                  category: editSaleCategory || p.category || 'Celular',
                  model: editSaleModel.trim(),
                  specs: editSaleSpecs.trim(),
                  imei: editSaleImei.trim(),
                  buyerName: editSaleBuyer.trim(),
                  buyerCedula: editSaleBuyerCedula.trim(),
                  buyerPhone: editSaleBuyerPhone.trim(),
                  salePrice: updatedPrice,
                }
              : p
          )
        : prev.phones,
    }));

    setEditingSaleId(null);
    showToast('Venta actualizada');
  };

  const confirmDeleteSale = () => {
    if (!saleToDelete || !canModifyRecord(saleToDelete)) return;
    setData((prev) => ({
      ...prev,
      phoneSales: prev.phoneSales.filter((s) => s.id !== saleToDelete.id),
      phones: saleToDelete.phoneId
        ? prev.phones.map((p) =>
            p.id === saleToDelete.phoneId
              ? { ...p, status: 'disponible', soldAt: null, buyerName: '' }
              : p
          )
        : prev.phones,
    }));
    if (selectedSaleDetail?.id === saleToDelete.id) setSelectedSaleDetail(null);
    setSaleToDelete(null);
    showToast('Venta eliminada');
  };

  const confirmDeletePhone = () => {
    if (!phoneToDelete || !canModifyRecord(phoneToDelete)) return;
    setData((prev) => ({
      ...prev,
      phones: prev.phones.filter((p) => p.id !== phoneToDelete.id),
    }));
    setPhoneToDelete(null);
    showToast('Producto eliminado del inventario');
  };

  // --- Motor PDF estilo Juan Asoya (Completo: Nombre, Cédula, Número, Precio, Saldo, Políticas y Diagrama) ---
  const generateStyledInvoicePDF = async ({
    docTitle,
    docNumberLabel,
    dateLabel,
    clientName,
    clientCedula,
    clientPhone,
    clientAddress,
    rows,
    totalServiceValue,
    totalPaid,
    balancePending,
    paymentMethodLabel,
    warrantyMonthsLabel,
    includeSalePolicies,
    fileName,
  }) => {
    const sanitizeAscii = (str) =>
      String(str || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^\x20-\x7E]/g, ' ')
        .replace(/\\/g, '\\\\')
        .replace(/\(/g, '\\(')
        .replace(/\)/g, '\\)');

    const wrapTextLines = (text, maxChars = 94) => {
      const words = sanitizeAscii(text).split(/\s+/).filter(Boolean);
      const out = [];
      let cur = '';
      words.forEach((w) => {
        if (!cur) {
          cur = w;
        } else if (cur.length + 1 + w.length <= maxChars) {
          cur += ` ${w}`;
        } else {
          out.push(cur);
          cur = w;
        }
      });
      if (cur) out.push(cur);
      return out;
    };

    const loadLogoJpegBytes = () =>
      new Promise((resolve) => {
        const candidates = [
          (data.shopLogo || '').trim(),
          '/logotipo%20duban.jpg',
          '/logotipo duban.jpg',
          '/logo-duban.png',
          '/logo-duban.jpg',
        ].filter((v, idx, arr) => v && arr.indexOf(v) === idx);

        const tryIdx = (i) => {
          if (i >= candidates.length) {
            resolve(null);
            return;
          }
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            try {
              const canvas = document.createElement('canvas');
              canvas.width = 160;
              canvas.height = 160;
              const ctx = canvas.getContext('2d');
              ctx.fillStyle = '#0D131A';
              ctx.fillRect(0, 0, 160, 160);
              ctx.drawImage(img, 0, 0, 160, 160);
              const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
              const b64 = dataUrl.split(',')[1];
              const binStr = atob(b64);
              const arr = new Uint8Array(binStr.length);
              for (let k = 0; k < binStr.length; k += 1) arr[k] = binStr.charCodeAt(k);
              resolve({ bytes: arr, width: 160, height: 160 });
            } catch {
              tryIdx(i + 1);
            }
          };
          img.onerror = () => tryIdx(i + 1);
          img.src = candidates[i];
        };
        tryIdx(0);
      });

    const logoJpeg = await loadLogoJpegBytes();
    const ops = [];

    // 1. Encabezado oscuro geométrico estilo Juan Asoya (y: 734..842)
    ops.push('0.06 0.09 0.13 rg 0 734 595 108 re f');
    ops.push('0.18 0.25 0.33 RG 0.6 w');
    for (let lx = -40; lx <= 260; lx += 16) {
      ops.push(`${lx} 842 m ${lx + 105} 734 l S`);
    }
    for (let rx = 380; rx <= 640; rx += 18) {
      ops.push(`${rx} 734 m ${rx - 90} 842 l S`);
    }

    if (logoJpeg) {
      ops.push('q 44 0 0 44 38 782 cm /Im1 Do Q');
    }

    const shopTitle = sanitizeAscii((data.shopName || 'DUBAN TALLER').toUpperCase());
    ops.push(`1 1 1 rg BT /F2 11 Tf 38 764 Td (${shopTitle}) Tj ET`);
    ops.push('0.75 0.84 0.92 rg BT /F1 7.6 Tf 38 750 Td (Venta, Reparacion y Mantenimiento de Dispositivos Electronicos) Tj ET');

    ops.push(`1 1 1 rg BT /F2 25 Tf 375 798 Td (${sanitizeAscii(docTitle)}) Tj ET`);
    ops.push(`0.85 0.92 0.98 rg BT /F2 9 Tf 375 780 Td (${sanitizeAscii(docNumberLabel)}) Tj ET`);
    ops.push(`0.75 0.84 0.92 rg BT /F1 8.4 Tf 375 766 Td (Fecha: ${sanitizeAscii(dateLabel)}) Tj ET`);
    if (data.shopPhone || data.shopAddress) {
      const contactLine = `${data.shopAddress ? data.shopAddress : ''}${data.shopPhone ? ` | Tel: ${data.shopPhone}` : ''}`;
      ops.push(`0.75 0.84 0.92 rg BT /F1 7.6 Tf 375 752 Td (${sanitizeAscii(contactLine.slice(0, 50))}) Tj ET`);
    }

    // 2. Cuadro estructurado de Información del Cliente (Nombre, Cédula, Número, Dirección)
    let y = 714;
    ops.push('0.06 0.09 0.13 rg BT /F2 10 Tf 38 714 Td (INFORMACION DEL CLIENTE) Tj ET');
    y -= 8;
    ops.push(`0.97 0.98 0.99 rg 38 ${y - 34} 519 36 re f`);
    ops.push(`0.78 0.83 0.88 RG 0.7 w 38 ${y - 34} 519 36 re S`);
    ops.push(`330 ${y - 34} m 330 ${y + 2} l S`);
    ops.push(`38 ${y - 16} m 557 ${y - 16} l S`);

    ops.push(`0.08 0.11 0.15 rg BT /F2 8.6 Tf 45 ${y - 11} Td (NOMBRE:) Tj /F1 8.6 Tf 96 ${y - 11} Td (${sanitizeAscii((clientName || 'Cliente mostrador').slice(0, 38))}) Tj ET`);
    ops.push(`BT /F2 8.6 Tf 338 ${y - 11} Td (CEDULA / NIT:) Tj /F1 8.6 Tf 410 ${y - 11} Td (${sanitizeAscii(clientCedula || 'No registrada')}) Tj ET`);
    ops.push(`BT /F2 8.6 Tf 45 ${y - 29} Td (NUMERO:) Tj /F1 8.6 Tf 96 ${y - 29} Td (${sanitizeAscii(clientPhone || 'No registrado')}) Tj ET`);
    ops.push(`BT /F2 8.6 Tf 338 ${y - 29} Td (DIRECCION:) Tj /F1 8.6 Tf 396 ${y - 29} Td (${sanitizeAscii((clientAddress || 'En taller').slice(0, 26))}) Tj ET`);
    y -= 48;

    // 3. Tabla estilo Juan Asoya (DESCRIPCION | DETALLE / IMEI | PRECIO | TOTAL)
    ops.push(`0.06 0.09 0.13 rg 38 ${y - 5} 519 19 re f`);
    ops.push(`1 1 1 rg BT /F2 8.2 Tf 45 ${y + 1} Td (DESCRIPCION DEL EQUIPO / SERVICIO) Tj 285 ${y + 1} Td (DETALLE / IMEI) Tj 415 ${y + 1} Td (PRECIO) Tj 485 ${y + 1} Td (TOTAL) Tj ET`);
    y -= 20;

    rows.forEach((r) => {
      const descSafe = sanitizeAscii(r.description || '').slice(0, 44);
      const detSafe = sanitizeAscii(r.detail || '-').slice(0, 22);
      const priceSafe = sanitizeAscii(r.priceText || r.totalText || '');
      const valSafe = sanitizeAscii(r.totalText || '');
      ops.push(`0.08 0.11 0.15 rg BT /F1 8.5 Tf 45 ${y} Td (${descSafe}) Tj 285 ${y} Td (${detSafe}) Tj 415 ${y} Td (${priceSafe}) Tj 485 ${y} Td (${valSafe}) Tj ET`);
      ops.push(`0.82 0.86 0.90 RG 0.5 w 38 ${y - 5} m 557 ${y - 5} l S`);
      y -= 17;
    });

    // 4. Desglose completo de valores (Precio total, Abonado, Saldo pendiente, Total)
    y -= 3;
    const baseTotal = Number(totalServiceValue) || Number(totalPaid) || 0;
    if (paymentMethodLabel) {
      ops.push(`0.15 0.2 0.25 rg BT /F2 8.3 Tf 38 ${y} Td (Forma de pago:) Tj /F1 8.3 Tf 108 ${y} Td (${sanitizeAscii(paymentMethodLabel)}) Tj ET`);
    }
    ops.push(`0.1 0.14 0.18 rg BT /F2 8.6 Tf 365 ${y} Td (Precio / Valor total:) Tj /F1 8.6 Tf 485 ${y} Td (${sanitizeAscii(formatMoney(baseTotal))}) Tj ET`);
    y -= 14;

    ops.push(`0.1 0.14 0.18 rg BT /F2 8.6 Tf 365 ${y} Td (Total abonado / pagado:) Tj /F1 8.6 Tf 485 ${y} Td (${sanitizeAscii(formatMoney(totalPaid))}) Tj ET`);
    y -= 17;

    ops.push(`0.06 0.09 0.13 rg 358 ${y - 5} 199 19 re f`);
    const finalLabel = balancePending > 0 ? 'SALDO PENDIENTE:' : 'TOTAL CANCELADO:';
    const finalVal = balancePending > 0 ? formatMoney(balancePending) : formatMoney(totalPaid);
    ops.push(`1 1 1 rg BT /F2 9 Tf 366 ${y + 1} Td (${finalLabel}) Tj 485 ${y + 1} Td (${sanitizeAscii(finalVal)}) Tj ET`);
    y -= 20;

    // 5. Condiciones de Garantía y Políticas de Venta completas
    ops.push(`0.06 0.09 0.13 rg BT /F2 8.8 Tf 38 ${y} Td (CONDICIONES DE GARANTIA) Tj ET`);
    y -= 11;
    const warrantyIntro = warrantyMonthsLabel
      ? `El equipo cuenta con una garantia de (${warrantyMonthsLabel}) mes(es) a partir de la fecha de entrega. La garantia cubre unicamente fallas de funcionamiento atribuibles al equipo o defectos de fabrica, siempre que el dispositivo haya sido utilizado correctamente.`
      : 'El servicio cuenta con garantia de 20 dias a partir de la fecha de entrega. La garantia cubre unicamente fallas atribuibles al trabajo realizado o defectos de fabrica del repuesto instalado.';
    wrapTextLines(warrantyIntro, 98).forEach((ln) => {
      ops.push(`0.15 0.2 0.25 rg BT /F1 7.3 Tf 38 ${y} Td (${ln}) Tj ET`);
      y -= 9.5;
    });

    y -= 1;
    ops.push(`0.06 0.09 0.13 rg BT /F2 7.5 Tf 38 ${y} Td (La garantia NO aplica en los siguientes casos:) Tj ET`);
    y -= 9.5;
    INVOICE_WARRANTY_NO_CASES.forEach((item) => {
      wrapTextLines(`* ${item}`, 102).forEach((ln) => {
        ops.push(`0.18 0.22 0.27 rg BT /F1 7 Tf 42 ${y} Td (${ln}) Tj ET`);
        y -= 8.8;
      });
    });

    if (includeSalePolicies) {
      y -= 3;
      ops.push(`0.06 0.09 0.13 rg BT /F2 7.8 Tf 38 ${y} Td (POLITICAS DE VENTA) Tj ET`);
      y -= 9.5;
      INVOICE_SALE_POLICIES.forEach((pol) => {
        wrapTextLines(`* ${pol}`, 102).forEach((ln) => {
          ops.push(`0.18 0.22 0.27 rg BT /F1 7 Tf 42 ${y} Td (${ln}) Tj ET`);
          y -= 8.8;
        });
      });
    }

    // 6. Declaración y bloque inferior estilo Juan Asoya (Contacto / Pago / Firma)
    y -= 4;
    wrapTextLines(
      'DECLARACION: Con mi firma certifico que recibi el equipo descrito anteriormente en buen estado, con sus respectivos accesorios (si aplica), y acepto las condiciones de venta y garantia establecidas en este documento.',
      102
    ).forEach((ln) => {
      ops.push(`0.08 0.11 0.15 rg BT /F1 7.1 Tf 38 ${y} Td (${ln}) Tj ET`);
      y -= 8.8;
    });

    const footerY = Math.max(44, y - 24);
    ops.push(`0.06 0.09 0.13 rg BT /F2 8 Tf 38 ${footerY + 12} Td (CONTACTO) Tj 225 ${footerY + 12} Td (INFORMACION DE PAGO) Tj 435 ${footerY + 12} Td (FIRMA CLIENTE / TALLER) Tj ET`);
    const socialTxt = sanitizeAscii(`${data.shopSocial || ''} ${data.shopPhone ? `Tel: ${data.shopPhone}` : ''}`.trim() || 'Duban Taller');
    const bankTxt = sanitizeAscii(data.shopBankInfo || 'Efectivo / Transferencia');
    ops.push(`0.18 0.22 0.27 rg BT /F1 7.4 Tf 38 ${footerY + 1} Td (${socialTxt.slice(0, 34)}) Tj 225 ${footerY + 1} Td (${bankTxt.slice(0, 34)}) Tj ET`);
    ops.push(`0.2 0.25 0.3 RG 0.8 w 430 ${footerY} m 555 ${footerY} l S`);

    // Franja geométrica inferior estilo Juan Asoya
    ops.push('0.06 0.09 0.13 rg 0 0 595 22 re f');
    ops.push('0.2 0.28 0.36 RG 0.6 w');
    for (let bx = 0; bx <= 595; bx += 18) {
      ops.push(`${bx} 0 m ${bx + 22} 22 l S`);
    }

    const streamData = ops.join('\n');
    const encoder = new TextEncoder();
    const chunks = [];
    const offsets = [0];
    let byteCursor = 0;

    const pushStr = (s) => {
      const b = encoder.encode(s);
      chunks.push(b);
      byteCursor += b.length;
    };
    const pushRaw = (u8) => {
      chunks.push(u8);
      byteCursor += u8.length;
    };

    pushStr('%PDF-1.4\n');
    offsets[1] = byteCursor;
    pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    offsets[2] = byteCursor;
    pushStr('2 0 obj\n<< /Type /Pages /Kids [5 0 R] /Count 1 >>\nendobj\n');
    offsets[3] = byteCursor;
    pushStr('3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n');
    offsets[4] = byteCursor;
    pushStr('4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n');
    offsets[5] = byteCursor;
    const xObjRes = logoJpeg ? ' /XObject << /Im1 7 0 R >>' : '';
    pushStr(
      `5 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>${xObjRes} >> /Contents 6 0 R >>\nendobj\n`
    );
    offsets[6] = byteCursor;
    pushStr(`6 0 obj\n<< /Length ${streamData.length} >>\nstream\n${streamData}\nendstream\nendobj\n`);
    if (logoJpeg) {
      offsets[7] = byteCursor;
      pushStr(
        `7 0 obj\n<< /Type /XObject /Subtype /Image /Width ${logoJpeg.width} /Height ${logoJpeg.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${logoJpeg.bytes.length} >>\nstream\n`
      );
      pushRaw(logoJpeg.bytes);
      pushStr('\nendstream\nendobj\n');
    }

    const totalObjs = logoJpeg ? 8 : 7;
    const xrefPos = byteCursor;
    pushStr(`xref\n0 ${totalObjs}\n0000000000 65535 f \n`);
    for (let id = 1; id < totalObjs; id += 1) {
      pushStr(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`);
    }
    pushStr(`trailer\n<< /Size ${totalObjs} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`);

    const bytes = new Uint8Array(byteCursor);
    let pos = 0;
    chunks.forEach((c) => {
      bytes.set(c, pos);
      pos += c.length;
    });

    const blob = new Blob([bytes], { type: 'application/pdf' });
    try {
      const file = new File([blob], fileName, { type: 'application/pdf' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: fileName });
        return;
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // --- Descargar / Compartir PDF tipo Factura para Reparación ---
  const handleDownloadInvoicePDF = async (rep) => {
    if (!rep) return;
    const trayObj = (data.trayOptions || INITIAL_TRAY_OPTIONS).find(
      (t) => t.id === rep.trayStatus
    );
    const total = Number(rep.totalPrice) || 0;
    const paid = Number(rep.deposit) || 0;
    const balance = Math.max(0, total - paid);

    await generateStyledInvoicePDF({
      docTitle: 'FACTURA',
      docNumberLabel: `Orden N° ${String(rep.orderNumber).padStart(6, '0')}`,
      dateLabel: formatDateTimeLabel(rep.createdAt),
      clientName: rep.clientName,
      clientCedula: rep.clientCedula || '',
      clientPhone: rep.clientPhone || '',
      clientAddress: rep.clientAddress || '',
      rows: [
        {
          description: `${rep.deviceModel} - ${rep.workDescription}`,
          detail: trayObj ? trayObj.label : 'Con bandeja',
          priceText: formatMoney(total),
          totalText: formatMoney(total),
        },
        rep.receivedState
          ? {
              description: `Estado recibido: ${rep.receivedState}`,
              detail: rep.notes || '-',
              priceText: '-',
              totalText: '-',
            }
          : null,
      ].filter(Boolean),
      totalServiceValue: total,
      totalPaid: paid,
      balancePending: balance,
      paymentMethodLabel: balance > 0 ? 'Abono parcial / Saldo pendiente' : 'Cancelado en su totalidad',
      warrantyMonthsLabel: '',
      includeSalePolicies: false,
      fileName: `Factura-DubanTaller-Orden-${rep.orderNumber}.pdf`,
    });
  };

  // --- Descargar / Compartir PDF tipo Factura para Venta de Producto ---
  const handleDownloadSaleInvoicePDF = async (sale) => {
    if (!sale) return;
    const priceVal = Number(sale.salePrice) || 0;
    const docNum = sale.orderNumber || String(sale.id || '').slice(-4);

    await generateStyledInvoicePDF({
      docTitle: 'FACTURA',
      docNumberLabel: `Factura N° ${String(docNum).padStart(6, '0')}`,
      dateLabel: formatDateTimeLabel(sale.soldAt),
      clientName: sale.buyerName || 'Cliente mostrador',
      clientCedula: sale.buyerCedula || '',
      clientPhone: sale.buyerPhone || '',
      clientAddress: '',
      rows: [
        {
          description: `${sale.model}${sale.color ? ` / ${sale.color}` : ''}${sale.specs ? ` (${sale.specs})` : ''}`,
          detail: sale.imei ? `IMEI: ${sale.imei}` : sale.category || 'Producto',
          priceText: formatMoney(priceVal),
          totalText: formatMoney(priceVal),
        },
      ],
      totalServiceValue: priceVal,
      totalPaid: priceVal,
      balancePending: 0,
      paymentMethodLabel: sale.paymentMethod || 'Pago en efectivo',
      warrantyMonthsLabel: sale.warrantyMonths || '1',
      includeSalePolicies: true,
      fileName: `Factura-Venta-DubanTaller-${docNum}.pdf`,
    });
  };

  // --- Descargar / Compartir PDF completo de Estadísticas (solo Administrador) ---
  const handleDownloadStatsPDF = async () => {
    if (!isOwner) return;
    const sanitizeAscii = (str) =>
      String(str || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^\x20-\x7E]/g, ' ')
        .replace(/\\/g, '\\\\')
        .replace(/\(/g, '\\(')
        .replace(/\)/g, '\\)');

    const ops = [];
    // Encabezado oscuro estilo Juan Asoya
    ops.push('0.06 0.09 0.13 rg 0 742 595 100 re f');
    ops.push('1 1 1 rg BT /F2 20 Tf 38 796 Td (REPORTE DE ESTADISTICAS) Tj ET');
    ops.push(`0.75 0.88 0.98 rg BT /F2 10 Tf 38 778 Td (${sanitizeAscii((data.shopName || 'DUBAN TALLER').toUpperCase())}) Tj ET`);
    ops.push(`0.8 0.86 0.92 rg BT /F1 9 Tf 38 762 Td (Periodo: ${sanitizeAscii(periodStats.rangeDescription)}) Tj ET`);
    ops.push(`0.7 0.78 0.86 rg BT /F1 8 Tf 38 749 Td (Generado: ${sanitizeAscii(formatDateTimeLabel(new Date().toISOString()))}) Tj ET`);

    let y = 716;
    ops.push('0.06 0.09 0.13 rg BT /F2 11 Tf 38 716 Td (RESUMEN FINANCIERO Y OPERATIVO) Tj ET');
    y -= 18;

    const kpiRows = [
      ['Ingresos totales del periodo:', formatMoney(periodStats.incomeInPeriod)],
      ['Ingresos por reparaciones:', formatMoney(periodStats.repairOnlyIncomeInPeriod)],
      ['Ingresos por ventas de productos:', formatMoney(periodStats.phoneSalesIncomeInPeriod)],
      ['Saldo pendiente por cobrar:', formatMoney(periodStats.pendingInPeriod)],
      ['Arreglos recibidos en periodo:', `${periodStats.repairsCountInPeriod} (${periodStats.deliveredInPeriod} listos/entregados)`],
      ['Total recaudado historico activo:', formatMoney(summaryMetrics.totalCollectedAll)],
      ['Equipos actualmente en taller:', `${summaryMetrics.activeRepairsCount} equipos`],
    ];

    kpiRows.forEach(([lbl, val]) => {
      ops.push(`0.12 0.16 0.22 rg BT /F2 9.5 Tf 42 ${y} Td (${sanitizeAscii(lbl)}) Tj /F1 9.5 Tf 260 ${y} Td (${sanitizeAscii(val)}) Tj ET`);
      ops.push(`0.85 0.89 0.93 RG 0.5 w 38 ${y - 5} m 557 ${y - 5} l S`);
      y -= 18;
    });

    // Diagrama de barras en el PDF (últimos 7 días)
    y -= 12;
    ops.push('0.06 0.09 0.13 rg BT /F2 11 Tf 38 ' + y + ' Td (DIAGRAMA DE INGRESOS - ULTIMOS 7 DIAS) Tj ET');
    y -= 115;
    const chartBaseY = y;
    const chartMaxH = 92;
    ops.push(`0.96 0.98 1 rg 38 ${chartBaseY - 18} 519 ${chartMaxH + 34} re f`);
    ops.push(`0.8 0.86 0.92 RG 0.6 w 38 ${chartBaseY - 18} 519 ${chartMaxH + 34} re S`);

    periodStats.chartBars.forEach((bar, idx) => {
      const bx = 58 + idx * 70;
      const barH = Math.max(4, Math.round((bar.total / periodStats.maxBarValue) * chartMaxH));
      ops.push(`0.01 0.52 0.78 rg ${bx} ${chartBaseY} 38 ${barH} re f`);
      ops.push(`0.1 0.15 0.22 rg BT /F1 7.2 Tf ${bx} ${chartBaseY - 11} Td (${sanitizeAscii(bar.label)}) Tj ET`);
      if (bar.total > 0) {
        const shortVal = `$${Math.round(bar.total / 1000)}k`;
        ops.push(`0.01 0.41 0.63 rg BT /F2 7 Tf ${bx + 2} ${chartBaseY + barH + 3} Td (${shortVal}) Tj ET`);
      }
    });

    y = chartBaseY - 38;
    ops.push(`0.06 0.09 0.13 rg BT /F2 11 Tf 38 ${y} Td (ARREGLOS MAS FRECUENTES) Tj ET`);
    y -= 16;
    if (periodStats.topWorks.length === 0) {
      ops.push(`0.3 0.35 0.4 rg BT /F1 9 Tf 42 ${y} Td (Sin arreglos registrados en este periodo.) Tj ET`);
    } else {
      periodStats.topWorks.slice(0, 14).forEach(([wName, cnt]) => {
        if (y < 45) return;
        ops.push(`0.12 0.16 0.22 rg BT /F1 9 Tf 42 ${y} Td (- ${sanitizeAscii(wName).slice(0, 58)}) Tj /F2 9 Tf 460 ${y} Td (${cnt} eq.) Tj ET`);
        y -= 15;
      });
    }

    const streamData = ops.join('\n');
    const encoder = new TextEncoder();
    const chunks = [];
    const offsets = [0];
    let byteCursor = 0;
    const pushStr = (s) => {
      const b = encoder.encode(s);
      chunks.push(b);
      byteCursor += b.length;
    };

    pushStr('%PDF-1.4\n');
    offsets[1] = byteCursor;
    pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    offsets[2] = byteCursor;
    pushStr('2 0 obj\n<< /Type /Pages /Kids [5 0 R] /Count 1 >>\nendobj\n');
    offsets[3] = byteCursor;
    pushStr('3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n');
    offsets[4] = byteCursor;
    pushStr('4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n');
    offsets[5] = byteCursor;
    pushStr('5 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents 6 0 R >>\nendobj\n');
    offsets[6] = byteCursor;
    pushStr(`6 0 obj\n<< /Length ${streamData.length} >>\nstream\n${streamData}\nendstream\nendobj\n`);
    const xrefPos = byteCursor;
    pushStr(`xref\n0 7\n0000000000 65535 f \n`);
    for (let id = 1; id < 7; id += 1) {
      pushStr(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`);
    }
    pushStr(`trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`);

    const bytes = new Uint8Array(byteCursor);
    let pos = 0;
    chunks.forEach((c) => {
      bytes.set(c, pos);
      pos += c.length;
    });

    const fileName = `Estadisticas-DubanTaller-${getStampFilePart(new Date())}.pdf`;
    const blob = new Blob([bytes], { type: 'application/pdf' });
    try {
      const file = new File([blob], fileName, { type: 'application/pdf' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: fileName });
        return;
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // --- Exportar / Importar Respaldo JSON ---
  const handleExportBackup = () => {
    const nowIso = new Date().toISOString();
    const stamp = getStampFilePart(new Date());
    const payload = { ...data, lastBackupAt: nowIso };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `duban-taller-respaldo-${stamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setData((prev) => ({ ...prev, lastBackupAt: nowIso }));
    showToast('Respaldo JSON guardado');
  };

  const handleImportBackup = (e) => {
    if (!isOwner) return;
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || '{}'));
        setData((prev) => preserveLocalTheme(normalizeStoredData({ ...prev, ...parsed })));
        showToast('Datos restaurados y sincronizados');
      } catch {
        showToast('Archivo de respaldo no válido');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // --- Filtrado y ordenamiento avanzado en Todos los movimientos ---
  const filteredMovements = useMemo(() => {
    const q = movSearch.trim().toLowerCase();
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const sevenDaysAgo = startOfToday - 6 * 24 * 60 * 60 * 1000;
    const thirtyDaysAgo = startOfToday - 29 * 24 * 60 * 60 * 1000;

    const list = unifiedMovements.filter((item) => {
      if (movCategoryFilter !== 'todos' && item.kind !== movCategoryFilter) return false;
      if (movStatusFilter !== 'todos' && item.status !== movStatusFilter) return false;
      if (movBalanceFilter === 'con_saldo' && item.pending <= 0) return false;
      if (movBalanceFilter === 'pagado' && item.pending > 0) return false;

      if (movDateFilter !== 'todos') {
        const t = new Date(item.date || 0).getTime();
        if (Number.isNaN(t)) return false;
        if (movDateFilter === 'hoy' && getLocalDayKey(new Date(item.date)) !== currentDayKey) return false;
        if (movDateFilter === '7d' && t < sevenDaysAgo) return false;
        if (movDateFilter === '30d' && t < thirtyDaysAgo) return false;
      }

      if (!q) return true;
      const extraText = item.rawRepair
        ? `${item.rawRepair.clientPhone || ''} ${item.rawRepair.clientAddress || ''} ${item.rawRepair.notes || ''}`
        : item.rawOrder
        ? `${item.rawOrder.clientRef || ''} ${item.rawOrder.notes || ''}`
        : '';
      return `${item.title} ${item.subtitle} ${extraText}`.toLowerCase().includes(q);
    });

    if (movSortOrder === 'recientes') {
      return [...list].sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());
    }
    if (movSortOrder === 'mayor_saldo') {
      return [...list].sort((a, b) => b.pending - a.pending);
    }
    return list;
  }, [
    unifiedMovements,
    movSearch,
    movCategoryFilter,
    movStatusFilter,
    movBalanceFilter,
    movDateFilter,
    movSortOrder,
    currentDayKey,
  ]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'todos') return data.orders;
    return data.orders.filter((o) => o.status === orderFilter);
  }, [data.orders, orderFilter]);

  const filteredChinaOrders = useMemo(() => {
    if (chinaFilter === 'todos') return data.chinaOrders;
    return data.chinaOrders.filter((c) => c.status === chinaFilter);
  }, [data.chinaOrders, chinaFilter]);

  const filteredPhones = useMemo(() => {
    if (phoneFilter === 'todos') return data.phones;
    return data.phones.filter((p) => p.status === phoneFilter);
  }, [data.phones, phoneFilter]);

  const activeMovFiltersCount = useMemo(() => {
    let count = 0;
    if (movCategoryFilter !== 'todos') count += 1;
    if (movStatusFilter !== 'todos') count += 1;
    if (movBalanceFilter !== 'todos') count += 1;
    if (movDateFilter !== 'todos') count += 1;
    if (movSearch.trim()) count += 1;
    return count;
  }, [movCategoryFilter, movStatusFilter, movBalanceFilter, movDateFilter, movSearch]);

  // --- Pantalla de carga inicial de sesión ---
  if (authLoading) {
    return (
      <div
        style={{
          minHeight: '100dvh',
          backgroundColor: theme.bg,
          color: theme.textPrimary,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px',
          fontFamily: fontStack,
        }}
      >
        <BrandLogoMark logoSrc={data.shopLogo} size={52} borderRadius="15px" theme={theme} />
        <div style={{ fontSize: '13px', color: theme.textSecondary }}>Verificando acceso del taller...</div>
      </div>
    );
  }

  // --- Pantalla de Inicio de Sesión: Usuario + PIN numérico de 6 dígitos ---
  if (!sessionUser) {
    return (
      <div
        style={{
          minHeight: '100dvh',
          backgroundColor: theme.bg,
          color: theme.textPrimary,
          fontFamily: fontStack,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
          boxSizing: 'border-box',
        }}
      >
        <form
          onSubmit={handleLoginSubmit}
          style={{
            width: '100%',
            maxWidth: '390px',
            background: theme.card,
            border: `1.5px solid ${theme.borderStrong}`,
            borderRadius: '24px',
            padding: '22px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            boxShadow: theme.heroShadow,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
            <BrandLogoMark logoSrc={data.shopLogo} size={46} borderRadius="13px" theme={theme} />
            <div>
              <div style={{ fontSize: '18px', fontWeight: 800 }}>Duban Taller</div>
              <div style={{ fontSize: '11.5px', color: theme.accentGreenText, fontWeight: 700 }}>
                Acceso con usuario y PIN • {APP_VERSION}
              </div>
            </div>
          </div>

          <div style={{ fontSize: '12px', color: theme.textSecondary, lineHeight: 1.45 }}>
            Elige tu acceso e ingresa tu usuario y clave numérica de 6 dígitos.
          </div>

          {/* Solo Dueño y Trabajador */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <button
              type="button"
              onClick={() => handleSelectRoleMode('dueno')}
              style={{
                padding: '11px 8px',
                borderRadius: '12px',
                border:
                  selectedRoleMode === 'dueno'
                    ? `1.5px solid ${theme.accentGreenBright}`
                    : `1px solid ${theme.border}`,
                backgroundColor: selectedRoleMode === 'dueno' ? theme.accentGreenSoft : theme.cardSubtle,
                color: selectedRoleMode === 'dueno' ? theme.accentGreenText : theme.textSecondary,
                fontSize: '13px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Administrador
            </button>

            <button
              type="button"
              onClick={() => handleSelectRoleMode('trabajador')}
              style={{
                padding: '11px 8px',
                borderRadius: '12px',
                border:
                  selectedRoleMode === 'trabajador'
                    ? `1.5px solid ${theme.accentGreenBright}`
                    : `1px solid ${theme.border}`,
                backgroundColor:
                  selectedRoleMode === 'trabajador' ? theme.accentGreenSoft : theme.cardSubtle,
                color: selectedRoleMode === 'trabajador' ? theme.accentGreenText : theme.textSecondary,
                fontSize: '13px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Trabajador
            </button>
          </div>

          {loginError && (
            <div
              style={{
                backgroundColor: theme.dangerBg,
                border: `1px solid ${theme.danger}`,
                color: theme.danger,
                borderRadius: '11px',
                padding: '9px 11px',
                fontSize: '11.5px',
                fontWeight: 700,
                lineHeight: 1.4,
              }}
            >
              {loginError}
            </div>
          )}

          <div>
            <label style={{ fontSize: '11px', color: theme.textSecondary, display: 'block', marginBottom: '4px' }}>
              Usuario
            </label>
            <input
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              placeholder={selectedRoleMode === 'dueno' ? 'Ej: dueno (Admin)' : 'Ej: trabajador'}
              value={loginUsername}
              onChange={(e) => {
                setLoginUsername(sanitizeUsernameInput(e.target.value));
                if (loginError) setLoginError('');
              }}
              style={baseInputStyle}
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <label style={{ fontSize: '11px', color: theme.textSecondary }}>
                Contraseña (PIN de 6 números)
              </label>
              <span style={{ fontSize: '10.5px', color: theme.accentGreenText, fontWeight: 700 }}>
                {loginPin.length}/6
              </span>
            </div>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <input
                type={showLoginPass ? 'text' : 'password'}
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                autoComplete="current-password"
                placeholder="••••••"
                value={loginPin}
                onChange={(e) => {
                  setLoginPin(sanitizeSixDigitPin(e.target.value));
                  if (loginError) setLoginError('');
                }}
                style={{
                  ...baseInputStyle,
                  paddingRight: '62px',
                  fontSize: '17px',
                  letterSpacing: '5px',
                  fontWeight: 800,
                }}
              />
              <button
                type="button"
                onClick={() => setShowLoginPass((v) => !v)}
                style={{
                  position: 'absolute',
                  right: '8px',
                  background: 'none',
                  border: 'none',
                  color: theme.accentGreenText,
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  padding: '4px 6px',
                }}
              >
                {showLoginPass ? 'Ocultar' : 'Ver'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loginSubmitting}
            style={{
              width: '100%',
              padding: '13px',
              borderRadius: '13px',
              border: 'none',
              background: theme.iconCircleBg,
              color: '#FFFFFF',
              fontSize: '14px',
              fontWeight: 700,
              cursor: loginSubmitting ? 'wait' : 'pointer',
              marginTop: '4px',
            }}
          >
            {loginSubmitting ? 'Verificando...' : 'Iniciar sesión'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div
      onTouchStart={handleScreenTouchStart}
      onTouchEnd={handleScreenTouchEnd}
      style={{
        minHeight: '100dvh',
        backgroundColor: theme.bg,
        color: theme.textPrimary,
        fontFamily: fontStack,
        paddingBottom: '104px',
        transition: `background-color 0.32s ${iosEase}, color 0.32s ${iosEase}`,
      }}
    >
      <style>{`
        @font-face {
          font-family: 'UberMoveCustom';
          src: url('/fonts/UberMoveMedium.woff') format('woff'),
               url('/fonts/UberMoveMedium.ttf') format('truetype'),
               url('/fonts/UberMoveMedium.otf') format('opentype');
          font-weight: 400 600;
          font-style: normal;
          font-display: swap;
        }
        @font-face {
          font-family: 'UberMoveCustom';
          src: url('/fonts/UberMoveBold.woff') format('woff'),
               url('/fonts/UberMoveBold.ttf') format('truetype'),
               url('/fonts/UberMoveBold.otf') format('opentype');
          font-weight: 700 800;
          font-style: normal;
          font-display: swap;
        }
        html, body, * {
          font-family: ${fontStack};
          touch-action: manipulation;
          -webkit-tap-highlight-color: transparent;
        }
        input, select, textarea {
          font-size: 16px !important;
          touch-action: manipulation;
        }
        button {
          touch-action: manipulation;
          transition: transform 0.22s ${iosEase}, background-color 0.25s ${iosEase}, border-color 0.25s ${iosEase}, color 0.25s ${iosEase}, opacity 0.22s ${iosEase}, box-shadow 0.25s ${iosEase};
        }
        button:active, .ios-tap:active {
          transform: scale(0.965);
        }
        @keyframes iosTabEnter {
          from { opacity: 0; transform: translateY(8px) scale(0.992); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes iosChipStage {
          from { opacity: 0; transform: translateY(6px) scale(0.985); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes iosDrawerSlide {
          from { transform: translateX(-100%); }
          to { transform: translateX(0); }
        }
        @keyframes iosSheetSlide {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        @keyframes iosFadeBackdrop {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .ios-screen-enter { animation: iosTabEnter 0.34s ${iosEase}; }
        .ios-chip-stage { animation: iosChipStage 0.28s ${iosEase}; }
        .ios-drawer-enter { animation: iosDrawerSlide 0.34s ${iosEase}; }
        .ios-sheet-enter { animation: iosSheetSlide 0.36s ${iosEase}; }
        .ios-backdrop-enter { animation: iosFadeBackdrop 0.26s ${iosEase}; }
        @media print {
          body * { visibility: hidden !important; }
          #dubante-invoice-sheet, #dubante-invoice-sheet * { visibility: visible !important; }
          #dubante-invoice-sheet {
            position: absolute !important;
            inset: 0 !important;
            background: #FFFFFF !important;
            color: #0F172A !important;
            padding: 18px !important;
          }
          .no-print-btn { display: none !important; }
        }
      `}</style>

      {/* Toast flotante */}
      {toastMsg && (
        <div
          className="ios-screen-enter"
          style={{
            position: 'fixed',
            top: 'calc(18px + env(safe-area-inset-top))',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 95,
            background: theme.iconCircleBg,
            color: '#FFFFFF',
            padding: '10px 16px',
            borderRadius: '999px',
            fontSize: '12px',
            fontWeight: 700,
            boxShadow: '0 10px 25px rgba(0,0,0,0.45)',
            whiteSpace: 'nowrap',
            maxWidth: '90vw',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {toastMsg}
        </div>
      )}

      {/* Menú lateral deslizable */}
      {drawerOpen && (
        <div
          className="ios-backdrop-enter"
          onClick={() => setDrawerOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 70,
            backgroundColor: 'rgba(0, 0, 0, 0.72)',
            display: 'flex',
          }}
        >
          <aside
            className="ios-drawer-enter"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '272px',
              maxWidth: '84vw',
              height: '100%',
              backgroundColor: theme.cardSolid,
              borderRight: `1px solid ${theme.borderStrong}`,
              paddingTop: 'calc(34px + env(safe-area-inset-top))',
              paddingRight: '18px',
              paddingBottom: '24px',
              paddingLeft: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              boxSizing: 'border-box',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                <BrandLogoMark logoSrc={data.shopLogo} size={36} borderRadius="10px" theme={theme} />
                <div>
                  <div style={{ fontSize: '15px', fontWeight: 800 }}>Duban Taller</div>
                  <div style={{ fontSize: '10.5px', color: theme.accentGreenText, fontWeight: 700 }}>
                    {actorLabel}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: theme.textSecondary,
                  fontSize: '18px',
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>

            <div
              style={{
                fontSize: '10.5px',
                color: theme.textMuted,
                backgroundColor: theme.cardSubtle,
                border: `1px solid ${theme.border}`,
                borderRadius: '10px',
                padding: '7px 10px',
                marginBottom: '4px',
              }}
            >
              @{sessionUser?.username} •{' '}
              <span style={{ color: syncStatus === 'synced' ? theme.success : theme.warning, fontWeight: 700 }}>
                {syncStatus === 'synced'
                  ? 'Nube sincronizada'
                  : syncStatus === 'syncing'
                  ? 'Sincronizando...'
                  : 'Modo local'}
              </span>
            </div>

            {[
              { id: 'reparaciones', label: 'Taller (Principal)', ownerOnly: false },
              { id: 'movimientos', label: 'Todos los movimientos', ownerOnly: false },
              { id: 'pedidos', label: 'Realizar pedido (Ahora / China)', ownerOnly: false },
              { id: 'deseos', label: `Lista de deseos (${data.wishes.length})`, ownerOnly: true },
              { id: 'celulares', label: 'Productos en venta', ownerOnly: false },
              { id: 'estadisticas', label: 'Estadísticas', ownerOnly: true },
              {
                id: 'config',
                label: isOwner ? 'Configuración y predeterminados' : 'Apariencia y sesión',
                ownerOnly: false,
              },
            ]
              .filter((item) => !item.ownerOnly || isOwner)
              .map((item) => {
                const isCurrent = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setDrawerOpen(false);
                    }}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '11px 13px',
                      borderRadius: '12px',
                      border: isCurrent ? `1px solid ${theme.accentGreenBright}` : `1px solid ${theme.border}`,
                      backgroundColor: isCurrent ? theme.accentGreenSoft : theme.cardSubtle,
                      color: isCurrent ? theme.accentGreenText : theme.textPrimary,
                      fontSize: '13px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {item.label}
                  </button>
                );
              })}

            <button
              type="button"
              onClick={handleLogout}
              style={{
                width: '100%',
                marginTop: '8px',
                padding: '11px 13px',
                borderRadius: '12px',
                border: `1px solid ${theme.danger}`,
                backgroundColor: theme.dangerBg,
                color: theme.danger,
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Cerrar sesión
            </button>
          </aside>
        </div>
      )}

      {/* Header superior con ícono de 3 rayitas */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 20,
          backgroundColor: theme.headerBg,
          borderBottom: `1px solid ${theme.border}`,
          paddingTop: 'calc(28px + env(safe-area-inset-top))',
          paddingRight: '18px',
          paddingBottom: '14px',
          paddingLeft: '18px',
        }}
      >
        <div
          style={{
            maxWidth: '480px',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              title="Abrir menú"
              style={{
                padding: 0,
                border: `1px solid ${theme.borderStrong}`,
                borderRadius: '11px',
                backgroundColor: theme.cardSubtle,
                color: theme.textPrimary,
                width: '38px',
                height: '38px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="20" y2="17" />
              </svg>
            </button>

            <BrandLogoMark logoSrc={data.shopLogo} size={36} borderRadius="10px" theme={theme} />
            <div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                <span style={{ fontSize: '16.5px', fontWeight: 800, letterSpacing: '-0.3px' }}>
                  {data.shopName || 'Dubante de celulares'}
                </span>
                <span style={{ fontSize: '10px', fontWeight: 600, color: theme.textMuted }}>
                  {APP_VERSION}
                </span>
              </div>
              <div style={{ fontSize: '11.5px', color: theme.textSecondary, display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span>{actorLabel}</span>
                <span
                  style={{
                    width: '7px',
                    height: '7px',
                    borderRadius: '50%',
                    backgroundColor:
                      syncStatus === 'synced'
                        ? '#38BDF8'
                        : syncStatus === 'syncing'
                        ? '#FBBF24'
                        : '#94A3B8',
                    display: 'inline-block',
                  }}
                />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setHideAmounts((h) => !h)}
            title={hideAmounts ? 'Mostrar valores' : 'Ocultar valores'}
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              backgroundColor: theme.cardSubtle,
              border: `1px solid ${theme.border}`,
              color: theme.textPrimary,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            {hideAmounts ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* Contenedor principal */}
      <main
        key={activeTab}
        className="ios-screen-enter"
        style={{ maxWidth: '480px', margin: '0 auto', padding: '16px' }}
      >
        {/* ================= PESTAÑA 1: TALLER (PRINCIPAL) ================= */}
        {activeTab === 'reparaciones' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Cuadro Principal Hero: Administrador ve Ingresos hoy + 2 indicadores; Trabajador ve solo sus 2 indicadores */}
            <section
              style={{
                background: theme.heroCard,
                border: `1.5px solid ${theme.heroBorder}`,
                borderRadius: '20px',
                padding: isOwner ? '18px' : '15px',
                boxShadow: theme.heroShadow,
                transition: `all 0.3s ${iosEase}`,
              }}
            >
              {isOwner ? (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        letterSpacing: '0.8px',
                        color: theme.heroLabel,
                        textTransform: 'uppercase',
                      }}
                    >
                      Ingresos / Abonos de hoy
                    </span>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        color: '#E0F2FE',
                        backgroundColor: 'rgba(56, 189, 248, 0.24)',
                        border: '1px solid rgba(125, 211, 252, 0.45)',
                        padding: '4px 10px',
                        borderRadius: '999px',
                      }}
                    >
                      {summaryMetrics.activeRepairsCount} en taller
                    </span>
                  </div>

                  <div style={{ marginBottom: '14px' }}>
                    {hideAmounts ? (
                      <span style={{ fontSize: '30px', fontWeight: 800, color: '#FFFFFF' }}>••••••</span>
                    ) : (
                      <span
                        key={`hero-amt-${isDark ? 'dark' : 'light'}`}
                        style={{
                          fontSize: '30px',
                          fontWeight: 800,
                          letterSpacing: '-0.8px',
                          color: '#FFFFFF',
                          transition: `color 0.25s ${iosEase}`,
                        }}
                      >
                        {formatMoney(summaryMetrics.todayCollected)}
                      </span>
                    )}
                  </div>
                </>
              ) : (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      letterSpacing: '0.7px',
                      color: theme.heroLabel,
                      textTransform: 'uppercase',
                    }}
                  >
                    Resumen operativo
                  </span>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      color: '#E0F2FE',
                      backgroundColor: 'rgba(56, 189, 248, 0.24)',
                      border: '1px solid rgba(125, 211, 252, 0.45)',
                      padding: '3px 9px',
                      borderRadius: '999px',
                    }}
                  >
                    {summaryMetrics.activeRepairsCount} en taller
                  </span>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {(isOwner
                  ? data.heroSlots || ['pendingBalance', 'deliveredCount']
                  : workerVisibleSlots
                ).map((slotKey, index) => {
                  const slotInfo = getHeroSlotDisplay(slotKey);
                  return (
                    <div
                      key={`${slotKey}-${index}`}
                      style={{
                        backgroundColor: theme.heroSubCard,
                        border: `1px solid ${theme.heroSubBorder}`,
                        borderRadius: '14px',
                        padding: '11px 12px',
                      }}
                    >
                      <div style={{ fontSize: '11px', color: theme.heroMuted, marginBottom: '3px' }}>
                        {slotInfo.label}
                      </div>
                      <div style={{ fontSize: '15px', fontWeight: 700, color: slotInfo.color }}>
                        {slotInfo.value}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Botones directos: Realizar pedido a la izquierda, Arreglo a la derecha */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.35fr', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setActiveTab('pedidos')}
                style={{
                  width: '100%',
                  padding: '14px 10px',
                  borderRadius: '16px',
                  border: `1.5px solid ${theme.accentGreenBright}`,
                  background: theme.accentGreenSoft,
                  color: theme.accentGreenText,
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Realizar pedido ({summaryMetrics.pendingOrdersCount})
              </button>

              <button
                type="button"
                onClick={openNewRepairModal}
                style={{
                  width: '100%',
                  padding: '14px 12px',
                  borderRadius: '16px',
                  border: 'none',
                  background: theme.iconCircleBg,
                  color: '#FFFFFF',
                  fontSize: '14px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 8px 22px rgba(2, 132, 199, 0.38)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                }}
              >
                <span style={{ fontSize: '18px', lineHeight: 1 }}>+</span> Arreglo
              </button>
            </div>

            {/* Encabezado de Movimientos recientes (4 en Inicio) + Buscador con lupa */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '2px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '15px', fontWeight: 800 }}>Movimientos y trabajos</span>
                  <button
                    type="button"
                    onClick={() => {
                      setHomeSearchOpen((prev) => {
                        if (prev) setHomeSearchQuery('');
                        return !prev;
                      });
                    }}
                    title="Buscar en movimientos"
                    style={{
                      width: '30px',
                      height: '30px',
                      borderRadius: '9px',
                      border: `1px solid ${homeSearchOpen || homeSearchQuery ? theme.accentGreenBright : theme.borderStrong}`,
                      background: homeSearchOpen || homeSearchQuery ? theme.accentGreenSoft : theme.cardSubtle,
                      color: homeSearchOpen || homeSearchQuery ? theme.accentGreenText : theme.textPrimary,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="11" cy="11" r="8" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                  </button>
                </div>

                <span style={{ fontSize: '11px', color: theme.textMuted }}>
                  {homeFilteredMovements.length > 4
                    ? `Mostrando 4 de ${homeFilteredMovements.length}`
                    : `${homeFilteredMovements.length} en total`}
                </span>
              </div>

              {/* Barra de filtro rápido con lupa */}
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <span
                  style={{
                    position: 'absolute',
                    left: '11px',
                    color: theme.accentGreenText,
                    display: 'inline-flex',
                    pointerEvents: 'none',
                  }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                </span>
                <input
                  type="text"
                  placeholder="Buscar cliente, cédula, teléfono, producto o # orden..."
                  value={homeSearchQuery}
                  onChange={(e) => setHomeSearchQuery(e.target.value)}
                  style={{
                    ...baseInputStyle,
                    paddingLeft: '34px',
                    paddingRight: homeSearchQuery ? '34px' : '12px',
                    paddingTop: '9px',
                    paddingBottom: '9px',
                    borderRadius: '12px',
                  }}
                />
                {homeSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setHomeSearchQuery('')}
                    style={{
                      position: 'absolute',
                      right: '8px',
                      background: 'none',
                      border: 'none',
                      color: theme.textMuted,
                      fontSize: '14px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {homeFilteredMovements.length === 0 ? (
              <div
                style={{
                  background: theme.card,
                  border: `1px solid ${theme.border}`,
                  borderRadius: '18px',
                  padding: '22px 16px',
                  textAlign: 'center',
                  color: theme.textMuted,
                  fontSize: '13px',
                }}
              >
                {homeSearchQuery.trim()
                  ? `No se encontraron movimientos para "${homeSearchQuery}".`
                  : 'Aún no hay movimientos ni reparaciones. Toca "+ Arreglo" o el botón "+" grande de abajo para empezar.'}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {homeFilteredMovements.slice(0, 4).map((mov, idx, arr) => {
                  const curDay = getLocalDayKey(new Date(mov.date || Date.now()));
                  const prevDay =
                    idx > 0 ? getLocalDayKey(new Date(arr[idx - 1].date || Date.now())) : null;
                  const showDateDivider = idx === 0 || curDay !== prevDay;

                  if (mov.kind === 'reparacion' && mov.rawRepair) {
                    const rep = mov.rawRepair;
                    const statusMeta =
                      REPAIR_STATUSES.find((s) => s.id === rep.status) || REPAIR_STATUSES[0];
                    const trayMeta = (data.trayOptions || INITIAL_TRAY_OPTIONS).find(
                      (t) => t.id === rep.trayStatus
                    );
                    const total = Number(rep.totalPrice) || 0;
                    const paid = Number(rep.deposit) || 0;
                    const pending = Math.max(0, total - paid);
                    const seq = rep.patternSequence || rep.patternPoints;
                    const hasPattern =
                      (rep.lockType === 'patron' || rep.passwordType === 'pattern') &&
                      Array.isArray(seq) &&
                      seq.length > 0;
                    const warrantyDaysLeft = getRemainingWarrantyDays(rep);

                    return (
                      <React.Fragment key={mov.uid}>
                        {showDateDivider && (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              marginTop: idx === 0 ? '2px' : '6px',
                            }}
                          >
                            <span
                              style={{
                                fontSize: '11px',
                                fontWeight: 800,
                                color: theme.accentGreenText,
                                background: theme.accentGreenSoft,
                                border: `1px solid ${theme.borderStrong}`,
                                padding: '3px 10px',
                                borderRadius: '999px',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {formatDateDividerLabel(mov.date)}
                            </span>
                            <div style={{ flex: 1, height: '1px', backgroundColor: theme.border }} />
                          </div>
                        )}
                      <div
                        onClick={() => {
                          setSelectedRepairDetail(rep);
                          setExtraDepositInput('');
                        }}
                        style={{
                          background: theme.card,
                          border: `1px solid ${theme.border}`,
                          borderRadius: '18px',
                          padding: '14px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '9px',
                          cursor: 'pointer',
                          opacity: rep.status === 'entregado' ? 0.86 : 1,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                              <span style={{ fontSize: '11px', fontWeight: 800, color: theme.accentGreenText }}>
                                #{rep.orderNumber}
                              </span>
                              <span style={{ fontSize: '15px', fontWeight: 800, color: theme.textPrimary }}>
                                {rep.clientName}
                              </span>
                            </div>
                            <div style={{ fontSize: '13px', fontWeight: 700, color: theme.textSecondary, marginTop: '2px' }}>
                              {rep.deviceModel} — <span style={{ color: theme.textPrimary }}>{rep.workDescription}</span>
                            </div>
                          </div>

                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: 700,
                              padding: '3px 9px',
                              borderRadius: '999px',
                              backgroundColor: statusMeta.bg,
                              color: statusMeta.color,
                              whiteSpace: 'nowrap',
                              flexShrink: 0,
                            }}
                          >
                            {statusMeta.label}
                          </span>
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: 700,
                              padding: '3px 8px',
                              borderRadius: '8px',
                              backgroundColor:
                                rep.trayStatus === 'sin_carro' ? theme.warningBg : theme.cardSubtle,
                              color:
                                rep.trayStatus === 'sin_carro' ? theme.warning : theme.textSecondary,
                              border: `1px solid ${theme.border}`,
                            }}
                          >
                            {trayMeta ? trayMeta.label : 'Con bandeja SIM'}
                          </span>

                          {hasPattern ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPatternViewerRepair({ ...rep, patternSequence: seq });
                              }}
                              style={{
                                fontSize: '11px',
                                fontWeight: 700,
                                padding: '3px 9px',
                                borderRadius: '8px',
                                border: `1px solid ${theme.accentGreenBright}`,
                                background: theme.accentGreenSoft,
                                color: theme.accentGreenText,
                                cursor: 'pointer',
                              }}
                            >
                              Ver patrón ({seq.join('-')})
                            </button>
                          ) : rep.password ? (
                            <span
                              style={{
                                fontSize: '11px',
                                fontWeight: 700,
                                padding: '3px 8px',
                                borderRadius: '8px',
                                background: theme.accentGreenSoft,
                                color: theme.accentGreenText,
                              }}
                            >
                              Clave: {rep.password}
                            </span>
                          ) : null}

                          {warrantyDaysLeft !== null && (
                            <span
                              style={{
                                fontSize: '10.5px',
                                fontWeight: 700,
                                padding: '3px 8px',
                                borderRadius: '8px',
                                backgroundColor: theme.cardSubtle,
                                color: theme.textMuted,
                              }}
                            >
                              Garantía: {warrantyDaysLeft}d
                            </span>
                          )}
                        </div>

                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(3, 1fr)',
                            gap: '6px',
                            backgroundColor: theme.cardSubtle,
                            borderRadius: '11px',
                            padding: '8px 10px',
                            fontSize: '11px',
                          }}
                        >
                          <div>
                            <div style={{ color: theme.textMuted }}>Total</div>
                            <div style={{ fontWeight: 700, color: theme.textPrimary }}>{renderMoney(total)}</div>
                          </div>
                          <div>
                            <div style={{ color: theme.textMuted }}>Abono</div>
                            <div style={{ fontWeight: 700, color: theme.success }}>{renderMoney(paid)}</div>
                          </div>
                          <div>
                            <div style={{ color: theme.textMuted }}>Saldo</div>
                            <div style={{ fontWeight: 800, color: pending > 0 ? theme.danger : theme.success }}>
                              {renderMoney(pending)}
                            </div>
                          </div>
                        </div>

                        {(() => {
                          const canEditThis = canModifyRecord(rep);
                          const waText = formatCustomWhatsAppMessage(
                            data.waRepairTemplate || DEFAULT_DATA.waRepairTemplate,
                            {
                              cliente: rep.clientName,
                              taller: data.shopName || 'Duban Taller',
                              equipo: rep.deviceModel,
                              trabajo: rep.workDescription,
                              orden: rep.orderNumber,
                              total: formatMoney(total),
                              abono: formatMoney(paid),
                              saldo: formatMoney(pending),
                              saldo_texto: pending > 0 ? ` Saldo pendiente: ${formatMoney(pending)}.` : '',
                              resumen_auto: `Equipo: ${rep.deviceModel} - ${rep.workDescription} (Orden #${rep.orderNumber})${pending > 0 ? ` • Saldo: ${formatMoney(pending)}` : ''}`,
                            }
                          );
                          const waUrl =
                            rep.status === 'listo'
                              ? buildWhatsAppLink(rep.clientPhone, waText)
                              : null;
                          return (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              style={{ display: 'flex', flexDirection: 'column', gap: '6px', paddingTop: '2px' }}
                            >
                              {waUrl && (
                                <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '6px' }}>
                                  <a
                                    href={waUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                      boxSizing: 'border-box',
                                      padding: '9px 8px',
                                      borderRadius: '10px',
                                      border: '1px solid rgba(37, 211, 102, 0.55)',
                                      backgroundColor: 'rgba(37, 211, 102, 0.16)',
                                      color: '#25D366',
                                      fontSize: '11.5px',
                                      fontWeight: 800,
                                      textAlign: 'center',
                                      textDecoration: 'none',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                    }}
                                  >
                                    WhatsApp (Listo)
                                  </a>
                                  <button
                                    type="button"
                                    onClick={() => handleDownloadInvoicePDF(rep)}
                                    style={{
                                      padding: '9px 8px',
                                      borderRadius: '10px',
                                      border: '1px solid rgba(37, 211, 102, 0.45)',
                                      backgroundColor: theme.cardSubtle,
                                      color: '#25D366',
                                      fontSize: '11.5px',
                                      fontWeight: 800,
                                      cursor: 'pointer',
                                    }}
                                  >
                                    Enviar factura PDF
                                  </button>
                                </div>
                              )}
                              <div
                                style={{
                                  display: 'grid',
                                  gridTemplateColumns: canEditThis ? '1fr 1fr auto' : '1fr 1fr',
                                  gap: '6px',
                                }}
                              >
                                <button
                                  type="button"
                                  onClick={() => handleCopyRepairInfo(rep)}
                                  style={{
                                    padding: '8px 10px',
                                    borderRadius: '10px',
                                    border: `1px solid ${theme.accentGreenBright}`,
                                    background: theme.accentGreenSoft,
                                    color: theme.accentGreenText,
                                    fontSize: '12px',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                  }}
                                >
                                  Copiar datos
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setInvoiceRepair(rep)}
                                  style={{
                                    padding: '8px 10px',
                                    borderRadius: '10px',
                                    border: `1px solid ${theme.borderStrong}`,
                                    backgroundColor: theme.cardSubtle,
                                    color: theme.textPrimary,
                                    fontSize: '12px',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                  }}
                                >
                                  Factura / PDF
                                </button>

                                {canEditThis && (
                                  <button
                                    type="button"
                                    onClick={() => openEditRepairModal(rep)}
                                    style={{
                                      padding: '8px 11px',
                                      borderRadius: '10px',
                                      border: `1px solid ${theme.border}`,
                                      backgroundColor: theme.cardSubtle,
                                      color: theme.textSecondary,
                                      fontSize: '12px',
                                      fontWeight: 700,
                                      cursor: 'pointer',
                                    }}
                                  >
                                    Editar
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                      </React.Fragment>
                    );
                  }

                  if (mov.kind === 'venta_celular' && mov.rawSale) {
                    const sale = mov.rawSale;
                    const canEditSale = canModifyRecord(sale);
                    return (
                      <div
                        key={mov.uid}
                        onClick={() => setSelectedSaleDetail(sale)}
                        style={{
                          background: theme.card,
                          border: `1px solid ${theme.border}`,
                          borderRadius: '16px',
                          padding: '13px 14px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '14px', fontWeight: 700 }}>{mov.title}</div>
                            <div style={{ fontSize: '12px', color: theme.textSecondary, marginTop: '2px' }}>
                              {mov.subtitle}
                            </div>
                            <div style={{ fontSize: '11px', color: theme.textMuted, marginTop: '2px' }}>
                              {formatDateTimeLabel(mov.date)}
                            </div>
                          </div>
                          <span
                            style={{
                              fontSize: '14px',
                              fontWeight: 800,
                              color: theme.success,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            +{renderMoney(mov.amount)}
                          </span>
                        </div>

                        <div
                          onClick={(e) => e.stopPropagation()}
                          style={{
                            display: 'grid',
                            gridTemplateColumns: canEditSale ? '1fr auto' : '1fr',
                            gap: '6px',
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => setInvoiceSale(sale)}
                            style={{
                              padding: '7px 10px',
                              borderRadius: '9px',
                              border: `1px solid ${theme.accentGreenBright}`,
                              background: theme.accentGreenSoft,
                              color: theme.accentGreenText,
                              fontSize: '11.5px',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            Factura / PDF
                          </button>
                          {canEditSale && (
                            <button
                              type="button"
                              onClick={() => openEditSaleModal(sale)}
                              style={{
                                padding: '7px 10px',
                                borderRadius: '9px',
                                border: `1px solid ${theme.border}`,
                                backgroundColor: theme.cardSubtle,
                                color: theme.textSecondary,
                                fontSize: '11.5px',
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              Editar
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={mov.uid}
                      onClick={() => {
                        if (mov.rawOrder) setSelectedOrderDetail(mov.rawOrder);
                        else setActiveTab('pedidos');
                      }}
                      style={{
                        background: theme.card,
                        border: `1px solid ${theme.border}`,
                        borderRadius: '16px',
                        padding: '13px 14px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '10px',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '14px', fontWeight: 700 }}>{mov.title}</div>
                        <div style={{ fontSize: '12px', color: theme.textSecondary, marginTop: '2px' }}>
                          {mov.subtitle}
                        </div>
                        <div style={{ fontSize: '11px', color: theme.textMuted, marginTop: '2px' }}>
                          {formatDateTimeLabel(mov.date)}
                        </div>
                      </div>
                      <span
                        style={{
                          fontSize: '14px',
                          fontWeight: 800,
                          color: theme.warning,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {renderMoney(mov.amount)}
                      </span>
                    </div>
                  );
                })}

                {homeFilteredMovements.length > 4 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('movimientos')}
                    style={{
                      width: '100%',
                      marginTop: '2px',
                      padding: '12px',
                      borderRadius: '14px',
                      border: `1.5px solid ${theme.accentGreenBright}`,
                      background: theme.accentGreenSoft,
                      color: theme.accentGreenText,
                      fontSize: '13px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Ver más ({homeFilteredMovements.length - 4} movimientos más)
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* ================= PESTAÑA DEDICADA: TODOS LOS MOVIMIENTOS CON FILTROS ================= */}
        {activeTab === 'movimientos' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
              <div>
                <h2 style={{ fontSize: '19px', fontWeight: 800, margin: 0 }}>Todos los movimientos</h2>
                <p style={{ fontSize: '12px', color: theme.textSecondary, margin: '3px 0 0' }}>
                  {filteredMovements.length} {filteredMovements.length === 1 ? 'resultado' : 'resultados'} • Entregados al final (20d garantía)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('reparaciones')}
                style={{
                  padding: '8px 12px',
                  borderRadius: '10px',
                  border: `1px solid ${theme.borderStrong}`,
                  backgroundColor: theme.cardSolid,
                  color: theme.textPrimary,
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                ← Inicio
              </button>
            </div>

            <div
              style={{
                background: theme.card,
                border: `1px solid ${theme.border}`,
                borderRadius: '16px',
                padding: '12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', gap: '6px' }}>
                <input
                  type="text"
                  placeholder="Buscar cliente, teléfono, celular, # orden o pedido..."
                  value={movSearch}
                  onChange={(e) => setMovSearch(e.target.value)}
                  style={{ ...baseInputStyle, flex: 1 }}
                />
                {activeMovFiltersCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setMovSearch('');
                      setMovCategoryFilter('todos');
                      setMovStatusFilter('todos');
                      setMovBalanceFilter('todos');
                      setMovDateFilter('todos');
                    }}
                    style={{
                      padding: '8px 10px',
                      borderRadius: '10px',
                      border: `1px solid ${theme.danger}`,
                      backgroundColor: theme.dangerBg,
                      color: theme.danger,
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Limpiar ({activeMovFiltersCount})
                  </button>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '5px' }}>
                {[
                  { id: 'todos', label: 'Todos' },
                  { id: 'reparacion', label: 'Arreglos' },
                  { id: 'venta_celular', label: 'Ventas' },
                ].map((cat) => {
                  const active = movCategoryFilter === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setMovCategoryFilter(cat.id)}
                      style={{
                        padding: '7px 4px',
                        borderRadius: '10px',
                        border: active ? `1.5px solid ${theme.accentGreenBright}` : `1px solid ${theme.border}`,
                        backgroundColor: active ? theme.accentGreenSoft : theme.cardSubtle,
                        color: active ? theme.accentGreenText : theme.textSecondary,
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                <select
                  value={movBalanceFilter}
                  onChange={(e) => setMovBalanceFilter(e.target.value)}
                  style={{ ...baseInputStyle, padding: '8px 9px', fontSize: '16px' }}
                >
                  <option value="todos">Todos los saldos</option>
                  <option value="con_saldo">Con saldo pendiente</option>
                  <option value="pagado">Pagados al 100%</option>
                </select>

                <select
                  value={movDateFilter}
                  onChange={(e) => setMovDateFilter(e.target.value)}
                  style={{ ...baseInputStyle, padding: '8px 9px', fontSize: '16px' }}
                >
                  <option value="todos">Cualquier fecha</option>
                  <option value="hoy">Solo hoy</option>
                  <option value="7d">Últimos 7 días</option>
                  <option value="30d">Últimos 30 días</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                <select
                  value={movStatusFilter}
                  onChange={(e) => setMovStatusFilter(e.target.value)}
                  style={{ ...baseInputStyle, padding: '8px 9px', fontSize: '16px' }}
                >
                  <option value="todos">Todos los estados</option>
                  <option value="recibido">Recibido</option>
                  <option value="en_proceso">En reparación</option>
                  <option value="listo">Listo para entregar</option>
                  <option value="entregado">Entregado (al final)</option>
                  <option value="vendido">Celular vendido</option>
                  <option value="pendiente">Pedido por pedir</option>
                  <option value="encargado">Pedido encargado</option>
                </select>

                <select
                  value={movSortOrder}
                  onChange={(e) => setMovSortOrder(e.target.value)}
                  style={{ ...baseInputStyle, padding: '8px 9px', fontSize: '16px' }}
                >
                  <option value="activos_primero">Orden: Entregados al final</option>
                  <option value="recientes">Orden: Más recientes</option>
                  <option value="mayor_saldo">Orden: Mayor saldo pendiente</option>
                </select>
              </div>
            </div>

            {filteredMovements.length === 0 ? (
              <div
                style={{
                  background: theme.card,
                  border: `1px solid ${theme.border}`,
                  borderRadius: '16px',
                  padding: '22px',
                  textAlign: 'center',
                  color: theme.textMuted,
                  fontSize: '13px',
                }}
              >
                No hay movimientos que coincidan con este filtro.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {filteredMovements.map((mov, idx, arr) => {
                  const curDay = getLocalDayKey(new Date(mov.date || Date.now()));
                  const prevDay =
                    idx > 0 ? getLocalDayKey(new Date(arr[idx - 1].date || Date.now())) : null;
                  const showDateDivider = idx === 0 || curDay !== prevDay;

                  if (mov.kind === 'reparacion' && mov.rawRepair) {
                    const rep = mov.rawRepair;
                    const statusMeta =
                      REPAIR_STATUSES.find((s) => s.id === rep.status) || REPAIR_STATUSES[0];
                    const total = Number(rep.totalPrice) || 0;
                    const paid = Number(rep.deposit) || 0;
                    const pending = Math.max(0, total - paid);
                    const seq = rep.patternSequence || rep.patternPoints;
                    const hasPattern =
                      (rep.lockType === 'patron' || rep.passwordType === 'pattern') &&
                      Array.isArray(seq) &&
                      seq.length > 0;
                    const warrantyDaysLeft = getRemainingWarrantyDays(rep);

                    return (
                      <React.Fragment key={mov.uid}>
                        {showDateDivider && (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              marginTop: idx === 0 ? '2px' : '6px',
                            }}
                          >
                            <span
                              style={{
                                fontSize: '11px',
                                fontWeight: 800,
                                color: theme.accentGreenText,
                                background: theme.accentGreenSoft,
                                border: `1px solid ${theme.borderStrong}`,
                                padding: '3px 10px',
                                borderRadius: '999px',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {formatDateDividerLabel(mov.date)}
                            </span>
                            <div style={{ flex: 1, height: '1px', backgroundColor: theme.border }} />
                          </div>
                        )}
                      <div
                        onClick={() => {
                          setSelectedRepairDetail(rep);
                          setExtraDepositInput('');
                        }}
                        style={{
                          background: theme.card,
                          border: `1px solid ${theme.border}`,
                          borderRadius: '16px',
                          padding: '13px 14px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '7px',
                          cursor: 'pointer',
                          opacity: rep.status === 'entregado' ? 0.85 : 1,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '14px', fontWeight: 800 }}>
                            #{rep.orderNumber} • {rep.clientName}
                          </span>
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: 700,
                              padding: '2px 8px',
                              borderRadius: '999px',
                              backgroundColor: statusMeta.bg,
                              color: statusMeta.color,
                            }}
                          >
                            {statusMeta.label}
                          </span>
                        </div>
                        <div style={{ fontSize: '12px', color: theme.textSecondary }}>
                          {rep.deviceModel} — {rep.workDescription}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                          <span style={{ color: theme.success, fontWeight: 700 }}>Abono: {renderMoney(paid)}</span>
                          <span style={{ color: pending > 0 ? theme.danger : theme.textMuted, fontWeight: 700 }}>
                            Saldo: {renderMoney(pending)}
                          </span>
                        </div>
                        {warrantyDaysLeft !== null && (
                          <div style={{ fontSize: '11px', color: theme.textMuted }}>
                            Garantía activa: quedan {warrantyDaysLeft} días antes de archivar
                          </div>
                        )}
                        <div
                          onClick={(e) => e.stopPropagation()}
                          style={{
                            display: 'grid',
                            gridTemplateColumns: hasPattern ? '1fr 1fr 1fr' : '1fr 1fr',
                            gap: '6px',
                            marginTop: '2px',
                          }}
                        >
                          {hasPattern && (
                            <button
                              type="button"
                              onClick={() => setPatternViewerRepair({ ...rep, patternSequence: seq })}
                              style={{
                                padding: '7px',
                                borderRadius: '9px',
                                border: `1px solid ${theme.accentGreenBright}`,
                                background: theme.accentGreenSoft,
                                color: theme.accentGreenText,
                                fontSize: '11px',
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              Ver patrón
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleCopyRepairInfo(rep)}
                            style={{
                              padding: '7px',
                              borderRadius: '9px',
                              border: `1px solid ${theme.accentGreenBright}`,
                              background: theme.accentGreenSoft,
                              color: theme.accentGreenText,
                              fontSize: '11px',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            Copiar datos
                          </button>
                          <button
                            type="button"
                            onClick={() => setInvoiceRepair(rep)}
                            style={{
                              padding: '7px',
                              borderRadius: '9px',
                              border: `1px solid ${theme.borderStrong}`,
                              backgroundColor: theme.cardSubtle,
                              color: theme.textPrimary,
                              fontSize: '11px',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            Factura / PDF
                          </button>
                        </div>
                      </div>
                      </React.Fragment>
                    );
                  }

                  if (mov.kind === 'venta_celular' && mov.rawSale) {
                    const sale = mov.rawSale;
                    const canEditSale = canModifyRecord(sale);
                    return (
                      <div
                        key={mov.uid}
                        onClick={() => setSelectedSaleDetail(sale)}
                        style={{
                          background: theme.card,
                          border: `1px solid ${theme.border}`,
                          borderRadius: '16px',
                          padding: '13px 14px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '14px', fontWeight: 700 }}>{mov.title}</div>
                            <div style={{ fontSize: '12px', color: theme.textSecondary, marginTop: '2px' }}>
                              {mov.subtitle}
                            </div>
                            <div style={{ fontSize: '11px', color: theme.textMuted, marginTop: '2px' }}>
                              {formatDateTimeLabel(mov.date)}
                            </div>
                          </div>
                          <span
                            style={{
                              fontSize: '14px',
                              fontWeight: 800,
                              color: theme.success,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            +{renderMoney(mov.amount)}
                          </span>
                        </div>
                        <div
                          onClick={(e) => e.stopPropagation()}
                          style={{
                            display: 'grid',
                            gridTemplateColumns: canEditSale ? '1fr auto' : '1fr',
                            gap: '6px',
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => setInvoiceSale(sale)}
                            style={{
                              padding: '7px 10px',
                              borderRadius: '9px',
                              border: `1px solid ${theme.accentGreenBright}`,
                              background: theme.accentGreenSoft,
                              color: theme.accentGreenText,
                              fontSize: '11.5px',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            Factura / PDF
                          </button>
                          {canEditSale && (
                            <button
                              type="button"
                              onClick={() => openEditSaleModal(sale)}
                              style={{
                                padding: '7px 10px',
                                borderRadius: '9px',
                                border: `1px solid ${theme.border}`,
                                backgroundColor: theme.cardSubtle,
                                color: theme.textSecondary,
                                fontSize: '11.5px',
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              Editar
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={mov.uid}
                      onClick={() => {
                        if (mov.rawOrder) setSelectedOrderDetail(mov.rawOrder);
                      }}
                      style={{
                        background: theme.card,
                        border: `1px solid ${theme.border}`,
                        borderRadius: '16px',
                        padding: '13px 14px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '10px',
                        cursor: mov.rawOrder ? 'pointer' : 'default',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '14px', fontWeight: 700 }}>{mov.title}</div>
                        <div style={{ fontSize: '12px', color: theme.textSecondary, marginTop: '2px' }}>
                          {mov.subtitle}
                        </div>
                        <div style={{ fontSize: '11px', color: theme.textMuted, marginTop: '2px' }}>
                          {formatDateTimeLabel(mov.date)}
                        </div>
                      </div>
                      <span
                        style={{
                          fontSize: '14px',
                          fontWeight: 800,
                          color: theme.warning,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {renderMoney(mov.amount)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================= PESTAÑA 2: REALIZAR PEDIDO ================= */}
        {activeTab === 'pedidos' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
              <div>
                <h2 style={{ fontSize: '19px', fontWeight: 800, margin: 0 }}>Realizar pedido</h2>
                <p style={{ fontSize: '12px', color: theme.textSecondary, margin: '3px 0 0' }}>
                  {isOwner
                    ? 'Compras locales, proveedores y pedidos AliExpress / China'
                    : 'Registra y gestiona los repuestos o equipos que hacen falta'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowOrdersMovementsModal(true)}
                style={{
                  padding: '8px 11px',
                  borderRadius: '11px',
                  border: `1.5px solid ${theme.accentGreenBright}`,
                  background: theme.accentGreenSoft,
                  color: theme.accentGreenText,
                  fontSize: '11.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                Ver movimientos ({data.orders.length})
              </button>
            </div>

            {isOwner && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setOrdersSubTab('ahora')}
                  style={{
                    padding: '11px 10px',
                    borderRadius: '13px',
                    border:
                      ordersSubTab === 'ahora'
                        ? `1.5px solid ${theme.accentGreenBright}`
                        : `1px solid ${theme.border}`,
                    backgroundColor: ordersSubTab === 'ahora' ? theme.accentGreenSoft : theme.cardSolid,
                    color: ordersSubTab === 'ahora' ? theme.accentGreenText : theme.textSecondary,
                    fontSize: '13px',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  Pedidos para ahora ({data.orders.length})
                </button>

                <button
                  type="button"
                  onClick={() => setOrdersSubTab('china')}
                  style={{
                    padding: '11px 10px',
                    borderRadius: '13px',
                    border:
                      ordersSubTab === 'china'
                        ? `1.5px solid ${theme.accentGreenBright}`
                        : `1px solid ${theme.border}`,
                    backgroundColor: ordersSubTab === 'china' ? theme.accentGreenSoft : theme.cardSolid,
                    color: ordersSubTab === 'china' ? theme.accentGreenText : theme.textSecondary,
                    fontSize: '13px',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  AliExpress / China ({data.chinaOrders.length})
                </button>
              </div>
            )}

            {(!isOwner || ordersSubTab === 'ahora') && (
              <>
                {orderFormError && (
                  <div
                    style={{
                      backgroundColor: theme.dangerBg,
                      border: `1px solid ${theme.danger}`,
                      color: theme.danger,
                      borderRadius: '12px',
                      padding: '10px 12px',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                  >
                    {orderFormError}
                  </div>
                )}

                <form
                  ref={orderFormRef}
                  onSubmit={handleAddPurchaseOrder}
                  style={{
                    background: theme.card,
                    border: `1.5px solid ${editingOrderId ? theme.accentGreenBright : theme.border}`,
                    borderRadius: '18px',
                    padding: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '9px',
                  }}
                >
                  {/* Selector Pedido fácil vs Pedido detallado */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                    <button
                      type="button"
                      onClick={() => setOrderEntryMode('facil')}
                      style={{
                        padding: '8px 6px',
                        borderRadius: '10px',
                        border:
                          orderEntryMode === 'facil'
                            ? `1.5px solid ${theme.accentGreenBright}`
                            : `1px solid ${theme.border}`,
                        background: orderEntryMode === 'facil' ? theme.accentGreenSoft : theme.inputBg,
                        color: orderEntryMode === 'facil' ? theme.accentGreenText : theme.textSecondary,
                        fontSize: '12px',
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      Pedido fácil
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrderEntryMode('detallado')}
                      style={{
                        padding: '8px 6px',
                        borderRadius: '10px',
                        border:
                          orderEntryMode === 'detallado'
                            ? `1.5px solid ${theme.accentGreenBright}`
                            : `1px solid ${theme.border}`,
                        background: orderEntryMode === 'detallado' ? theme.accentGreenSoft : theme.inputBg,
                        color: orderEntryMode === 'detallado' ? theme.accentGreenText : theme.textSecondary,
                        fontSize: '12px',
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      Pedido detallado
                    </button>
                  </div>

                  {editingOrderId && (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        background: theme.accentGreenSoft,
                        border: `1px solid ${theme.accentGreenBright}`,
                        borderRadius: '10px',
                        padding: '7px 10px',
                        fontSize: '12px',
                        fontWeight: 700,
                        color: theme.accentGreenText,
                      }}
                    >
                      <span>Editando pedido</span>
                      <button
                        type="button"
                        onClick={cancelEditPurchaseOrder}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: theme.danger,
                          fontSize: '11.5px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Cancelar
                      </button>
                    </div>
                  )}

                  {data.showBrandPicker && (
                    <HierarchicalCatalogPicker
                      catalog={data.deviceCatalog}
                      partPresets={data.partPresets}
                      showPartSelector={true}
                      includeSupplies={true}
                      onSelectResult={(composedText) => {
                        setOrderItemName(composedText);
                        if (orderFormError) setOrderFormError('');
                      }}
                      theme={theme}
                    />
                  )}

                  <input
                    type="text"
                    placeholder="Repuesto o producto a pedir * (Ej: Pantalla Redmi Note 13)"
                    value={orderItemName}
                    onChange={(e) => {
                      setOrderItemName(e.target.value);
                      if (orderFormError) setOrderFormError('');
                    }}
                    style={{ ...baseInputStyle, fontWeight: 700 }}
                  />

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: isOwner ? '0.75fr 1.25fr' : '1fr',
                      gap: '8px',
                    }}
                  >
                    <input
                      type="number"
                      min="1"
                      placeholder="Cant."
                      value={orderQuantity}
                      onChange={(e) => setOrderQuantity(e.target.value)}
                      style={baseInputStyle}
                    />
                    {isOwner && (
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="Costo compra (opcional)"
                        value={orderCost}
                        onChange={(e) => setOrderCost(formatMoneyInput(e.target.value))}
                        style={baseInputStyle}
                      />
                    )}
                  </div>

                  {orderEntryMode === 'detallado' && (
                    <div className="ios-chip-stage" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {isOwner && data.showSupplierPicker && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                          <div style={{ fontSize: '11px', color: theme.textSecondary, fontWeight: 600 }}>
                            Proveedor predeterminado:
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                            {(data.suppliers || []).map((sup) => {
                              const selected = orderSupplier === sup;
                              return (
                                <button
                                  key={sup}
                                  type="button"
                                  onClick={() => setOrderSupplier(selected ? '' : sup)}
                                  style={{
                                    padding: '5px 9px',
                                    borderRadius: '999px',
                                    border: selected
                                      ? `1.5px solid ${theme.accentGreenBright}`
                                      : `1px solid ${theme.border}`,
                                    backgroundColor: selected ? theme.accentGreenSoft : theme.inputBg,
                                    color: selected ? theme.accentGreenText : theme.textSecondary,
                                    fontSize: '11px',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                  }}
                                >
                                  {sup}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {isOwner && (
                        <input
                          type="text"
                          placeholder="Proveedor / Local (opcional)"
                          value={orderSupplier}
                          onChange={(e) => setOrderSupplier(e.target.value)}
                          style={baseInputStyle}
                        />
                      )}

                      <input
                        type="text"
                        placeholder="Para qué cliente / orden es (opcional)"
                        value={orderClientRef}
                        onChange={(e) => setOrderClientRef(e.target.value)}
                        style={baseInputStyle}
                      />

                      <input
                        type="text"
                        placeholder="Notas del pedido (color, calidad JK/GX, etc.)"
                        value={orderNotes}
                        onChange={(e) => setOrderNotes(e.target.value)}
                        style={baseInputStyle}
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: '12px',
                      border: 'none',
                      backgroundColor: theme.accentGreen,
                      color: '#FFFFFF',
                      fontSize: '14px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {editingOrderId ? 'Guardar cambios del pedido' : '+ Agregar pedido'}
                  </button>
                </form>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '5px' }}>
                    {[
                      { id: 'todos', label: 'Todos' },
                      { id: 'pendiente', label: 'Por pedir' },
                      { id: 'encargado', label: 'Encargado' },
                      { id: 'recibido', label: 'Recibido' },
                    ].map((flt) => {
                      const active = orderFilter === flt.id;
                      return (
                        <button
                          key={flt.id}
                          type="button"
                          onClick={() => setOrderFilter(flt.id)}
                          style={{
                            padding: '8px 4px',
                            borderRadius: '10px',
                            border: active ? `1.5px solid ${theme.accentGreenBright}` : `1px solid ${theme.border}`,
                            backgroundColor: active ? theme.accentGreenSoft : theme.cardSubtle,
                            color: active ? theme.accentGreenText : theme.textSecondary,
                            fontSize: '11px',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          {flt.label}
                        </button>
                      );
                    })}
                  </div>

                  {data.orders.length >= 2 && (
                    <div
                      style={{
                        backgroundColor: theme.cardSubtle,
                        border: `1px solid ${groupSelectMode ? theme.accentGreenBright : theme.border}`,
                        borderRadius: '12px',
                        padding: '9px 11px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: theme.textSecondary }}>
                          {groupSelectMode
                            ? `Toca los pedidos a agrupar (${selectedOrderIdsForGroup.length} elegidos)`
                            : '¿Vas a pedir varias cosas juntas?'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (groupSelectMode) {
                              setGroupSelectMode(false);
                              setSelectedOrderIdsForGroup([]);
                            } else {
                              setGroupSelectMode(true);
                              setSelectedOrderIdsForGroup([]);
                            }
                          }}
                          style={{
                            padding: '6px 10px',
                            borderRadius: '9px',
                            border: `1px solid ${theme.accentGreenBright}`,
                            backgroundColor: groupSelectMode ? theme.dangerBg : theme.accentGreenSoft,
                            color: groupSelectMode ? theme.danger : theme.accentGreenText,
                            fontSize: '11px',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          {groupSelectMode ? 'Cancelar' : 'Agrupar pedidos'}
                        </button>
                      </div>

                      {groupSelectMode && selectedOrderIdsForGroup.length >= 2 && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                          <button
                            type="button"
                            onClick={() => handleBuildGroupedOrders(false)}
                            style={{
                              padding: '9px 8px',
                              borderRadius: '10px',
                              border: `1px solid ${theme.accentGreenBright}`,
                              background: theme.accentGreenSoft,
                              color: theme.accentGreenText,
                              fontSize: '11.5px',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            Ver y copiar lista ({selectedOrderIdsForGroup.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => handleBuildGroupedOrders(true)}
                            style={{
                              padding: '9px 8px',
                              borderRadius: '10px',
                              border: 'none',
                              backgroundColor: theme.accentGreen,
                              color: '#FFFFFF',
                              fontSize: '11.5px',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            Unir en 1 solo pedido
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {filteredOrders.length === 0 ? (
                  <div
                    style={{
                      background: theme.card,
                      border: `1px solid ${theme.border}`,
                      borderRadius: '16px',
                      padding: '20px',
                      textAlign: 'center',
                      fontSize: '13px',
                      color: theme.textMuted,
                    }}
                  >
                    No hay pedidos en esta categoría.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
                    {filteredOrders.map((ord) => {
                      const cost = Number(ord.totalCost) || 0;
                      const isChecked = selectedOrderIdsForGroup.includes(ord.id);

                      return (
                        <div
                          key={ord.id}
                          onClick={() => {
                            if (groupSelectMode) {
                              toggleOrderSelectionForGroup(ord.id);
                            } else {
                              setSelectedOrderDetail(ord);
                            }
                          }}
                          style={{
                            background: theme.card,
                            border: isChecked
                              ? `1.5px solid ${theme.accentGreenBright}`
                              : `1px solid ${theme.border}`,
                            borderRadius: '16px',
                            padding: '13px 14px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '8px',
                            cursor: 'pointer',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '9px', minWidth: 0 }}>
                              {groupSelectMode && (
                                <span
                                  style={{
                                    width: '20px',
                                    height: '20px',
                                    borderRadius: '6px',
                                    border: `1.5px solid ${isChecked ? theme.accentGreenBright : theme.textMuted}`,
                                    backgroundColor: isChecked ? theme.accentGreen : 'transparent',
                                    color: '#FFFFFF',
                                    fontSize: '12px',
                                    fontWeight: 800,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                    marginTop: '1px',
                                  }}
                                >
                                  {isChecked ? '✓' : ''}
                                </span>
                              )}
                              <div style={{ minWidth: 0 }}>
                                <div style={{ fontSize: '14px', fontWeight: 800 }}>
                                  {ord.quantity > 1 ? `(${ord.quantity}x) ` : ''}
                                  {ord.itemName}
                                </div>
                                <div style={{ fontSize: '12px', color: theme.textSecondary, marginTop: '2px' }}>
                                  {isOwner && ord.supplier ? `Proveedor: ${ord.supplier}` : null}
                                  {isOwner && ord.supplier && ord.clientRef ? ' • ' : null}
                                  {ord.clientRef ? `Cliente: ${ord.clientRef}` : !isOwner || !ord.supplier ? 'Pedido de taller' : ''}
                                </div>
                              </div>
                            </div>

                            <div
                              onClick={(e) => e.stopPropagation()}
                              style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  if (Array.isArray(ord.groupedItems) && ord.groupedItems.length > 0) {
                                    const linesTxt = ord.groupedItems
                                      .map((sub) => {
                                        const qP = Number(sub.quantity) > 1 ? `${sub.quantity}x ` : '';
                                        const nE = sub.notes ? ` (${sub.notes})` : '';
                                        return `- ${qP}${sub.itemName}${nE}`;
                                      })
                                      .join('\n\n');
                                    copyTextToClipboard(linesTxt, 'Pedidos copiados por separado');
                                  } else {
                                    const qtyPrefix = Number(ord.quantity) > 1 ? `${ord.quantity}x ` : '';
                                    const noteExtra = ord.notes ? ` (${ord.notes})` : '';
                                    copyTextToClipboard(`- ${qtyPrefix}${ord.itemName}${noteExtra}`, 'Pedido copiado');
                                  }
                                }}
                                title="Copiar pedido"
                                style={{
                                  padding: '4px 7px',
                                  borderRadius: '7px',
                                  border: `1px solid ${theme.accentGreenBright}`,
                                  background: theme.accentGreenSoft,
                                  color: theme.accentGreenText,
                                  fontSize: '10.5px',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                }}
                              >
                                Copiar
                              </button>

                              <button
                                type="button"
                                onClick={() => startEditPurchaseOrder(ord)}
                                title="Editar pedido"
                                style={{
                                  padding: '4px 7px',
                                  borderRadius: '7px',
                                  border: `1px solid ${theme.border}`,
                                  backgroundColor: theme.cardSubtle,
                                  color: theme.textSecondary,
                                  fontSize: '10.5px',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                }}
                              >
                                Editar
                              </button>

                              {canModifyRecord(ord) && (
                                <button
                                  type="button"
                                  onClick={() => setOrderToDelete(ord)}
                                  style={{
                                    background: 'none',
                                    border: 'none',
                                    color: theme.danger,
                                    cursor: 'pointer',
                                    fontSize: '15px',
                                    padding: '2px 4px',
                                  }}
                                >
                                  ✕
                                </button>
                              )}
                            </div>
                          </div>

                          {ord.notes && (
                            <div style={{ fontSize: '12px', color: theme.textMuted }}>{ord.notes}</div>
                          )}

                          {isOwner && cost > 0 && (
                            <div style={{ fontSize: '12px' }}>
                              Costo total: <strong>{renderMoney(cost)}</strong>
                            </div>
                          )}

                          <div
                            onClick={(e) => e.stopPropagation()}
                            style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '5px' }}
                          >
                            {ORDER_STATUSES.map((st) => {
                              const isCurrent = ord.status === st.id;
                              return (
                                <button
                                  key={st.id}
                                  type="button"
                                  onClick={() => handleCycleOrderStatus(ord.id, st.id)}
                                  style={{
                                    padding: '6px 4px',
                                    borderRadius: '8px',
                                    border: isCurrent ? `1.5px solid ${st.color}` : `1px solid ${theme.border}`,
                                    backgroundColor: isCurrent ? st.bg : theme.inputBg,
                                    color: isCurrent ? st.color : theme.textMuted,
                                    fontSize: '11px',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                  }}
                                >
                                  {st.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {isOwner && ordersSubTab === 'china' && (
              <>
                {chinaFormError && (
                  <div
                    style={{
                      backgroundColor: theme.dangerBg,
                      border: `1px solid ${theme.danger}`,
                      color: theme.danger,
                      borderRadius: '12px',
                      padding: '10px 12px',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                  >
                    {chinaFormError}
                  </div>
                )}

                <form
                  onSubmit={handleAddChinaOrder}
                  style={{
                    background: theme.card,
                    border: `1px solid ${theme.border}`,
                    borderRadius: '18px',
                    padding: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '9px',
                  }}
                >
                  <div style={{ fontSize: '12px', fontWeight: 700, color: theme.accentGreenText }}>
                    Compras internacionales (AliExpress / China)
                  </div>

                  <input
                    type="text"
                    placeholder="¿Qué vas a comprar en AliExpress? * (Ej: Estación calor / Flex / Herramienta)"
                    value={chinaItemName}
                    onChange={(e) => {
                      setChinaItemName(e.target.value);
                      if (chinaFormError) setChinaFormError('');
                    }}
                    style={{ ...baseInputStyle, fontWeight: 700 }}
                  />

                  <div style={{ display: 'grid', gridTemplateColumns: '0.7fr 1.3fr', gap: '8px' }}>
                    <input
                      type="number"
                      min="1"
                      placeholder="Cant."
                      value={chinaQuantity}
                      onChange={(e) => setChinaQuantity(e.target.value)}
                      style={baseInputStyle}
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="Valor estimado (opcional)"
                      value={chinaEstPrice}
                      onChange={(e) => setChinaEstPrice(formatMoneyInput(e.target.value))}
                      style={baseInputStyle}
                    />
                  </div>

                  <input
                    type="text"
                    placeholder="Tienda / Enlace / Referencia (opcional)"
                    value={chinaLinkOrStore}
                    onChange={(e) => setChinaLinkOrStore(e.target.value)}
                    style={baseInputStyle}
                  />

                  <input
                    type="text"
                    placeholder="Notas o guía de rastreo (opcional)"
                    value={chinaNotes}
                    onChange={(e) => setChinaNotes(e.target.value)}
                    style={baseInputStyle}
                  />

                  <button
                    type="submit"
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: '12px',
                      border: 'none',
                      backgroundColor: theme.accentGreen,
                      color: '#FFFFFF',
                      fontSize: '14px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    + Agregar a pedido AliExpress / China
                  </button>
                </form>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '5px' }}>
                  {[
                    { id: 'todos', label: 'Todos' },
                    { id: 'por_pedir', label: 'Por pedir' },
                    { id: 'en_camino', label: 'En camino' },
                    { id: 'recibido', label: 'Recibido' },
                  ].map((flt) => {
                    const active = chinaFilter === flt.id;
                    return (
                      <button
                        key={flt.id}
                        type="button"
                        onClick={() => setChinaFilter(flt.id)}
                        style={{
                          padding: '8px 4px',
                          borderRadius: '10px',
                          border: active ? `1.5px solid ${theme.accentGreenBright}` : `1px solid ${theme.border}`,
                          backgroundColor: active ? theme.accentGreenSoft : theme.cardSubtle,
                          color: active ? theme.accentGreenText : theme.textSecondary,
                          fontSize: '11px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {flt.label}
                      </button>
                    );
                  })}
                </div>

                {filteredChinaOrders.length === 0 ? (
                  <div
                    style={{
                      background: theme.card,
                      border: `1px solid ${theme.border}`,
                      borderRadius: '16px',
                      padding: '20px',
                      textAlign: 'center',
                      fontSize: '13px',
                      color: theme.textMuted,
                    }}
                  >
                    No hay pedidos en AliExpress / China. También puedes pasar artículos desde tu Lista de Deseos.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
                    {filteredChinaOrders.map((cn) => (
                      <div
                        key={cn.id}
                        style={{
                          background: theme.card,
                          border: `1px solid ${theme.border}`,
                          borderRadius: '16px',
                          padding: '13px 14px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                          <div>
                            <div style={{ fontSize: '14px', fontWeight: 800 }}>
                              {cn.quantity > 1 ? `(${cn.quantity}x) ` : ''}
                              {cn.itemName}
                            </div>
                            {cn.storeOrLink && (
                              <div style={{ fontSize: '12px', color: theme.textSecondary, marginTop: '2px' }}>
                                Tienda / Ref: {cn.storeOrLink}
                              </div>
                            )}
                          </div>
                          {isOwner && (
                            <button
                              type="button"
                              onClick={() => setChinaToDelete(cn)}
                              style={{
                                background: 'none',
                                border: 'none',
                                color: theme.danger,
                                cursor: 'pointer',
                                fontSize: '15px',
                              }}
                            >
                              ✕
                            </button>
                          )}
                        </div>

                        {cn.notes && <div style={{ fontSize: '12px', color: theme.textMuted }}>{cn.notes}</div>}

                        {Number(cn.estPrice) > 0 && (
                          <div style={{ fontSize: '12px' }}>
                            Valor estimado: <strong style={{ color: theme.accentGreenText }}>{renderMoney(cn.estPrice)}</strong>
                          </div>
                        )}

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '5px' }}>
                          {CHINA_ORDER_STATUSES.map((st) => {
                            const isCurrent = cn.status === st.id;
                            return (
                              <button
                                key={st.id}
                                type="button"
                                onClick={() => handleCycleChinaStatus(cn.id, st.id)}
                                style={{
                                  padding: '6px 4px',
                                  borderRadius: '8px',
                                  border: isCurrent ? `1.5px solid ${st.color}` : `1px solid ${theme.border}`,
                                  backgroundColor: isCurrent ? st.bg : theme.inputBg,
                                  color: isCurrent ? st.color : theme.textMuted,
                                  fontSize: '11px',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                }}
                              >
                                {st.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ================= PESTAÑA: LISTA DE DESEOS (SOLO ADMINISTRADOR) ================= */}
        {activeTab === 'deseos' && isOwner && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: '19px', fontWeight: 800, margin: 0 }}>Lista de deseos</h2>
                <p style={{ fontSize: '12px', color: theme.textSecondary, margin: '3px 0 0' }}>
                  Cosas que quieres comprar a futuro o pasar a AliExpress / China
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('reparaciones')}
                style={{
                  padding: '8px 12px',
                  borderRadius: '10px',
                  border: `1px solid ${theme.borderStrong}`,
                  backgroundColor: theme.cardSolid,
                  color: theme.textPrimary,
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                ← Inicio
              </button>
            </div>

            {wishFormError && (
              <div
                style={{
                  backgroundColor: theme.dangerBg,
                  border: `1px solid ${theme.danger}`,
                  color: theme.danger,
                  borderRadius: '12px',
                  padding: '10px 12px',
                  fontSize: '12px',
                  fontWeight: 600,
                }}
              >
                {wishFormError}
              </div>
            )}

            <form
              onSubmit={handleAddWish}
              style={{
                background: theme.card,
                border: `1px solid ${theme.border}`,
                borderRadius: '18px',
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '9px',
              }}
            >
              <input
                type="text"
                placeholder="¿Qué quieres comprar más adelante? * (Ej: Microscopio / Programadora)"
                value={wishNameInput}
                onChange={(e) => {
                  setWishNameInput(e.target.value);
                  if (wishFormError) setWishFormError('');
                }}
                style={{ ...baseInputStyle, fontWeight: 700 }}
              />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: '8px' }}>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Precio aprox. (opcional)"
                  value={wishPriceInput}
                  onChange={(e) => setWishPriceInput(formatMoneyInput(e.target.value))}
                  style={baseInputStyle}
                />
                <input
                  type="text"
                  placeholder="Nota / Detalle (opcional)"
                  value={wishNotesInput}
                  onChange={(e) => setWishNotesInput(e.target.value)}
                  style={baseInputStyle}
                />
              </div>

              <button
                type="submit"
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '12px',
                  border: 'none',
                  backgroundColor: theme.accentGreen,
                  color: '#FFFFFF',
                  fontSize: '14px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                + Agregar a Lista de Deseos
              </button>
            </form>

            {data.wishes.length === 0 ? (
              <div
                style={{
                  background: theme.card,
                  border: `1px solid ${theme.border}`,
                  borderRadius: '16px',
                  padding: '20px',
                  textAlign: 'center',
                  fontSize: '13px',
                  color: theme.textMuted,
                }}
              >
                Tu lista de deseos está vacía. Agrega herramientas, equipos o artículos que quieras pedir pronto.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
                {data.wishes.map((w, idx) => (
                  <div
                    key={w.id}
                    style={{
                      background: theme.card,
                      border: `1px solid ${theme.border}`,
                      borderRadius: '16px',
                      padding: '13px 14px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: 800,
                              padding: '2px 7px',
                              borderRadius: '999px',
                              background: theme.accentGreenSoft,
                              color: theme.accentGreenText,
                            }}
                          >
                            #{idx + 1}
                          </span>
                          <span style={{ fontSize: '15px', fontWeight: 800 }}>{w.name}</span>
                        </div>
                        {w.notes && (
                          <div style={{ fontSize: '12px', color: theme.textSecondary, marginTop: '3px' }}>
                            {w.notes}
                          </div>
                        )}
                      </div>
                      {isOwner && (
                        <button
                          type="button"
                          onClick={() => setWishToDelete(w)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: theme.danger,
                            cursor: 'pointer',
                            fontSize: '15px',
                          }}
                        >
                          ✕
                        </button>
                      )}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 700, color: theme.accentGreenText }}>
                        {Number(w.estPrice) > 0 ? renderMoney(w.estPrice) : 'Sin precio definido'}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleMoveWishToChinaOrder(w)}
                        style={{
                          padding: '7px 11px',
                          borderRadius: '10px',
                          border: `1px solid ${theme.accentGreenBright}`,
                          background: theme.accentGreenSoft,
                          color: theme.accentGreenText,
                          fontSize: '11.5px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Pasar a pedido AliExpress →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= PESTAÑA 3: PRODUCTOS EN VENTA ================= */}
        {activeTab === 'celulares' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <div>
                <h2 style={{ fontSize: '19px', fontWeight: 800, margin: 0 }}>Productos</h2>
                <p style={{ fontSize: '12px', color: theme.textSecondary, margin: '3px 0 0' }}>
                  {summaryMetrics.availablePhonesCount} disponibles • {data.phoneSales.length} vendidos
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowProductSalesMovementsModal(true)}
                style={{
                  padding: '8px 11px',
                  borderRadius: '11px',
                  border: `1.5px solid ${theme.accentGreenBright}`,
                  background: theme.accentGreenSoft,
                  color: theme.accentGreenText,
                  fontSize: '11.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                Ver movimientos de ventas ({data.phoneSales.length})
              </button>
            </div>

            {phoneFormError && (
              <div
                style={{
                  backgroundColor: theme.dangerBg,
                  border: `1px solid ${theme.danger}`,
                  color: theme.danger,
                  borderRadius: '12px',
                  padding: '10px 12px',
                  fontSize: '12px',
                  fontWeight: 600,
                }}
              >
                {phoneFormError}
              </div>
            )}

            <form
              onSubmit={handleAddPhoneToStock}
              style={{
                background: theme.card,
                border: `1px solid ${theme.border}`,
                borderRadius: '18px',
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '9px',
              }}
            >
              {/* Toggle Modo Sencillo vs Modo Detallado */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                <button
                  type="button"
                  onClick={() => setProductEntryMode('sencillo')}
                  style={{
                    padding: '8px 6px',
                    borderRadius: '10px',
                    border:
                      productEntryMode === 'sencillo'
                        ? `1.5px solid ${theme.accentGreenBright}`
                        : `1px solid ${theme.border}`,
                    background: productEntryMode === 'sencillo' ? theme.accentGreenSoft : theme.inputBg,
                    color: productEntryMode === 'sencillo' ? theme.accentGreenText : theme.textSecondary,
                    fontSize: '12px',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  Registro rápido
                </button>
                <button
                  type="button"
                  onClick={() => setProductEntryMode('detallado')}
                  style={{
                    padding: '8px 6px',
                    borderRadius: '10px',
                    border:
                      productEntryMode === 'detallado'
                        ? `1.5px solid ${theme.accentGreenBright}`
                        : `1px solid ${theme.border}`,
                    background: productEntryMode === 'detallado' ? theme.accentGreenSoft : theme.inputBg,
                    color: productEntryMode === 'detallado' ? theme.accentGreenText : theme.textSecondary,
                    fontSize: '12px',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  Registro detallado
                </button>
              </div>

              <div>
                <div style={{ fontSize: '11.5px', fontWeight: 700, color: theme.accentGreenText, marginBottom: '6px' }}>
                  ¿Qué vas a vender?
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {(data.productCategories || INITIAL_PRODUCT_CATEGORIES).map((cat) => {
                    const selected = productCategoryInput === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setProductCategoryInput(cat)}
                        style={{
                          padding: '6px 11px',
                          borderRadius: '999px',
                          border: selected
                            ? `1.5px solid ${theme.accentGreenBright}`
                            : `1px solid ${theme.border}`,
                          background: selected ? theme.accentGreenSoft : theme.inputBg,
                          color: selected ? theme.accentGreenText : theme.textSecondary,
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {data.showBrandPicker && (
                <HierarchicalCatalogPicker
                  catalog={data.deviceCatalog}
                  partPresets={[]}
                  showPartSelector={false}
                  storageTags={true}
                  onSelectResult={(modelWithSpecs) => {
                    setPhoneModelInput(modelWithSpecs);
                    if (phoneFormError) setPhoneFormError('');
                  }}
                  theme={theme}
                />
              )}

              <input
                type="text"
                placeholder={
                  productCategoryInput === 'Celular'
                    ? 'Modelo del celular * (Ej: iPhone 12 Pro Max 256GB)'
                    : `Nombre o modelo (${productCategoryInput}) *`
                }
                value={phoneModelInput}
                onChange={(e) => {
                  setPhoneModelInput(e.target.value);
                  if (phoneFormError) setPhoneFormError('');
                }}
                style={{ ...baseInputStyle, fontWeight: 700 }}
              />

              <div style={{ display: 'grid', gridTemplateColumns: isOwner && productEntryMode === 'detallado' ? '1fr 1fr' : '1fr', gap: '8px' }}>
                {isOwner && productEntryMode === 'detallado' && (
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="Costo compra (solo Admin)"
                    value={phoneCostInput}
                    onChange={(e) => setPhoneCostInput(formatMoneyInput(e.target.value))}
                    style={baseInputStyle}
                  />
                )}
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Precio de venta * (Ej: 1.390.000)"
                  value={phoneSalePriceInput}
                  onChange={(e) => {
                    setPhoneSalePriceInput(formatMoneyInput(e.target.value));
                    if (phoneFormError) setPhoneFormError('');
                  }}
                  style={{ ...baseInputStyle, fontWeight: 700 }}
                />
              </div>

              {productEntryMode === 'detallado' && (
                <div className="ios-chip-stage" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <input
                      type="text"
                      placeholder="Color (Ej: Negro)"
                      value={phoneColorInput}
                      onChange={(e) => setPhoneColorInput(e.target.value)}
                      style={baseInputStyle}
                    />
                    <input
                      type="text"
                      placeholder="IMEI / Serial (opcional)"
                      value={phoneImeiInput}
                      onChange={(e) => setPhoneImeiInput(e.target.value)}
                      style={baseInputStyle}
                    />
                  </div>

                  <input
                    type="text"
                    placeholder="Estado / Capacidad (Ej: 256GB, Batería 90%, libre)"
                    value={phoneSpecsInput}
                    onChange={(e) => setPhoneSpecsInput(e.target.value)}
                    style={baseInputStyle}
                  />

                  <input
                    type="text"
                    placeholder="Notas adicionales (accesorios, detalles, etc.)"
                    value={phoneNotesInput}
                    onChange={(e) => setPhoneNotesInput(e.target.value)}
                    style={baseInputStyle}
                  />
                </div>
              )}

              <button
                type="submit"
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '12px',
                  border: 'none',
                  backgroundColor: theme.accentGreen,
                  color: '#FFFFFF',
                  fontSize: '14px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                + Agregar producto para vender
              </button>
            </form>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
              {[
                { id: 'disponible', label: 'Disponibles' },
                { id: 'vendido', label: 'Vendidos' },
                { id: 'todos', label: 'Todos' },
              ].map((flt) => {
                const active = phoneFilter === flt.id;
                return (
                  <button
                    key={flt.id}
                    type="button"
                    onClick={() => setPhoneFilter(flt.id)}
                    style={{
                      padding: '8px 4px',
                      borderRadius: '10px',
                      border: active ? `1.5px solid ${theme.accentGreenBright}` : `1px solid ${theme.border}`,
                      backgroundColor: active ? theme.accentGreenSoft : theme.cardSubtle,
                      color: active ? theme.accentGreenText : theme.textSecondary,
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {flt.label}
                  </button>
                );
              })}
            </div>

            {filteredPhones.length === 0 ? (
              <div
                style={{
                  background: theme.card,
                  border: `1px solid ${theme.border}`,
                  borderRadius: '16px',
                  padding: '20px',
                  textAlign: 'center',
                  fontSize: '13px',
                  color: theme.textMuted,
                }}
              >
                No hay productos en esta lista.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
                {filteredPhones.map((ph) => {
                  const isSold = ph.status === 'vendido';
                  return (
                    <div
                      key={ph.id}
                      style={{
                        background: theme.card,
                        border: `1px solid ${isSold ? theme.border : theme.borderStrong}`,
                        borderRadius: '16px',
                        padding: '13px 14px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                            <span
                              style={{
                                fontSize: '10.5px',
                                fontWeight: 800,
                                padding: '2px 7px',
                                borderRadius: '6px',
                                background: theme.accentGreenSoft,
                                color: theme.accentGreenText,
                              }}
                            >
                              {ph.category || 'Celular'}
                            </span>
                            <span style={{ fontSize: '15px', fontWeight: 800 }}>{ph.model}</span>
                          </div>
                          {(ph.color || ph.specs || ph.imei) && (
                            <div style={{ fontSize: '12px', color: theme.textSecondary, marginTop: '2px' }}>
                              {[ph.color, ph.specs, ph.imei ? `IMEI: ${ph.imei}` : ''].filter(Boolean).join(' • ')}
                            </div>
                          )}
                        </div>

                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            padding: '3px 9px',
                            borderRadius: '999px',
                            backgroundColor: isSold ? theme.cardSubtle : theme.accentGreenSoft,
                            color: isSold ? theme.textMuted : theme.accentGreenText,
                          }}
                        >
                          {isSold ? 'Vendido' : 'Disponible'}
                        </span>
                      </div>

                      {ph.notes && (
                        <div style={{ fontSize: '12px', color: theme.textMuted }}>{ph.notes}</div>
                      )}

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
                        <div>
                          <span style={{ fontSize: '11px', color: theme.textMuted }}>Venta: </span>
                          <strong style={{ fontSize: '15px', color: theme.accentGreenText }}>
                            {renderMoney(ph.salePrice)}
                          </strong>
                          {isOwner && Number(ph.costPrice) > 0 && (
                            <span style={{ fontSize: '11px', color: theme.textMuted, marginLeft: '8px' }}>
                              (Compra: {renderMoney(ph.costPrice)})
                            </span>
                          )}
                        </div>

                        <div style={{ display: 'flex', gap: '6px' }}>
                          {!isSold && (
                            <button
                              type="button"
                              onClick={() => openSellPhoneModal(ph)}
                              style={{
                                padding: '7px 12px',
                                borderRadius: '10px',
                                border: 'none',
                                backgroundColor: theme.accentGreen,
                                color: '#FFFFFF',
                                fontSize: '12px',
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              Registrar venta
                            </button>
                          )}
                          {canModifyRecord(ph) && (
                            <button
                              type="button"
                              onClick={() => setPhoneToDelete(ph)}
                              style={{
                                padding: '7px 9px',
                                borderRadius: '10px',
                                border: 'none',
                                backgroundColor: theme.dangerBg,
                                color: theme.danger,
                                fontSize: '12px',
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              ✕
                            </button>
                          )}
                        </div>
                      </div>

                      {isSold && (
                        <div style={{ fontSize: '11px', color: theme.textSecondary }}>
                          Vendido {ph.buyerName ? `a ${ph.buyerName} ` : ''}el {formatDateTimeLabel(ph.soldAt)}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================= PESTAÑA 4: ESTADÍSTICAS (SOLO DUEÑO) ================= */}
        {activeTab === 'estadisticas' && isOwner && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <div>
                <h2 style={{ fontSize: '19px', fontWeight: 800, margin: 0 }}>Estadísticas</h2>
                <div style={{ fontSize: '12px', color: theme.accentGreenText, fontWeight: 700, marginTop: '2px' }}>
                  {periodStats.rangeDescription}
                </div>
              </div>

              <button
                type="button"
                onClick={handleDownloadStatsPDF}
                style={{
                  padding: '8px 12px',
                  borderRadius: '11px',
                  border: 'none',
                  background: theme.iconCircleBg,
                  color: '#FFFFFF',
                  fontSize: '11.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                Descargar PDF
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '5px' }}>
              {[
                { id: 'hoy', label: 'Hoy' },
                { id: 'semana', label: '7 días' },
                { id: 'mes', label: 'Mes' },
                { id: 'todo', label: 'Anual / Todo' },
              ].map((p) => {
                const active = statsPeriod === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setStatsPeriod(p.id)}
                    style={{
                      padding: '8px 6px',
                      borderRadius: '10px',
                      border: active ? `1.5px solid ${theme.accentGreenBright}` : `1px solid ${theme.border}`,
                      backgroundColor: active ? theme.accentGreenSoft : theme.cardSubtle,
                      color: active ? theme.accentGreenText : theme.textSecondary,
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            {/* Tarjetas KPI principales */}
            <section
              style={{
                background: theme.card,
                border: `1px solid ${theme.border}`,
                borderRadius: '18px',
                padding: '15px',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '10px',
              }}
            >
              <div
                style={{
                  backgroundColor: theme.cardSubtle,
                  border: `1px solid ${theme.border}`,
                  borderRadius: '14px',
                  padding: '12px',
                }}
              >
                <div style={{ fontSize: '11px', color: theme.textSecondary, marginBottom: '4px' }}>
                  Ingresos totales
                </div>
                <div style={{ fontSize: '17px', fontWeight: 800, color: theme.success }}>
                  {renderMoney(periodStats.incomeInPeriod)}
                </div>
              </div>

              <div
                style={{
                  backgroundColor: theme.cardSubtle,
                  border: `1px solid ${theme.border}`,
                  borderRadius: '14px',
                  padding: '12px',
                }}
              >
                <div style={{ fontSize: '11px', color: theme.textSecondary, marginBottom: '4px' }}>
                  Saldo pendiente
                </div>
                <div style={{ fontSize: '17px', fontWeight: 800, color: theme.warning }}>
                  {renderMoney(periodStats.pendingInPeriod)}
                </div>
              </div>

              <div
                style={{
                  backgroundColor: theme.cardSubtle,
                  border: `1px solid ${theme.border}`,
                  borderRadius: '14px',
                  padding: '12px',
                }}
              >
                <div style={{ fontSize: '11px', color: theme.textSecondary, marginBottom: '4px' }}>
                  Ventas de productos
                </div>
                <div style={{ fontSize: '17px', fontWeight: 800, color: theme.accentGreenText }}>
                  {renderMoney(periodStats.phoneSalesIncomeInPeriod)}
                </div>
              </div>

              <div
                style={{
                  backgroundColor: theme.cardSubtle,
                  border: `1px solid ${theme.border}`,
                  borderRadius: '14px',
                  padding: '12px',
                }}
              >
                <div style={{ fontSize: '11px', color: theme.textSecondary, marginBottom: '4px' }}>
                  Arreglos recibidos
                </div>
                <div style={{ fontSize: '17px', fontWeight: 800, color: theme.textPrimary }}>
                  {periodStats.repairsCountInPeriod} ({periodStats.deliveredInPeriod} listos)
                </div>
              </div>
            </section>

            {/* Diagrama de barras estilo ArtPay (Ingresos diarios de últimos 7 días) */}
            <section
              style={{
                background: theme.card,
                border: `1px solid ${theme.borderStrong}`,
                borderRadius: '18px',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 800 }}>Ingresos últimos 7 días</div>
                  <div style={{ fontSize: '11px', color: theme.textSecondary }}>
                    Comparativa diaria de arreglos y ventas
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '10.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: theme.accentGreenText, fontWeight: 700 }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '2px', backgroundColor: theme.accentGreenBright, display: 'inline-block' }} />
                    Arreglos
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#34D399', fontWeight: 700 }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '2px', backgroundColor: '#34D399', display: 'inline-block' }} />
                    Ventas
                  </span>
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(7, 1fr)',
                  gap: '6px',
                  alignItems: 'end',
                  height: '145px',
                  paddingTop: '18px',
                  paddingBottom: '4px',
                  borderBottom: `1px solid ${theme.border}`,
                }}
              >
                {periodStats.chartBars.map((bar) => {
                  const repPct = Math.round((bar.repIncome / periodStats.maxBarValue) * 100);
                  const salePct = Math.round((bar.saleIncome / periodStats.maxBarValue) * 100);
                  const isToday = bar.key === currentDayKey;
                  const shortTop =
                    bar.total >= 1000000
                      ? `${(bar.total / 1000000).toFixed(1)}M`
                      : bar.total >= 1000
                      ? `${Math.round(bar.total / 1000)}k`
                      : bar.total > 0
                      ? `${bar.total}`
                      : '';

                  return (
                    <div
                      key={bar.key}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        height: '100%',
                        gap: '4px',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '9.5px',
                          fontWeight: 800,
                          color: isToday ? theme.accentGreenText : theme.textMuted,
                          minHeight: '12px',
                        }}
                      >
                        {hideAmounts && bar.total > 0 ? '••' : shortTop}
                      </span>

                      <div
                        style={{
                          width: '100%',
                          maxWidth: '28px',
                          height: '92px',
                          backgroundColor: theme.cardSubtle,
                          borderRadius: '8px',
                          padding: '2px',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'flex-end',
                          gap: '2px',
                          border: isToday ? `1px solid ${theme.accentGreenBright}` : `1px solid ${theme.border}`,
                        }}
                      >
                        {salePct > 0 && (
                          <div
                            style={{
                              width: '100%',
                              height: `${Math.max(6, salePct)}%`,
                              backgroundColor: '#34D399',
                              borderRadius: '5px',
                              transition: `height 0.4s ${iosEase}`,
                            }}
                          />
                        )}
                        {repPct > 0 && (
                          <div
                            style={{
                              width: '100%',
                              height: `${Math.max(6, repPct)}%`,
                              background: theme.iconCircleBg,
                              borderRadius: '5px',
                              transition: `height 0.4s ${iosEase}`,
                            }}
                          />
                        )}
                      </div>

                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: isToday ? 800 : 600,
                          color: isToday ? theme.accentGreenText : theme.textSecondary,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {bar.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Barra comparativa Arreglos vs Ventas en el período seleccionado */}
              {periodStats.incomeInPeriod > 0 && (() => {
                const repShare = Math.round(
                  (periodStats.repairOnlyIncomeInPeriod / periodStats.incomeInPeriod) * 100
                );
                const saleShare = Math.max(0, 100 - repShare);
                return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: theme.textSecondary }}>
                      <span>Arreglos: <strong>{repShare}%</strong></span>
                      <span>Ventas: <strong>{saleShare}%</strong></span>
                    </div>
                    <div
                      style={{
                        width: '100%',
                        height: '10px',
                        borderRadius: '999px',
                        backgroundColor: theme.cardSubtle,
                        overflow: 'hidden',
                        display: 'flex',
                      }}
                    >
                      <div style={{ width: `${repShare}%`, background: theme.iconCircleBg, height: '100%' }} />
                      <div style={{ width: `${saleShare}%`, backgroundColor: '#34D399', height: '100%' }} />
                    </div>
                  </div>
                );
              })()}
            </section>

            <section
              style={{
                background: theme.card,
                border: `1px solid ${theme.border}`,
                borderRadius: '18px',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div style={{ fontSize: '14px', fontWeight: 700 }}>Arreglos más frecuentes</div>
              {periodStats.topWorks.length === 0 ? (
                <div style={{ fontSize: '12px', color: theme.textMuted }}>
                  Sin arreglos registrados en este período.
                </div>
              ) : (
                periodStats.topWorks.map(([workName, count]) => (
                  <div
                    key={workName}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      backgroundColor: theme.cardSubtle,
                      border: `1px solid ${theme.border}`,
                      borderRadius: '11px',
                      padding: '9px 12px',
                      fontSize: '13px',
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>{workName}</span>
                    <span style={{ fontWeight: 800, color: theme.accentGreenText }}>
                      {count} {count === 1 ? 'equipo' : 'equipos'}
                    </span>
                  </div>
                ))
              )}
            </section>
          </div>
        )}

        {/* ================= PESTAÑA 5: CONFIGURACIÓN ================= */}
        {activeTab === 'config' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '19px', fontWeight: 800, margin: 0 }}>
                {isOwner ? 'Configuración' : 'Apariencia y sesión'}
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab('reparaciones')}
                style={{
                  padding: '8px 12px',
                  borderRadius: '10px',
                  border: `1px solid ${theme.borderStrong}`,
                  backgroundColor: theme.cardSolid,
                  color: theme.textPrimary,
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                ← Inicio
              </button>
            </div>

            {/* 1. Sesión, Usuarios y PIN de 6 dígitos (abierto por defecto) */}
            <CollapsibleSection
              title={isOwner ? 'Trabajador, usuarios y PIN (6 números)' : 'Trabajador / Sesión'}
              subtitle={`Usuario activo: @${sessionUser?.username || ''}`}
              isOpen={openCfgSections.cuenta}
              onToggle={() => toggleCfgSection('cuenta')}
              theme={theme}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: theme.accentGreenText }}>
                    {actorLabel}
                  </div>
                  <div style={{ fontSize: '11.5px', color: theme.textSecondary }}>
                    Usuario: @{sessionUser?.username}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  style={{
                    padding: '9px 13px',
                    borderRadius: '10px',
                    border: `1px solid ${theme.danger}`,
                    backgroundColor: theme.dangerBg,
                    color: theme.danger,
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Cerrar sesión
                </button>
              </div>

              {isOwner && (
                <div
                  style={{
                    borderTop: `1px solid ${theme.border}`,
                    paddingTop: '12px',
                    marginTop: '4px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '9px',
                  }}
                >
                  <div style={{ fontSize: '12px', fontWeight: 800, color: theme.textPrimary }}>
                    Crear usuario nuevo (sincronizado al instante, sin tocar código):
                  </div>

                  <form onSubmit={handleAddAppUser} style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '7px' }}>
                      <input
                        type="text"
                        autoCapitalize="none"
                        autoCorrect="off"
                        placeholder="Usuario (ej: tecnico1)"
                        value={newAppUsername}
                        onChange={(e) => setNewAppUsername(sanitizeUsernameInput(e.target.value))}
                        style={baseInputStyle}
                      />
                      <input
                        type="text"
                        placeholder="Nombre (ej: Carlos)"
                        value={newAppDisplayName}
                        onChange={(e) => setNewAppDisplayName(e.target.value)}
                        style={baseInputStyle}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '7px' }}>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={6}
                        placeholder="PIN 6 números"
                        value={newAppPin}
                        onChange={(e) => setNewAppPin(sanitizeSixDigitPin(e.target.value))}
                        style={{ ...baseInputStyle, fontWeight: 800, letterSpacing: '3px' }}
                      />
                      <select
                        value={newAppRole}
                        onChange={(e) => setNewAppRole(e.target.value)}
                        style={baseInputStyle}
                      >
                        <option value="trabajador">Trabajador</option>
                        <option value="dueno">Administrador</option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      style={{
                        width: '100%',
                        padding: '10px',
                        borderRadius: '10px',
                        border: 'none',
                        backgroundColor: theme.accentGreen,
                        color: '#FFFFFF',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      + Guardar usuario y sincronizar
                    </button>
                  </form>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '2px' }}>
                    {(data.appUsers || INITIAL_APP_USERS).map((u) => (
                      <div
                        key={u.id}
                        style={{
                          backgroundColor: theme.cardSubtle,
                          border: `1px solid ${theme.border}`,
                          borderRadius: '11px',
                          padding: '9px 10px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '6px',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                          <div>
                            <div style={{ fontSize: '12.5px', fontWeight: 800 }}>
                              @{u.username}{' '}
                              <span style={{ fontSize: '11px', color: theme.accentGreenText }}>
                                ({u.role === 'dueno' ? 'Administrador' : 'Trabajador'})
                              </span>
                            </div>
                            <div style={{ fontSize: '11px', color: theme.textSecondary }}>
                              {u.displayName || u.username} • PIN: <strong>{u.pin}</strong>
                              {u.active === false ? ' • Pausado' : ''}
                            </div>
                          </div>

                          <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                            <button
                              type="button"
                              onClick={() => {
                                if (editingUserPinId === u.id) {
                                  setEditingUserPinId(null);
                                  setEditingUserPinVal('');
                                } else {
                                  setEditingUserPinId(u.id);
                                  setEditingUserPinVal(u.pin || '');
                                }
                              }}
                              style={{
                                padding: '5px 8px',
                                borderRadius: '8px',
                                border: `1px solid ${theme.accentGreenBright}`,
                                background: theme.accentGreenSoft,
                                color: theme.accentGreenText,
                                fontSize: '10.5px',
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              PIN
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleAppUserActive(u.id)}
                              style={{
                                padding: '5px 8px',
                                borderRadius: '8px',
                                border: `1px solid ${theme.border}`,
                                backgroundColor: theme.inputBg,
                                color: theme.textSecondary,
                                fontSize: '10.5px',
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              {u.active === false ? 'Activar' : 'Pausar'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteAppUser(u.id)}
                              style={{
                                padding: '5px 8px',
                                borderRadius: '8px',
                                border: 'none',
                                backgroundColor: theme.dangerBg,
                                color: theme.danger,
                                fontSize: '10.5px',
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              ✕
                            </button>
                          </div>
                        </div>

                        {editingUserPinId === u.id && (
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <input
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              maxLength={6}
                              placeholder="Nuevo PIN 6 dígitos"
                              value={editingUserPinVal}
                              onChange={(e) => setEditingUserPinVal(sanitizeSixDigitPin(e.target.value))}
                              style={{ ...baseInputStyle, padding: '7px 9px', fontWeight: 800, letterSpacing: '3px' }}
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveEditedUserPin(u.id)}
                              style={{
                                padding: '7px 11px',
                                borderRadius: '9px',
                                border: 'none',
                                backgroundColor: theme.accentGreen,
                                color: '#FFFFFF',
                                fontSize: '11px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              Guardar PIN
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CollapsibleSection>

            {/* 2. Apariencia (solo en este dispositivo, sin afectar otros dispositivos) */}
            <CollapsibleSection
              title="Apariencia"
              subtitle="Solo este dispositivo • Oscuro, Claro o Sistema"
              isOpen={openCfgSections.apariencia}
              onToggle={() => toggleCfgSection('apariencia')}
              theme={theme}
            >
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                {[
                  { id: 'dark', label: 'Oscuro' },
                  { id: 'light', label: 'Claro' },
                  { id: 'system', label: 'Sistema' },
                ].map((opt) => {
                  const selected = deviceTheme === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDeviceTheme(opt.id)}
                      style={{
                        padding: '10px 8px',
                        borderRadius: '12px',
                        border: selected ? `1.5px solid ${theme.accentGreenBright}` : `1px solid ${theme.border}`,
                        backgroundColor: selected ? theme.accentGreenSoft : theme.cardSubtle,
                        color: selected ? theme.accentGreenText : theme.textPrimary,
                        fontWeight: 700,
                        fontSize: '13px',
                        cursor: 'pointer',
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </CollapsibleSection>

            {isOwner && (
              <>
                {/* Minimizado al inicio: Indicadores del cuadro principal */}
                <CollapsibleSection
                  title="Indicadores del cuadro principal"
                  subtitle="Toca para abrir o minimizar"
                  isOpen={openCfgSections.hero}
                  onToggle={() => toggleCfgSection('hero')}
                  theme={theme}
                >
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div>
                      <label style={{ fontSize: '11px', color: theme.textSecondary, display: 'block', marginBottom: '4px' }}>
                        Cuadro izquierdo
                      </label>
                      <select
                        value={(data.heroSlots && data.heroSlots[0]) || 'pendingBalance'}
                        onChange={(e) =>
                          setData((prev) => ({
                            ...prev,
                            heroSlots: [e.target.value, (prev.heroSlots && prev.heroSlots[1]) || 'deliveredCount'],
                          }))
                        }
                        style={baseInputStyle}
                      >
                        {HERO_KPI_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label style={{ fontSize: '11px', color: theme.textSecondary, display: 'block', marginBottom: '4px' }}>
                        Cuadro derecho
                      </label>
                      <select
                        value={(data.heroSlots && data.heroSlots[1]) || 'deliveredCount'}
                        onChange={(e) =>
                          setData((prev) => ({
                            ...prev,
                            heroSlots: [(prev.heroSlots && prev.heroSlots[0]) || 'pendingBalance', e.target.value],
                          }))
                        }
                        style={baseInputStyle}
                      >
                        {HERO_KPI_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Interruptor para mostrar u ocultar "Elegir predeterminado por marca" */}
                  <div
                    style={{
                      borderTop: `1px solid ${theme.border}`,
                      paddingTop: '10px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '12.5px', fontWeight: 800, color: theme.textPrimary }}>
                        Elegir predeterminado por marca
                      </div>
                      <div style={{ fontSize: '11px', color: theme.textSecondary }}>
                        Mostrar u ocultar el selector de marcas al registrar arreglos, pedidos y productos
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setData((prev) => ({
                          ...prev,
                          showBrandPicker: !prev.showBrandPicker,
                        }))
                      }
                      style={{
                        padding: '7px 12px',
                        borderRadius: '999px',
                        border: `1.5px solid ${data.showBrandPicker ? theme.accentGreenBright : theme.border}`,
                        background: data.showBrandPicker ? theme.accentGreenSoft : theme.inputBg,
                        color: data.showBrandPicker ? theme.accentGreenText : theme.textMuted,
                        fontSize: '11.5px',
                        fontWeight: 800,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {data.showBrandPicker ? 'Visible' : 'Oculto'}
                    </button>
                  </div>

                  {/* Interruptor para mostrar u ocultar "Proveedores predeterminados" en Pedidos */}
                  <div
                    style={{
                      borderTop: `1px solid ${theme.border}`,
                      paddingTop: '10px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '12.5px', fontWeight: 800, color: theme.textPrimary }}>
                        Proveedores predeterminados en Pedidos
                      </div>
                      <div style={{ fontSize: '11px', color: theme.textSecondary }}>
                        Mostrar u ocultar botones rápidos de proveedores al pedir
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setData((prev) => ({
                          ...prev,
                          showSupplierPicker: !prev.showSupplierPicker,
                        }))
                      }
                      style={{
                        padding: '7px 12px',
                        borderRadius: '999px',
                        border: `1.5px solid ${data.showSupplierPicker ? theme.accentGreenBright : theme.border}`,
                        background: data.showSupplierPicker ? theme.accentGreenSoft : theme.inputBg,
                        color: data.showSupplierPicker ? theme.accentGreenText : theme.textMuted,
                        fontSize: '11.5px',
                        fontWeight: 800,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {data.showSupplierPicker ? 'Visible' : 'Oculto'}
                    </button>
                  </div>

                  {/* Categorías de "¿Qué vas a vender?" en Productos */}
                  <div
                    style={{
                      borderTop: `1px solid ${theme.border}`,
                      paddingTop: '10px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '7px',
                    }}
                  >
                    <div style={{ fontSize: '12.5px', fontWeight: 800, color: theme.textPrimary }}>
                      Tipos en "¿Qué vas a vender?" (Productos)
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const val = cfgNewProductCat.trim();
                        if (!val) return;
                        const currentCats = data.productCategories || INITIAL_PRODUCT_CATEGORIES;
                        if (currentCats.some((c) => c.toLowerCase() === val.toLowerCase())) {
                          setCfgNewProductCat('');
                          return;
                        }
                        setData((prev) => ({
                          ...prev,
                          productCategories: [...(prev.productCategories || INITIAL_PRODUCT_CATEGORIES), val],
                        }));
                        setCfgNewProductCat('');
                        showToast(`Categoría "${val}" agregada`);
                      }}
                      style={{ display: 'flex', gap: '7px' }}
                    >
                      <input
                        type="text"
                        placeholder="Ej: Patineta / Consola / Televisor..."
                        value={cfgNewProductCat}
                        onChange={(e) => setCfgNewProductCat(e.target.value)}
                        style={{ ...baseInputStyle, flex: 1 }}
                      />
                      <button
                        type="submit"
                        style={{
                          padding: '9px 12px',
                          borderRadius: '10px',
                          border: 'none',
                          backgroundColor: theme.accentGreen,
                          color: '#FFFFFF',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        + Agregar
                      </button>
                    </form>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                      {(data.productCategories || INITIAL_PRODUCT_CATEGORIES).map((cat) => (
                        <span
                          key={cat}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '4px 9px',
                            borderRadius: '999px',
                            background: theme.accentGreenSoft,
                            color: theme.accentGreenText,
                            fontSize: '11.5px',
                            fontWeight: 700,
                          }}
                        >
                          <span>{cat}</span>
                          <button
                            type="button"
                            onClick={() => {
                              const list = data.productCategories || INITIAL_PRODUCT_CATEGORIES;
                              if (list.length <= 1) return;
                              setData((prev) => ({
                                ...prev,
                                productCategories: list.filter((c) => c !== cat),
                              }));
                            }}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: theme.accentGreenText,
                              cursor: 'pointer',
                              fontSize: '11px',
                              padding: 0,
                            }}
                          >
                            ✕
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </CollapsibleSection>

                {/* Minimizado al inicio: Condición de bandeja y accesorios */}
                <CollapsibleSection
                  title="Condición de bandeja y accesorios"
                  subtitle={`${(data.trayOptions || []).length} opciones • Toca para abrir`}
                  isOpen={openCfgSections.bandejas}
                  onToggle={() => toggleCfgSection('bandejas')}
                  theme={theme}
                >
                  <form onSubmit={handleAddTrayOption} style={{ display: 'flex', gap: '7px' }}>
                    <input
                      type="text"
                      placeholder="Ej: Con cargador / Sin bandeja / Con chip..."
                      value={cfgNewTrayLabel}
                      onChange={(e) => setCfgNewTrayLabel(e.target.value)}
                      style={{ ...baseInputStyle, flex: 1 }}
                    />
                    <button
                      type="submit"
                      style={{
                        padding: '10px 13px',
                        borderRadius: '10px',
                        border: 'none',
                        backgroundColor: theme.accentGreen,
                        color: '#FFFFFF',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      + Agregar
                    </button>
                  </form>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {(data.trayOptions || []).map((tr) => (
                      <span
                        key={tr.id}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          padding: '5px 9px',
                          borderRadius: '999px',
                          background: theme.accentGreenSoft,
                          color: theme.accentGreenText,
                          fontSize: '11.5px',
                          fontWeight: 700,
                        }}
                      >
                        <span>{tr.label}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveTrayOption(tr.id)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: theme.accentGreenText,
                            cursor: 'pointer',
                            fontSize: '11px',
                            padding: 0,
                          }}
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                </CollapsibleSection>

                {/* Minimizado al inicio: Proveedores */}
                <CollapsibleSection
                  title="Proveedores predeterminados"
                  subtitle={`${data.suppliers.length} proveedores • Toca para abrir`}
                  isOpen={openCfgSections.proveedores}
                  onToggle={() => toggleCfgSection('proveedores')}
                  theme={theme}
                >
                  <form onSubmit={handleAddSupplierPreset} style={{ display: 'flex', gap: '7px' }}>
                    <input
                      type="text"
                      placeholder="Ej: Local 57 / Bodega Norte..."
                      value={cfgNewSupplierName}
                      onChange={(e) => setCfgNewSupplierName(e.target.value)}
                      style={{ ...baseInputStyle, flex: 1 }}
                    />
                    <button
                      type="submit"
                      style={{
                        padding: '10px 13px',
                        borderRadius: '10px',
                        border: 'none',
                        backgroundColor: theme.accentGreen,
                        color: '#FFFFFF',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      + Agregar
                    </button>
                  </form>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {data.suppliers.map((sup) => (
                      <span
                        key={sup}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          padding: '5px 9px',
                          borderRadius: '999px',
                          background: theme.accentGreenSoft,
                          color: theme.accentGreenText,
                          fontSize: '11.5px',
                          fontWeight: 700,
                        }}
                      >
                        <span>{sup}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSupplierPreset(sup)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: theme.accentGreenText,
                            cursor: 'pointer',
                            fontSize: '11px',
                            padding: 0,
                          }}
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                </CollapsibleSection>

                {/* Minimizado al inicio: Catálogo y repuestos */}
                <CollapsibleSection
                  title="Catálogo y repuestos"
                  subtitle="Marcas, líneas, modelos y repuestos • Toca para abrir"
                  isOpen={openCfgSections.catalogo}
                  onToggle={() => toggleCfgSection('catalogo')}
                  theme={theme}
                >
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div>
                      <label style={{ fontSize: '11px', color: theme.textSecondary, display: 'block', marginBottom: '4px' }}>
                        Marca
                      </label>
                      <select
                        value={activeCfgBrand?.id || ''}
                        onChange={(e) => {
                          const nextB = data.deviceCatalog.find((b) => b.id === e.target.value);
                          setCfgBrandId(e.target.value);
                          setCfgSeriesId(nextB?.series?.[0]?.id || '');
                        }}
                        style={baseInputStyle}
                      >
                        {data.deviceCatalog.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label style={{ fontSize: '11px', color: theme.textSecondary, display: 'block', marginBottom: '4px' }}>
                        Línea / Número
                      </label>
                      <select
                        value={activeCfgSeries?.id || ''}
                        onChange={(e) => setCfgSeriesId(e.target.value)}
                        style={baseInputStyle}
                      >
                        {(activeCfgBrand?.series || []).map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <form onSubmit={handleAddModelToCatalog} style={{ display: 'flex', gap: '7px' }}>
                    <input
                      type="text"
                      placeholder={`Nuevo modelo en ${activeCfgSeries?.name || 'esta línea'}...`}
                      value={cfgNewModelName}
                      onChange={(e) => setCfgNewModelName(e.target.value)}
                      style={{ ...baseInputStyle, flex: 1 }}
                    />
                    <button
                      type="submit"
                      style={{
                        padding: '10px 13px',
                        borderRadius: '10px',
                        border: 'none',
                        backgroundColor: theme.accentGreen,
                        color: '#FFFFFF',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      + Modelo
                    </button>
                  </form>

                  {activeCfgSeries && (
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '5px',
                        maxHeight: '110px',
                        overflowY: 'auto',
                        backgroundColor: theme.cardSubtle,
                        padding: '8px',
                        borderRadius: '11px',
                        border: `1px solid ${theme.border}`,
                      }}
                    >
                      {activeCfgSeries.models.map((m) => (
                        <span
                          key={m}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '4px 8px',
                            borderRadius: '999px',
                            backgroundColor: theme.inputBg,
                            border: `1px solid ${theme.border}`,
                            fontSize: '11px',
                            fontWeight: 600,
                          }}
                        >
                          <span>{m}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveModelFromCatalog(m)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: theme.danger,
                              cursor: 'pointer',
                              fontSize: '11px',
                              padding: 0,
                            }}
                          >
                            ✕
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  <form
                    onSubmit={handleAddCustomBrandOrSeries}
                    style={{
                      borderTop: `1px solid ${theme.border}`,
                      paddingTop: '10px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '7px',
                    }}
                  >
                    <div style={{ fontSize: '11.5px', fontWeight: 700, color: theme.textSecondary }}>
                      Crear nueva marca o línea:
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '7px' }}>
                      <input
                        type="text"
                        placeholder="Marca (Ej: iPhone / Huawei)"
                        value={cfgNewBrandName}
                        onChange={(e) => setCfgNewBrandName(e.target.value)}
                        style={baseInputStyle}
                      />
                      <input
                        type="text"
                        placeholder="Línea (Ej: Línea 19 / Mate)"
                        value={cfgNewSeriesName}
                        onChange={(e) => setCfgNewSeriesName(e.target.value)}
                        style={baseInputStyle}
                      />
                    </div>
                    <button
                      type="submit"
                      style={{
                        width: '100%',
                        padding: '9px',
                        borderRadius: '10px',
                        border: `1px solid ${theme.accentGreenBright}`,
                        background: theme.accentGreenSoft,
                        color: theme.accentGreenText,
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      + Agregar marca / línea
                    </button>
                  </form>

                  <div
                    style={{
                      borderTop: `1px solid ${theme.border}`,
                      paddingTop: '10px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '7px',
                    }}
                  >
                    <div style={{ fontSize: '11.5px', fontWeight: 700, color: theme.textSecondary }}>
                      Repuestos rápidos en Pedidos ({data.partPresets.length}):
                    </div>
                    <form onSubmit={handleAddPartPreset} style={{ display: 'flex', gap: '7px' }}>
                      <input
                        type="text"
                        placeholder="Ej: Cámara trasera / Flex huella..."
                        value={cfgNewPartName}
                        onChange={(e) => setCfgNewPartName(e.target.value)}
                        style={{ ...baseInputStyle, flex: 1 }}
                      />
                      <button
                        type="submit"
                        style={{
                          padding: '9px 12px',
                          borderRadius: '10px',
                          border: 'none',
                          backgroundColor: theme.accentGreen,
                          color: '#FFFFFF',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        + Repuesto
                      </button>
                    </form>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                      {data.partPresets.map((pt) => (
                        <span
                          key={pt}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '4px 8px',
                            borderRadius: '999px',
                            background: theme.accentGreenSoft,
                            color: theme.accentGreenText,
                            fontSize: '11px',
                            fontWeight: 700,
                          }}
                        >
                          <span>{pt}</span>
                          <button
                            type="button"
                            onClick={() => handleRemovePartPreset(pt)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: theme.accentGreenText,
                              cursor: 'pointer',
                              fontSize: '11px',
                              padding: 0,
                            }}
                          >
                            ✕
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </CollapsibleSection>

                {/* Minimizado al inicio: Datos del taller */}
                <CollapsibleSection
                  title="Datos del taller (factura)"
                  subtitle="Nombre, teléfono y dirección • Toca para abrir"
                  isOpen={openCfgSections.taller}
                  onToggle={() => toggleCfgSection('taller')}
                  theme={theme}
                >
                  <div>
                    <label style={{ fontSize: '11px', color: theme.textSecondary, display: 'block', marginBottom: '6px' }}>
                      Logo del negocio (pantalla de inicio, cabecera e ícono)
                    </label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                      <BrandLogoMark logoSrc={data.shopLogo} size={46} borderRadius="12px" theme={theme} />
                      <label
                        className="ios-tap"
                        style={{
                          padding: '9px 12px',
                          borderRadius: '10px',
                          border: `1.5px solid ${theme.accentGreenBright}`,
                          background: theme.accentGreenSoft,
                          color: theme.accentGreenText,
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Subir imagen del logo
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: 'none' }}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onload = (ev) => {
                              const img = new Image();
                              img.onload = () => {
                                const canvas = document.createElement('canvas');
                                const maxDim = 256;
                                const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
                                canvas.width = Math.round(img.width * scale);
                                canvas.height = Math.round(img.height * scale);
                                const ctx = canvas.getContext('2d');
                                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                                const dataUrl = canvas.toDataURL('image/png', 0.92);
                                setData((prev) => ({ ...prev, shopLogo: dataUrl }));
                                showToast('Logo actualizado y sincronizado');
                              };
                              img.src = String(ev.target?.result || '');
                            };
                            reader.readAsDataURL(file);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: '11px', color: theme.textSecondary, display: 'block', marginBottom: '4px' }}>
                      Nombre del negocio
                    </label>
                    <input
                      type="text"
                      value={data.shopName}
                      onChange={(e) => setData((prev) => ({ ...prev, shopName: e.target.value }))}
                      style={baseInputStyle}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '11px', color: theme.textSecondary, display: 'block', marginBottom: '4px' }}>
                      Encabezado de dueños
                    </label>
                    <input
                      type="text"
                      value={data.ownerName}
                      onChange={(e) => setData((prev) => ({ ...prev, ownerName: e.target.value }))}
                      style={baseInputStyle}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div>
                      <label style={{ fontSize: '11px', color: theme.textSecondary, display: 'block', marginBottom: '4px' }}>
                        Teléfono del taller
                      </label>
                      <input
                        type="text"
                        placeholder="Ej: 300 123 4567"
                        value={data.shopPhone}
                        onChange={(e) => setData((prev) => ({ ...prev, shopPhone: e.target.value }))}
                        style={baseInputStyle}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: theme.textSecondary, display: 'block', marginBottom: '4px' }}>
                        Dirección del taller
                      </label>
                      <input
                        type="text"
                        placeholder="Ej: Cra 45 #..."
                        value={data.shopAddress}
                        onChange={(e) => setData((prev) => ({ ...prev, shopAddress: e.target.value }))}
                        style={baseInputStyle}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div>
                      <label style={{ fontSize: '11px', color: theme.textSecondary, display: 'block', marginBottom: '4px' }}>
                        Instagram / Contacto factura
                      </label>
                      <input
                        type="text"
                        placeholder="Ej: @dubantaller"
                        value={data.shopSocial || ''}
                        onChange={(e) => setData((prev) => ({ ...prev, shopSocial: e.target.value }))}
                        style={baseInputStyle}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: theme.textSecondary, display: 'block', marginBottom: '4px' }}>
                        Info de pago / Cuenta
                      </label>
                      <input
                        type="text"
                        placeholder="Ej: Nequi / Bancolombia..."
                        value={data.shopBankInfo || ''}
                        onChange={(e) => setData((prev) => ({ ...prev, shopBankInfo: e.target.value }))}
                        style={baseInputStyle}
                      />
                    </div>
                  </div>

                  <div style={{ borderTop: `1px solid ${theme.border}`, paddingTop: '10px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                      <div>
                        <div style={{ fontSize: '12.5px', fontWeight: 800, color: theme.accentGreenText }}>
                          Mensaje predeterminado de WhatsApp
                        </div>
                        <div style={{ fontSize: '10.5px', color: theme.textSecondary }}>
                          Escribe el texto que quieras; aunque borres etiquetas, el nombre del cliente y datos del equipo se incluyen automáticamente.
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setData((prev) => ({
                            ...prev,
                            waRepairTemplate: DEFAULT_DATA.waRepairTemplate,
                            waSaleTemplate: DEFAULT_DATA.waSaleTemplate,
                          }));
                          showToast('Mensajes restaurados al predeterminado');
                        }}
                        style={{
                          padding: '5px 9px',
                          borderRadius: '8px',
                          border: `1px solid ${theme.borderStrong}`,
                          background: theme.cardSubtle,
                          color: theme.textSecondary,
                          fontSize: '10.5px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Restaurar
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                      <label style={{ fontSize: '11px', fontWeight: 700, color: theme.textPrimary }}>
                        1. Cuando un equipo está Listo (Taller):
                      </label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                        {[
                          { tag: '{cliente}', label: '+ Cliente' },
                          { tag: '{equipo}', label: '+ Celular' },
                          { tag: '{trabajo}', label: '+ Arreglo' },
                          { tag: '{orden}', label: '+ # Orden' },
                          { tag: '{saldo_texto}', label: '+ Saldo' },
                        ].map((chip) => (
                          <button
                            key={chip.tag}
                            type="button"
                            onClick={() =>
                              setData((prev) => ({
                                ...prev,
                                waRepairTemplate: `${(prev.waRepairTemplate || '').trim()} ${chip.tag}`.trim(),
                              }))
                            }
                            style={{
                              padding: '4px 8px',
                              borderRadius: '999px',
                              border: `1px solid ${theme.accentGreenBright}`,
                              background: theme.accentGreenSoft,
                              color: theme.accentGreenText,
                              fontSize: '10.5px',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            {chip.label}
                          </button>
                        ))}
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Ej: te avisamos que tu equipo ya está listo para recoger."
                        value={data.waRepairTemplate || ''}
                        onChange={(e) => setData((prev) => ({ ...prev, waRepairTemplate: e.target.value }))}
                        style={{ ...baseInputStyle, resize: 'vertical' }}
                      />
                      <div
                        style={{
                          fontSize: '10.5px',
                          color: theme.textSecondary,
                          backgroundColor: theme.cardSubtle,
                          border: `1px solid ${theme.border}`,
                          borderRadius: '9px',
                          padding: '6px 9px',
                        }}
                      >
                        <strong>Vista previa:</strong>{' '}
                        {formatCustomWhatsAppMessage(data.waRepairTemplate, {
                          cliente: 'Carlos Pérez',
                          taller: data.shopName || 'Duban Taller',
                          equipo: 'iPhone 13',
                          trabajo: 'Cambio de pantalla',
                          orden: '1005',
                          saldo_texto: ' Saldo pendiente: $50.000.',
                          resumen_auto: 'Equipo: iPhone 13 - Cambio de pantalla (Orden #1005) • Saldo: $50.000',
                        })}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                      <label style={{ fontSize: '11px', fontWeight: 700, color: theme.textPrimary }}>
                        2. Cuando vendes un producto:
                      </label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                        {[
                          { tag: '{cliente}', label: '+ Cliente' },
                          { tag: '{producto}', label: '+ Producto' },
                          { tag: '{total}', label: '+ Precio' },
                          { tag: '{taller}', label: '+ Taller' },
                        ].map((chip) => (
                          <button
                            key={chip.tag}
                            type="button"
                            onClick={() =>
                              setData((prev) => ({
                                ...prev,
                                waSaleTemplate: `${(prev.waSaleTemplate || '').trim()} ${chip.tag}`.trim(),
                              }))
                            }
                            style={{
                              padding: '4px 8px',
                              borderRadius: '999px',
                              border: `1px solid ${theme.accentGreenBright}`,
                              background: theme.accentGreenSoft,
                              color: theme.accentGreenText,
                              fontSize: '10.5px',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            {chip.label}
                          </button>
                        ))}
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Ej: gracias por tu compra, aquí tienes el comprobante de tu equipo."
                        value={data.waSaleTemplate || ''}
                        onChange={(e) => setData((prev) => ({ ...prev, waSaleTemplate: e.target.value }))}
                        style={{ ...baseInputStyle, resize: 'vertical' }}
                      />
                    </div>
                  </div>
                </CollapsibleSection>

                {/* Minimizado al inicio: Copia de seguridad */}
                <CollapsibleSection
                  title="Copia de seguridad"
                  subtitle={
                    data.lastBackupAt
                      ? `Último: ${formatDateTimeLabel(data.lastBackupAt)}`
                      : 'Exportar o importar JSON • Toca para abrir'
                  }
                  isOpen={openCfgSections.respaldo}
                  onToggle={() => toggleCfgSection('respaldo')}
                  theme={theme}
                >
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={handleExportBackup}
                      style={{
                        padding: '10px',
                        borderRadius: '10px',
                        border: `1.5px solid ${theme.accentGreenBright}`,
                        background: theme.accentGreenSoft,
                        color: theme.accentGreenText,
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Exportar respaldo
                    </button>
                    <button
                      type="button"
                      onClick={() => importInputRef.current?.click()}
                      style={{
                        padding: '10px',
                        borderRadius: '10px',
                        border: `1.5px solid ${theme.accentGreenBright}`,
                        background: theme.accentGreenSoft,
                        color: theme.accentGreenText,
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Importar respaldo
                    </button>
                    <input
                      ref={importInputRef}
                      type="file"
                      accept="application/json"
                      onChange={handleImportBackup}
                      style={{ display: 'none' }}
                    />
                  </div>
                </CollapsibleSection>

                <div style={{ textAlign: 'center', marginTop: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setResetStep(1)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: theme.textMuted,
                      fontSize: '11px',
                      textDecoration: 'underline',
                      cursor: 'pointer',
                    }}
                  >
                    Borrar todos los datos y reiniciar aplicación
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </main>

      {/* ================= MODAL DETALLE COMPLETO AL TOCAR UN PEDIDO ================= */}
      {selectedOrderDetail && (
        <div
          className="ios-backdrop-enter"
          onClick={() => setSelectedOrderDetail(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 72,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '18px',
          }}
        >
          <div
            className="ios-screen-enter"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '380px',
              backgroundColor: theme.cardSolid,
              border: `1.5px solid ${theme.borderStrong}`,
              borderRadius: '22px',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '11px',
              maxHeight: '88dvh',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '16px', fontWeight: 800 }}>Detalle del pedido</span>
              <button
                type="button"
                onClick={() => setSelectedOrderDetail(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: theme.textSecondary,
                  fontSize: '18px',
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>

            <div
              style={{
                backgroundColor: theme.cardSubtle,
                border: `1px solid ${theme.border}`,
                borderRadius: '14px',
                padding: '12px',
                fontSize: '13px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <div>
                <span style={{ color: theme.textMuted }}>Artículo: </span>
                <strong>
                  {selectedOrderDetail.quantity > 1 ? `(${selectedOrderDetail.quantity}x) ` : ''}
                  {selectedOrderDetail.itemName}
                </strong>
              </div>
              {isOwner && (
                <div>
                  <span style={{ color: theme.textMuted }}>Proveedor: </span>
                  <strong>{selectedOrderDetail.supplier || 'Sin proveedor asignado'}</strong>
                </div>
              )}
              <div>
                <span style={{ color: theme.textMuted }}>Cliente / Orden: </span>
                <strong>{selectedOrderDetail.clientRef || 'Stock general del taller'}</strong>
              </div>
              <div>
                <span style={{ color: theme.textMuted }}>Costo total: </span>
                <strong>{renderMoney(selectedOrderDetail.totalCost)}</strong>
              </div>
              {selectedOrderDetail.notes && (
                <div>
                  <span style={{ color: theme.textMuted }}>Notas: </span>
                  <strong>{selectedOrderDetail.notes}</strong>
                </div>
              )}
              <div>
                <span style={{ color: theme.textMuted }}>Fecha registro: </span>
                <strong>{formatDateTimeLabel(selectedOrderDetail.createdAt)}</strong>
              </div>
            </div>

            {Array.isArray(selectedOrderDetail.groupedItems) && selectedOrderDetail.groupedItems.length > 0 && (
              <div
                style={{
                  backgroundColor: theme.cardSubtle,
                  border: `1px solid ${theme.borderStrong}`,
                  borderRadius: '12px',
                  padding: '10px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '5px',
                }}
              >
                <div style={{ fontSize: '11.5px', fontWeight: 800, color: theme.accentGreenText }}>
                  Ítems incluidos en este grupo ({selectedOrderDetail.groupedItems.length}):
                </div>
                {selectedOrderDetail.groupedItems.map((sub, i) => (
                  <div key={sub.id || i} style={{ fontSize: '12px', color: theme.textPrimary }}>
                    {i + 1}. {sub.quantity > 1 ? `${sub.quantity}x ` : ''}
                    {sub.itemName} {sub.clientRef ? `(${sub.clientRef})` : ''}
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '5px' }}>
              {ORDER_STATUSES.map((st) => {
                const isCurrent = selectedOrderDetail.status === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => handleCycleOrderStatus(selectedOrderDetail.id, st.id)}
                    style={{
                      padding: '7px 4px',
                      borderRadius: '8px',
                      border: isCurrent ? `1.5px solid ${st.color}` : `1px solid ${theme.border}`,
                      backgroundColor: isCurrent ? st.bg : theme.inputBg,
                      color: isCurrent ? st.color : theme.textMuted,
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {st.label}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <button
                type="button"
                onClick={() => {
                  const qtyPrefix = Number(selectedOrderDetail.quantity) > 1 ? `${selectedOrderDetail.quantity}x ` : '';
                  const noteExtra = selectedOrderDetail.notes ? ` (${selectedOrderDetail.notes})` : '';
                  copyTextToClipboard(`- ${qtyPrefix}${selectedOrderDetail.itemName}${noteExtra}`, 'Pedido copiado');
                }}
                style={{
                  width: '100%',
                  padding: '11px',
                  borderRadius: '11px',
                  border: `1px solid ${theme.accentGreenBright}`,
                  background: theme.accentGreenSoft,
                  color: theme.accentGreenText,
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Copiar pedido
              </button>

              <button
                type="button"
                onClick={() => {
                  const targetOrd = selectedOrderDetail;
                  setActiveTab('pedidos');
                  setOrdersSubTab('ahora');
                  startEditPurchaseOrder(targetOrd);
                }}
                style={{
                  width: '100%',
                  padding: '11px',
                  borderRadius: '11px',
                  border: 'none',
                  backgroundColor: theme.accentGreen,
                  color: '#FFFFFF',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Editar pedido
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL VISTA PREVIA / COPIADO DE PEDIDOS AGRUPADOS ================= */}
      {groupedOrdersSummaryModal && (
        <div
          className="ios-backdrop-enter"
          onClick={() => setGroupedOrdersSummaryModal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 76,
            backgroundColor: 'rgba(0, 0, 0, 0.82)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '18px',
          }}
        >
          <div
            className="ios-screen-enter"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '380px',
              backgroundColor: theme.cardSolid,
              border: `1.5px solid ${theme.borderStrong}`,
              borderRadius: '22px',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              maxHeight: '88dvh',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '16px', fontWeight: 800 }}>
                Lista agrupada ({groupedOrdersSummaryModal.items.length} pedidos)
              </span>
              <button
                type="button"
                onClick={() => setGroupedOrdersSummaryModal(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: theme.textSecondary,
                  fontSize: '18px',
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>

            <pre
              style={{
                margin: 0,
                whiteSpace: 'pre-wrap',
                backgroundColor: theme.cardSubtle,
                border: `1px solid ${theme.border}`,
                borderRadius: '12px',
                padding: '12px',
                fontSize: '12px',
                color: theme.textPrimary,
                lineHeight: 1.5,
              }}
            >
              {groupedOrdersSummaryModal.formattedText}
            </pre>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <button
                type="button"
                onClick={() => {
                  copyTextToClipboard(
                    groupedOrdersSummaryModal.formattedText,
                    'Lista de pedidos copiada'
                  );
                  setGroupedOrdersSummaryModal(null);
                  setGroupSelectMode(false);
                  setSelectedOrderIdsForGroup([]);
                }}
                style={{
                  padding: '11px',
                  borderRadius: '11px',
                  border: `1px solid ${theme.accentGreenBright}`,
                  background: theme.accentGreenSoft,
                  color: theme.accentGreenText,
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Copiar lista
              </button>

              <button
                type="button"
                onClick={() => {
                  setGroupedOrdersSummaryModal(null);
                  handleBuildGroupedOrders(true);
                }}
                style={{
                  padding: '11px',
                  borderRadius: '11px',
                  border: 'none',
                  backgroundColor: theme.accentGreen,
                  color: '#FFFFFF',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Unir en 1 tarjeta
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= HOJA RÁPIDA AL PULSAR EL BOTÓN "+" GRANDE ================= */}
      {showQuickAddSheet && (
        <div
          className="ios-backdrop-enter"
          onClick={() => setShowQuickAddSheet(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 65,
            backgroundColor: 'rgba(0, 0, 0, 0.75)',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
          }}
        >
          <div
            className="ios-sheet-enter"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '480px',
              backgroundColor: theme.cardSolid,
              borderTop: `1px solid ${theme.borderStrong}`,
              borderRadius: '24px 24px 0 0',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <span style={{ fontSize: '16px', fontWeight: 800 }}>¿Qué deseas registrar?</span>
              <button
                type="button"
                onClick={() => setShowQuickAddSheet(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: theme.textSecondary,
                  fontSize: '18px',
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowQuickAddSheet(false);
                openNewRepairModal();
              }}
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: '14px',
                border: 'none',
                backgroundColor: theme.accentGreen,
                color: '#FFFFFF',
                fontSize: '15px',
                fontWeight: 700,
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              + Arreglo (Entra en estado Recibido)
            </button>

            <button
              type="button"
              onClick={() => {
                setShowQuickAddSheet(false);
                setOrdersSubTab('ahora');
                setActiveTab('pedidos');
              }}
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: '14px',
                border: `1.5px solid ${theme.accentGreenBright}`,
                background: theme.accentGreenSoft,
                color: theme.accentGreenText,
                fontSize: '15px',
                fontWeight: 700,
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              + Realizar pedido (Ahora o AliExpress / China)
            </button>
          </div>
        </div>
      )}

      {/* ================= MODAL VISOR DE PATRÓN ANIMADO ================= */}
      {patternViewerRepair && (
        <div
          className="ios-backdrop-enter"
          onClick={() => setPatternViewerRepair(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 78,
            backgroundColor: 'rgba(0, 0, 0, 0.82)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            className="ios-screen-enter"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '350px',
              backgroundColor: theme.cardSolid,
              border: `1.5px solid ${theme.borderStrong}`,
              borderRadius: '22px',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '15px', fontWeight: 800 }}>
                  Patrón — Orden #{patternViewerRepair.orderNumber}
                </div>
                <div style={{ fontSize: '12px', color: theme.textSecondary }}>
                  {patternViewerRepair.clientName} ({patternViewerRepair.deviceModel})
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPatternViewerRepair(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: theme.textSecondary,
                  fontSize: '18px',
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>

            <PatternPlaybackViewer
              sequence={patternViewerRepair.patternSequence || patternViewerRepair.patternPoints || []}
              theme={theme}
            />

            <button
              type="button"
              onClick={() => setPatternViewerRepair(null)}
              style={{
                width: '100%',
                padding: '11px',
                borderRadius: '12px',
                border: 'none',
                backgroundColor: theme.accentGreen,
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {/* ================= MODAL REGISTRAR VENTA DE PRODUCTO (CON CÉDULA, WHATSAPP Y GARANTÍA) ================= */}
      {phoneToSell && (
        <div
          className="ios-backdrop-enter"
          onClick={() => setPhoneToSell(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 75,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <form
            className="ios-screen-enter"
            onSubmit={handleConfirmSellPhone}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '375px',
              backgroundColor: theme.cardSolid,
              border: `1px solid ${theme.borderStrong}`,
              borderRadius: '20px',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '9px',
              maxHeight: '90dvh',
              overflowY: 'auto',
            }}
          >
            <div style={{ fontSize: '16px', fontWeight: 800 }}>
              Vender {phoneToSell.model}
            </div>
            <input
              type="text"
              placeholder="Nombre del comprador *"
              value={sellBuyerName}
              onChange={(e) => setSellBuyerName(e.target.value)}
              style={baseInputStyle}
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <input
                type="text"
                placeholder="Cédula / NIT"
                value={sellBuyerCedula}
                onChange={(e) => setSellBuyerCedula(e.target.value)}
                style={baseInputStyle}
              />
              <input
                type="tel"
                placeholder="Teléfono / WhatsApp"
                value={sellBuyerPhone}
                onChange={(e) => setSellBuyerPhone(e.target.value)}
                style={baseInputStyle}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.7fr', gap: '8px' }}>
              <input
                type="text"
                placeholder="Forma de pago (Ej: Pago en efectivo)"
                value={sellPaymentMethod}
                onChange={(e) => setSellPaymentMethod(e.target.value)}
                style={baseInputStyle}
              />
              <input
                type="number"
                min="0"
                placeholder="Garantía (meses)"
                value={sellWarrantyMonths}
                onChange={(e) => setSellWarrantyMonths(e.target.value)}
                style={baseInputStyle}
              />
            </div>
            <div>
              <label style={{ fontSize: '11px', color: theme.textSecondary, display: 'block', marginBottom: '4px' }}>
                Precio final de venta
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={sellFinalPrice}
                onChange={(e) => setSellFinalPrice(formatMoneyInput(e.target.value))}
                style={{ ...baseInputStyle, fontWeight: 700 }}
              />
            </div>
            <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
              <button
                type="button"
                onClick={() => setPhoneToSell(null)}
                style={{
                  flex: 1,
                  padding: '11px',
                  borderRadius: '12px',
                  border: `1px solid ${theme.border}`,
                  backgroundColor: theme.cardSubtle,
                  color: theme.textPrimary,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                style={{
                  flex: 1,
                  padding: '11px',
                  borderRadius: '12px',
                  border: 'none',
                  backgroundColor: theme.accentGreen,
                  color: '#FFFFFF',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Confirmar venta
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= MODAL REGISTRAR / EDITAR REPARACIÓN ================= */}
      {showRepairModal && (
        <div
          className="ios-backdrop-enter"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 55,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
          }}
        >
          <form
            className="ios-sheet-enter"
            onSubmit={handleSaveRepair}
            style={{
              width: '100%',
              maxWidth: '480px',
              backgroundColor: theme.cardSolid,
              borderTop: `1px solid ${theme.borderStrong}`,
              borderRadius: '24px 24px 0 0',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              boxSizing: 'border-box',
              maxHeight: '92dvh',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '16px', fontWeight: 800 }}>
                {editingRepairId ? 'Editar reparación' : `Registrar arreglo (Orden #${data.nextOrderNumber})`}
              </span>
              <button
                type="button"
                onClick={() => setShowRepairModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: theme.textSecondary,
                  fontSize: '18px',
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>

            {repError && (
              <div
                style={{
                  backgroundColor: theme.dangerBg,
                  border: `1px solid ${theme.danger}`,
                  color: theme.danger,
                  borderRadius: '10px',
                  padding: '9px 11px',
                  fontSize: '12px',
                  fontWeight: 600,
                }}
              >
                {repError}
              </div>
            )}

            <input
              type="text"
              placeholder="Nombre del cliente *"
              value={repClientName}
              onChange={(e) => setRepClientName(e.target.value)}
              style={baseInputStyle}
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <input
                type="text"
                placeholder="Cédula (opcional)"
                value={repClientCedula}
                onChange={(e) => setRepClientCedula(e.target.value)}
                style={baseInputStyle}
              />
              <input
                type="tel"
                placeholder="Teléfono / WhatsApp"
                value={repClientPhone}
                onChange={(e) => setRepClientPhone(e.target.value)}
                style={baseInputStyle}
              />
            </div>

            <input
              type="text"
              placeholder="Dirección del cliente"
              value={repClientAddress}
              onChange={(e) => setRepClientAddress(e.target.value)}
              style={baseInputStyle}
            />

            {data.showBrandPicker && (
              <HierarchicalCatalogPicker
                catalog={data.deviceCatalog}
                partPresets={[]}
                showPartSelector={false}
                storageTags={false}
                onSelectResult={(pickedModel) => setRepDeviceModel(pickedModel)}
                theme={theme}
              />
            )}

            <input
              type="text"
              placeholder="Celular / Modelo * (o escríbelo directo)"
              value={repDeviceModel}
              onChange={(e) => setRepDeviceModel(e.target.value)}
              style={{ ...baseInputStyle, fontWeight: 700 }}
            />

            <div>
              <div style={{ fontSize: '11px', color: theme.textSecondary, marginBottom: '5px' }}>
                Clave de desbloqueo del celular:
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', marginBottom: '7px' }}>
                {[
                  { id: 'pin', label: 'PIN / Texto' },
                  { id: 'patron', label: 'Patrón' },
                  { id: 'ninguna', label: 'Sin clave' },
                ].map((lt) => {
                  const active = repLockType === lt.id;
                  return (
                    <button
                      key={lt.id}
                      type="button"
                      onClick={() => setRepLockType(lt.id)}
                      style={{
                        padding: '8px 6px',
                        borderRadius: '10px',
                        border: active ? `1.5px solid ${theme.accentGreenBright}` : `1px solid ${theme.border}`,
                        backgroundColor: active ? theme.accentGreenSoft : theme.cardSubtle,
                        color: active ? theme.accentGreenText : theme.textSecondary,
                        fontSize: '11.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {lt.label}
                    </button>
                  );
                })}
              </div>

              {repLockType === 'pin' && (
                <div key="lock-pin-stage" className="ios-chip-stage">
                  <input
                    type="text"
                    placeholder="Escribe el PIN o contraseña (Ej: 1044)"
                    value={repPassword}
                    onChange={(e) => setRepPassword(e.target.value)}
                    style={baseInputStyle}
                  />
                </div>
              )}

              {repLockType === 'patron' && (
                <div key="lock-pattern-stage" className="ios-chip-stage">
                  <PatternPadInput
                    sequence={repPatternSeq}
                    onChange={setRepPatternSeq}
                    theme={theme}
                  />
                </div>
              )}
            </div>

            <input
              type="text"
              placeholder="¿Qué arreglo se va a hacer? (Ej: Cambio de pantalla) *"
              value={repWorkDesc}
              onChange={(e) => setRepWorkDesc(e.target.value)}
              style={baseInputStyle}
            />

            <input
              type="text"
              placeholder="¿Cómo se recibe el celular? (Ej: Pantalla partida, enciende)"
              value={repReceivedState}
              onChange={(e) => setRepReceivedState(e.target.value)}
              style={baseInputStyle}
            />

            <div>
              <div style={{ fontSize: '11px', color: theme.textSecondary, marginBottom: '5px' }}>
                Condición de bandeja / accesorios:
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                {(data.trayOptions || INITIAL_TRAY_OPTIONS).map((opt) => {
                  const selected = repTrayStatus === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setRepTrayStatus(opt.id)}
                      style={{
                        padding: '8px 6px',
                        borderRadius: '10px',
                        border: selected ? `1.5px solid ${theme.accentGreenBright}` : `1px solid ${theme.border}`,
                        backgroundColor: selected ? theme.accentGreenSoft : theme.cardSubtle,
                        color: selected ? theme.accentGreenText : theme.textSecondary,
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <div>
                <label style={{ fontSize: '11px', color: theme.textSecondary, display: 'block', marginBottom: '3px' }}>
                  Valor total
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Ej: 150.000"
                  value={repTotalPrice}
                  onChange={(e) => setRepTotalPrice(formatMoneyInput(e.target.value))}
                  style={{ ...baseInputStyle, fontWeight: 700 }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', color: theme.textSecondary, display: 'block', marginBottom: '3px' }}>
                  Abono inicial
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Ej: 50.000"
                  value={repDeposit}
                  onChange={(e) => setRepDeposit(formatMoneyInput(e.target.value))}
                  style={{ ...baseInputStyle, fontWeight: 700 }}
                />
              </div>
            </div>

            {editingRepairId ? (
              <div>
                <div style={{ fontSize: '11px', color: theme.textSecondary, marginBottom: '5px' }}>
                  Estado del trabajo:
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '5px' }}>
                  {REPAIR_STATUSES.map((st) => {
                    const selected = repStatus === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setRepStatus(st.id)}
                        style={{
                          padding: '7px 4px',
                          borderRadius: '9px',
                          border: selected ? `1.5px solid ${st.color}` : `1px solid ${theme.border}`,
                          backgroundColor: selected ? st.bg : theme.cardSubtle,
                          color: selected ? st.color : theme.textSecondary,
                          fontSize: '11px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {st.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div
                style={{
                  background: theme.accentGreenSoft,
                  border: `1px solid ${theme.borderStrong}`,
                  borderRadius: '10px',
                  padding: '8px 10px',
                  fontSize: '11.5px',
                  color: theme.accentGreenText,
                  fontWeight: 700,
                }}
              >
                Estado inicial: Recibido (luego podrás cambiarlo a En reparación, Listo o Entregado)
              </div>
            )}

            <input
              type="text"
              placeholder="Notas adicionales del trabajo (opcional)"
              value={repNotes}
              onChange={(e) => setRepNotes(e.target.value)}
              style={baseInputStyle}
            />

            <button
              type="submit"
              style={{
                width: '100%',
                padding: '13px',
                borderRadius: '14px',
                border: 'none',
                backgroundColor: theme.accentGreen,
                color: '#FFFFFF',
                fontSize: '14px',
                fontWeight: 700,
                cursor: 'pointer',
                marginTop: '2px',
              }}
            >
              {editingRepairId ? 'Guardar cambios' : 'Guardar en Recibido'}
            </button>
          </form>
        </div>
      )}

      {/* ================= MODAL DETALLE DE REPARACIÓN + VER PATRÓN + REGISTRAR ABONO ================= */}
      {selectedRepairDetail && (() => {
        const rep = selectedRepairDetail;
        const trayMeta = (data.trayOptions || INITIAL_TRAY_OPTIONS).find(
          (t) => t.id === rep.trayStatus
        );
        const total = Number(rep.totalPrice) || 0;
        const paid = Number(rep.deposit) || 0;
        const pending = Math.max(0, total - paid);
        const seq = rep.patternSequence || rep.patternPoints;
        const hasPattern =
          (rep.lockType === 'patron' || rep.passwordType === 'pattern') &&
          Array.isArray(seq) &&
          seq.length > 0;
        const warrantyDaysLeft = getRemainingWarrantyDays(rep);

        return (
          <div
            className="ios-backdrop-enter"
            onClick={() => setSelectedRepairDetail(null)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 60,
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '18px',
            }}
          >
            <div
              className="ios-screen-enter"
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '390px',
                backgroundColor: theme.cardSolid,
                border: `1px solid ${theme.borderStrong}`,
                borderRadius: '22px',
                padding: '18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '11px',
                maxHeight: '90dvh',
                overflowY: 'auto',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '16px', fontWeight: 800 }}>
                  Orden #{rep.orderNumber} — {rep.clientName}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedRepairDetail(null)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: theme.textSecondary,
                    fontSize: '18px',
                    cursor: 'pointer',
                  }}
                >
                  ✕
                </button>
              </div>

              <div
                style={{
                  backgroundColor: theme.cardSubtle,
                  border: `1px solid ${theme.border}`,
                  borderRadius: '14px',
                  padding: '12px',
                  fontSize: '12.5px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                <div><span style={{ color: theme.textMuted }}>Equipo:</span> <strong>{rep.deviceModel}</strong></div>
                <div><span style={{ color: theme.textMuted }}>Arreglo:</span> <strong>{rep.workDescription}</strong></div>
                {rep.receivedState && (
                  <div><span style={{ color: theme.textMuted }}>Cómo se recibió:</span> <strong>{rep.receivedState}</strong></div>
                )}
                <div><span style={{ color: theme.textMuted }}>Bandeja / Accesorios:</span> <strong>{trayMeta?.label || 'Con bandeja SIM'}</strong></div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                  <div>
                    <span style={{ color: theme.textMuted }}>Clave / Patrón:</span>{' '}
                    <strong>{getLockSummaryLabel(rep)}</strong>
                  </div>
                  {hasPattern && (
                    <button
                      type="button"
                      onClick={() => setPatternViewerRepair({ ...rep, patternSequence: seq })}
                      style={{
                        padding: '5px 10px',
                        borderRadius: '8px',
                        border: `1px solid ${theme.accentGreenBright}`,
                        background: theme.accentGreenSoft,
                        color: theme.accentGreenText,
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Ver patrón
                    </button>
                  )}
                </div>

                {rep.clientPhone && (
                  <div><span style={{ color: theme.textMuted }}>Teléfono:</span> <strong>{rep.clientPhone}</strong></div>
                )}
                {rep.clientAddress && (
                  <div><span style={{ color: theme.textMuted }}>Dirección:</span> <strong>{rep.clientAddress}</strong></div>
                )}
                {rep.notes && (
                  <div><span style={{ color: theme.textMuted }}>Notas:</span> <strong>{rep.notes}</strong></div>
                )}
                <div><span style={{ color: theme.textMuted }}>Ingreso:</span> <strong>{formatDateTimeLabel(rep.createdAt)}</strong></div>
                {rep.createdBy && (
                  <div><span style={{ color: theme.textMuted }}>Registrado por:</span> <strong>{rep.createdBy}</strong></div>
                )}
                {warrantyDaysLeft !== null && (
                  <div>
                    <span style={{ color: theme.textMuted }}>Garantía:</span>{' '}
                    <strong style={{ color: theme.accentGreenText }}>
                      Quedan {warrantyDaysLeft} días (se borra automáticamente a los 20 días)
                    </strong>
                  </div>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '5px' }}>
                {REPAIR_STATUSES.map((st) => {
                  const active = rep.status === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => handleUpdateRepairStatus(rep.id, st.id)}
                      style={{
                        padding: '7px 4px',
                        borderRadius: '9px',
                        border: active ? `1.5px solid ${st.color}` : `1px solid ${theme.border}`,
                        backgroundColor: active ? st.bg : theme.cardSubtle,
                        color: active ? st.color : theme.textMuted,
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {st.label}
                    </button>
                  );
                })}
              </div>

              {pending > 0 && (
                <form
                  onSubmit={handleAddRepairPayment}
                  style={{
                    backgroundColor: theme.cardSubtle,
                    border: `1px solid ${theme.accentGreenBright}`,
                    borderRadius: '13px',
                    padding: '10px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '7px',
                  }}
                >
                  <div style={{ fontSize: '12px', fontWeight: 700, color: theme.accentGreenText }}>
                    Registrar abono (Saldo pendiente: {formatMoney(pending)})
                  </div>
                  <div style={{ display: 'flex', gap: '7px' }}>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder={`Máx. ${formatMoney(pending)}`}
                      value={extraDepositInput}
                      onChange={(e) => setExtraDepositInput(formatMoneyInput(e.target.value))}
                      style={{ ...baseInputStyle, flex: 1 }}
                    />
                    <button
                      type="submit"
                      style={{
                        padding: '9px 13px',
                        borderRadius: '10px',
                        border: 'none',
                        backgroundColor: theme.accentGreen,
                        color: '#FFFFFF',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Abonar
                    </button>
                  </div>
                </form>
              )}

              {(() => {
                const detailWaUrl = buildWhatsAppLink(
                  rep.clientPhone,
                  rep.status === 'listo'
                    ? `Hola ${rep.clientName}, te escribimos de ${data.shopName || 'Duban Taller'}. Tu ${rep.deviceModel} (${rep.workDescription}) ya está LISTO para entregar.${pending > 0 ? ` Saldo pendiente: ${formatMoney(pending)}.` : ''}`
                    : `Hola ${rep.clientName}, te escribimos de ${data.shopName || 'Duban Taller'} sobre tu ${rep.deviceModel} (Orden #${rep.orderNumber}).`
                );
                return detailWaUrl ? (
                  <a
                    href={detailWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: '10px',
                      borderRadius: '11px',
                      border: '1px solid rgba(37, 211, 102, 0.55)',
                      backgroundColor: 'rgba(37, 211, 102, 0.16)',
                      color: '#25D366',
                      fontSize: '12.5px',
                      fontWeight: 800,
                      textAlign: 'center',
                      textDecoration: 'none',
                      display: 'block',
                    }}
                  >
                    {rep.status === 'listo'
                      ? 'Escribir por WhatsApp (Equipo listo)'
                      : 'Abrir chat de WhatsApp del cliente'}
                  </a>
                ) : null;
              })()}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => handleCopyRepairInfo(rep)}
                  style={{
                    padding: '10px',
                    borderRadius: '11px',
                    border: `1px solid ${theme.accentGreenBright}`,
                    background: theme.accentGreenSoft,
                    color: theme.accentGreenText,
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Copiar datos
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRepairDetail(null);
                    setInvoiceRepair(rep);
                  }}
                  style={{
                    padding: '10px',
                    borderRadius: '11px',
                    border: 'none',
                    backgroundColor: theme.accentGreen,
                    color: '#FFFFFF',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Ver Factura
                </button>
              </div>

              {canModifyRecord(rep) && (
                <button
                  type="button"
                  onClick={() => setRepairToDelete(rep)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: theme.danger,
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    paddingTop: '2px',
                  }}
                >
                  Eliminar este registro
                </button>
              )}
            </div>
          </div>
        );
      })()}

      {/* ================= VISTA FACTURA ESTILO JUAN ASOYA (REPARACIÓN) ================= */}
      {invoiceRepair && (() => {
        const rep = invoiceRepair;
        const trayMeta = (data.trayOptions || INITIAL_TRAY_OPTIONS).find(
          (t) => t.id === rep.trayStatus
        );
        const total = Number(rep.totalPrice) || 0;
        const paid = Number(rep.deposit) || 0;
        const pending = Math.max(0, total - paid);

        return (
          <div
            id="dubante-invoice-sheet"
            className="ios-screen-enter"
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 80,
              backgroundColor: theme.bg,
              color: theme.textPrimary,
              overflowY: 'auto',
              paddingTop: 'calc(24px + env(safe-area-inset-top))',
              paddingRight: '14px',
              paddingBottom: '36px',
              paddingLeft: '14px',
            }}
          >
            <div style={{ maxWidth: '500px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="no-print-btn" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setInvoiceRepair(null)}
                  style={{
                    padding: '9px 13px',
                    borderRadius: '11px',
                    border: `1px solid ${theme.borderStrong}`,
                    backgroundColor: theme.cardSolid,
                    color: theme.textPrimary,
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  ← Volver
                </button>

                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    style={{
                      padding: '9px 12px',
                      borderRadius: '11px',
                      border: `1px solid ${theme.accentGreenBright}`,
                      background: theme.accentGreenSoft,
                      color: theme.accentGreenText,
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Imprimir
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadInvoicePDF(rep)}
                    style={{
                      padding: '9px 13px',
                      borderRadius: '11px',
                      border: 'none',
                      backgroundColor: theme.accentGreen,
                      color: '#FFFFFF',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Compartir / PDF
                  </button>
                </div>
              </div>

              {/* Hoja blanca profesional estilo Juan Asoya */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  color: '#0F172A',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  boxShadow: '0 16px 38px rgba(0, 0, 0, 0.35)',
                  border: '1px solid #CBD5E1',
                }}
              >
                {/* Encabezado oscuro geométrico */}
                <div
                  style={{
                    background:
                      'repeating-linear-gradient(135deg, #0B1118 0px, #0B1118 14px, #16202C 14px, #16202C 15px)',
                    color: '#FFFFFF',
                    padding: '20px 18px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <BrandLogoMark logoSrc={data.shopLogo} size={46} borderRadius="11px" theme={theme} />
                    <div style={{ fontSize: '13px', fontWeight: 800, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                      {data.shopName || 'DUBAN TALLER'}
                    </div>
                    <div style={{ fontSize: '10px', color: '#CBD5E1' }}>
                      Venta, Reparación y Mantenimiento
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '24px', fontWeight: 900, letterSpacing: '1px' }}>FACTURA</div>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#E2E8F0', marginTop: '4px' }}>
                      Orden N° {String(rep.orderNumber).padStart(6, '0')}
                    </div>
                    <div style={{ fontSize: '10px', color: '#CBD5E1', marginTop: '2px' }}>
                      Fecha: {formatDateTimeLabel(rep.createdAt)}
                    </div>
                    {(data.shopAddress || data.shopPhone) && (
                      <div style={{ fontSize: '9.5px', color: '#94A3B8', marginTop: '3px' }}>
                        {data.shopAddress} {data.shopPhone ? `• ${data.shopPhone}` : ''}
                      </div>
                    )}
                  </div>
                </div>

                {/* Cuerpo factura */}
                <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div>
                    <div style={{ fontSize: '11.5px', fontWeight: 800, letterSpacing: '0.4px', marginBottom: '6px' }}>
                      INFORMACIÓN DEL CLIENTE
                    </div>
                    <div style={{ fontSize: '12px', lineHeight: 1.55, color: '#1E293B' }}>
                      <div><strong>NOMBRE:</strong> {rep.clientName}</div>
                      {rep.clientCedula && <div><strong>CÉDULA:</strong> {rep.clientCedula}</div>}
                      {rep.clientPhone && <div><strong>NÚMERO:</strong> {rep.clientPhone}</div>}
                      {rep.clientAddress && <div><strong>DIRECCIÓN:</strong> {rep.clientAddress}</div>}
                    </div>
                  </div>

                  {/* Tabla estilo Juan Asoya */}
                  <div style={{ border: '1px solid #CBD5E1', borderRadius: '8px', overflow: 'hidden' }}>
                    <div
                      style={{
                        backgroundColor: '#0F172A',
                        color: '#FFFFFF',
                        display: 'grid',
                        gridTemplateColumns: '1.8fr 1fr 0.9fr',
                        padding: '8px 10px',
                        fontSize: '10.5px',
                        fontWeight: 800,
                      }}
                    >
                      <span>DESCRIPCIÓN</span>
                      <span>DETALLE</span>
                      <span style={{ textAlign: 'right' }}>TOTAL</span>
                    </div>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1.8fr 1fr 0.9fr',
                        padding: '9px 10px',
                        fontSize: '11.5px',
                        borderBottom: '1px solid #E2E8F0',
                        alignItems: 'center',
                      }}
                    >
                      <span><strong>{rep.deviceModel}</strong> — {rep.workDescription}</span>
                      <span style={{ color: '#475569' }}>{trayMeta?.label || 'Con bandeja'}</span>
                      <span style={{ textAlign: 'right', fontWeight: 700 }}>{formatMoney(total)}</span>
                    </div>
                    {rep.receivedState && (
                      <div style={{ padding: '7px 10px', fontSize: '11px', color: '#475569', backgroundColor: '#F8FAFC' }}>
                        <strong>Estado al recibir:</strong> {rep.receivedState}
                      </div>
                    )}
                  </div>

                  {/* Totales */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '5px' }}>
                    <div style={{ fontSize: '12px', color: '#334155' }}>
                      Abonado: <strong>{formatMoney(paid)}</strong>
                    </div>
                    <div
                      style={{
                        backgroundColor: '#0F172A',
                        color: '#FFFFFF',
                        padding: '8px 14px',
                        borderRadius: '6px',
                        fontSize: '13px',
                        fontWeight: 800,
                        display: 'flex',
                        gap: '16px',
                      }}
                    >
                      <span>{pending > 0 ? 'SALDO PENDIENTE' : 'TOTAL PAGADO'}</span>
                      <span>{formatMoney(pending > 0 ? pending : paid)}</span>
                    </div>
                  </div>

                  {/* Políticas de Garantía completas */}
                  <div style={{ borderTop: '1px solid #CBD5E1', paddingTop: '10px', fontSize: '10.5px', color: '#334155', lineHeight: 1.45 }}>
                    <div style={{ fontWeight: 800, color: '#0F172A', marginBottom: '4px' }}>CONDICIONES DE GARANTÍA</div>
                    <p style={{ margin: '0 0 6px' }}>
                      El servicio cuenta con una garantía de <strong>20 días</strong> a partir de la fecha de entrega. La garantía cubre únicamente fallas atribuibles al trabajo realizado o defectos de fábrica del repuesto instalado.
                    </p>
                    <div style={{ fontWeight: 800, color: '#0F172A', marginBottom: '3px' }}>
                      La garantía NO aplica en los siguientes casos:
                    </div>
                    <ul style={{ margin: '0 0 8px', paddingLeft: '16px' }}>
                      {INVOICE_WARRANTY_NO_CASES.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                    <div style={{ fontSize: '10px', color: '#0F172A' }}>
                      <strong>DECLARACIÓN:</strong> Con mi firma certifico que recibí el equipo descrito en buen estado, con sus respectivos accesorios (si aplica), y acepto las condiciones establecidas en este documento.
                    </div>
                  </div>

                  {/* Bloque Contacto / Pago / Firma */}
                  <div
                    style={{
                      borderTop: '1px solid #E2E8F0',
                      paddingTop: '10px',
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '10px',
                      fontSize: '10px',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 800 }}>CONTACTO Y PAGO</div>
                      <div>{data.shopSocial || data.shopPhone || 'Duban Taller'}</div>
                      <div>{data.shopBankInfo || 'Efectivo / Transferencia'}</div>
                    </div>
                    <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                      <div style={{ borderTop: '1px solid #0F172A', paddingTop: '4px', fontWeight: 800 }}>
                        FIRMA {data.shopName || 'DUBAN TALLER'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Franja inferior geométrica */}
                <div
                  style={{
                    height: '18px',
                    background:
                      'repeating-linear-gradient(135deg, #0B1118 0px, #0B1118 14px, #1E293B 14px, #1E293B 15px)',
                  }}
                />
              </div>
            </div>
          </div>
        );
      })()}

      {/* ================= MODAL DETALLE DE VENTA DE PRODUCTO ================= */}
      {selectedSaleDetail && (
        <div
          className="ios-backdrop-enter"
          onClick={() => setSelectedSaleDetail(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 74,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '18px',
          }}
        >
          <div
            className="ios-screen-enter"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '380px',
              backgroundColor: theme.cardSolid,
              border: `1.5px solid ${theme.borderStrong}`,
              borderRadius: '22px',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '11px',
              maxHeight: '88dvh',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '16px', fontWeight: 800 }}>Detalle de venta</span>
              <button
                type="button"
                onClick={() => setSelectedSaleDetail(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: theme.textSecondary,
                  fontSize: '18px',
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>

            <div
              style={{
                backgroundColor: theme.cardSubtle,
                border: `1px solid ${theme.border}`,
                borderRadius: '14px',
                padding: '12px',
                fontSize: '13px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <div>
                <span style={{ color: theme.textMuted }}>Tipo: </span>
                <strong>{selectedSaleDetail.category || 'Producto'}</strong>
              </div>
              <div>
                <span style={{ color: theme.textMuted }}>Producto / Modelo: </span>
                <strong>{selectedSaleDetail.model}</strong>
              </div>
              {selectedSaleDetail.specs && (
                <div>
                  <span style={{ color: theme.textMuted }}>Detalles: </span>
                  <strong>{selectedSaleDetail.specs}</strong>
                </div>
              )}
              <div>
                <span style={{ color: theme.textMuted }}>Comprador: </span>
                <strong>{selectedSaleDetail.buyerName || 'Cliente mostrador'}</strong>
              </div>
              {selectedSaleDetail.buyerCedula && (
                <div>
                  <span style={{ color: theme.textMuted }}>Cédula / NIT: </span>
                  <strong>{selectedSaleDetail.buyerCedula}</strong>
                </div>
              )}
              {selectedSaleDetail.buyerPhone && (
                <div>
                  <span style={{ color: theme.textMuted }}>Teléfono: </span>
                  <strong>{selectedSaleDetail.buyerPhone}</strong>
                </div>
              )}
              <div>
                <span style={{ color: theme.textMuted }}>Valor vendido: </span>
                <strong style={{ color: theme.success }}>{renderMoney(selectedSaleDetail.salePrice)}</strong>
              </div>
              <div>
                <span style={{ color: theme.textMuted }}>Fecha de venta: </span>
                <strong>{formatDateTimeLabel(selectedSaleDetail.soldAt)}</strong>
              </div>
              {selectedSaleDetail.soldBy && (
                <div>
                  <span style={{ color: theme.textMuted }}>Registrado por: </span>
                  <strong>{selectedSaleDetail.soldBy}</strong>
                </div>
              )}
            </div>

            {(() => {
              const saleWaMsg = formatCustomWhatsAppMessage(
                data.waSaleTemplate || DEFAULT_DATA.waSaleTemplate,
                {
                  cliente: selectedSaleDetail.buyerName || 'Cliente',
                  producto: selectedSaleDetail.model,
                  total: formatMoney(selectedSaleDetail.salePrice),
                  taller: data.shopName || 'Duban Taller',
                }
              );
              const saleWaLink = buildWhatsAppLink(selectedSaleDetail.buyerPhone, saleWaMsg);
              return saleWaLink ? (
                <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '7px' }}>
                  <a
                    href={saleWaLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      padding: '10px 8px',
                      borderRadius: '11px',
                      border: '1px solid rgba(37, 211, 102, 0.55)',
                      backgroundColor: 'rgba(37, 211, 102, 0.16)',
                      color: '#25D366',
                      fontSize: '12px',
                      fontWeight: 800,
                      textAlign: 'center',
                      textDecoration: 'none',
                    }}
                  >
                    WhatsApp comprador
                  </a>
                  <button
                    type="button"
                    onClick={() => handleDownloadSaleInvoicePDF(selectedSaleDetail)}
                    style={{
                      padding: '10px 8px',
                      borderRadius: '11px',
                      border: '1px solid rgba(37, 211, 102, 0.45)',
                      backgroundColor: theme.cardSubtle,
                      color: '#25D366',
                      fontSize: '12px',
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    Enviar factura PDF
                  </button>
                </div>
              ) : null;
            })()}

            <div style={{ display: 'grid', gridTemplateColumns: canModifyRecord(selectedSaleDetail) ? '1fr 1fr' : '1fr', gap: '8px' }}>
              <button
                type="button"
                onClick={() => {
                  const target = selectedSaleDetail;
                  setSelectedSaleDetail(null);
                  setInvoiceSale(target);
                }}
                style={{
                  padding: '11px',
                  borderRadius: '11px',
                  border: 'none',
                  backgroundColor: theme.accentGreen,
                  color: '#FFFFFF',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Generar Factura / PDF
              </button>

              {canModifyRecord(selectedSaleDetail) && (
                <button
                  type="button"
                  onClick={() => openEditSaleModal(selectedSaleDetail)}
                  style={{
                    padding: '11px',
                    borderRadius: '11px',
                    border: `1px solid ${theme.accentGreenBright}`,
                    background: theme.accentGreenSoft,
                    color: theme.accentGreenText,
                    fontSize: '12.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Editar venta
                </button>
              )}
            </div>

            {canModifyRecord(selectedSaleDetail) && (
              <button
                type="button"
                onClick={() => setSaleToDelete(selectedSaleDetail)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: theme.danger,
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  paddingTop: '2px',
                }}
              >
                Eliminar esta venta
              </button>
            )}
          </div>
        </div>
      )}

      {/* ================= MODAL EDITAR VENTA DE PRODUCTO ================= */}
      {editingSaleId && (
        <div
          className="ios-backdrop-enter"
          onClick={() => setEditingSaleId(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 78,
            backgroundColor: 'rgba(0, 0, 0, 0.82)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '18px',
          }}
        >
          <form
            className="ios-screen-enter"
            onSubmit={handleSaveEditedSale}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '370px',
              backgroundColor: theme.cardSolid,
              border: `1.5px solid ${theme.borderStrong}`,
              borderRadius: '22px',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '16px', fontWeight: 800 }}>Editar venta</span>
              <button
                type="button"
                onClick={() => setEditingSaleId(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: theme.textSecondary,
                  fontSize: '18px',
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>

            <select
              value={editSaleCategory}
              onChange={(e) => setEditSaleCategory(e.target.value)}
              style={baseInputStyle}
            >
              {(data.productCategories || INITIAL_PRODUCT_CATEGORIES).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <input
              type="text"
              placeholder="Producto / Modelo *"
              value={editSaleModel}
              onChange={(e) => setEditSaleModel(e.target.value)}
              style={{ ...baseInputStyle, fontWeight: 700 }}
            />

            <input
              type="text"
              placeholder="Detalles / Especificaciones"
              value={editSaleSpecs}
              onChange={(e) => setEditSaleSpecs(e.target.value)}
              style={baseInputStyle}
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <input
                type="text"
                placeholder="Comprador"
                value={editSaleBuyer}
                onChange={(e) => setEditSaleBuyer(e.target.value)}
                style={baseInputStyle}
              />
              <input
                type="tel"
                placeholder="Teléfono comprador"
                value={editSaleBuyerPhone}
                onChange={(e) => setEditSaleBuyerPhone(e.target.value)}
                style={baseInputStyle}
              />
            </div>

            <input
              type="text"
              inputMode="numeric"
              placeholder="Valor de venta *"
              value={editSalePrice}
              onChange={(e) => setEditSalePrice(formatMoneyInput(e.target.value))}
              style={{ ...baseInputStyle, fontWeight: 700 }}
            />

            <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
              <button
                type="button"
                onClick={() => setEditingSaleId(null)}
                style={{
                  flex: 1,
                  padding: '11px',
                  borderRadius: '12px',
                  border: `1px solid ${theme.border}`,
                  backgroundColor: theme.cardSubtle,
                  color: theme.textPrimary,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                style={{
                  flex: 1,
                  padding: '11px',
                  borderRadius: '12px',
                  border: 'none',
                  backgroundColor: theme.accentGreen,
                  color: '#FFFFFF',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Guardar cambios
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= VISTA FACTURA ESTILO JUAN ASOYA (VENTA PRODUCTO) ================= */}
      {invoiceSale && (() => {
        const priceVal = Number(invoiceSale.salePrice) || 0;
        const docNum = invoiceSale.orderNumber || String(invoiceSale.id || '').slice(-4);
        const wMonths = invoiceSale.warrantyMonths || '1';
        return (
          <div
            id="dubante-invoice-sheet"
            className="ios-screen-enter"
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 82,
              backgroundColor: theme.bg,
              color: theme.textPrimary,
              overflowY: 'auto',
              paddingTop: 'calc(24px + env(safe-area-inset-top))',
              paddingRight: '14px',
              paddingBottom: '36px',
              paddingLeft: '14px',
            }}
          >
            <div style={{ maxWidth: '500px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="no-print-btn" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setInvoiceSale(null)}
                  style={{
                    padding: '9px 13px',
                    borderRadius: '11px',
                    border: `1px solid ${theme.borderStrong}`,
                    backgroundColor: theme.cardSolid,
                    color: theme.textPrimary,
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  ← Volver
                </button>

                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    style={{
                      padding: '9px 12px',
                      borderRadius: '11px',
                      border: `1px solid ${theme.accentGreenBright}`,
                      background: theme.accentGreenSoft,
                      color: theme.accentGreenText,
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Imprimir
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadSaleInvoicePDF(invoiceSale)}
                    style={{
                      padding: '9px 13px',
                      borderRadius: '11px',
                      border: 'none',
                      backgroundColor: theme.accentGreen,
                      color: '#FFFFFF',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Compartir / PDF
                  </button>
                </div>
              </div>

              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  color: '#0F172A',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  boxShadow: '0 16px 38px rgba(0, 0, 0, 0.35)',
                  border: '1px solid #CBD5E1',
                }}
              >
                <div
                  style={{
                    background:
                      'repeating-linear-gradient(135deg, #0B1118 0px, #0B1118 14px, #16202C 14px, #16202C 15px)',
                    color: '#FFFFFF',
                    padding: '20px 18px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <BrandLogoMark logoSrc={data.shopLogo} size={46} borderRadius="11px" theme={theme} />
                    <div style={{ fontSize: '13px', fontWeight: 800, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                      {data.shopName || 'DUBAN TALLER'}
                    </div>
                    <div style={{ fontSize: '10px', color: '#CBD5E1' }}>
                      Venta, Reparación y Mantenimiento Dispositivos Electrónicos
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '24px', fontWeight: 900, letterSpacing: '1px' }}>FACTURA</div>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#E2E8F0', marginTop: '4px' }}>
                      Factura N° {String(docNum).padStart(6, '0')}
                    </div>
                    <div style={{ fontSize: '10px', color: '#CBD5E1', marginTop: '2px' }}>
                      Fecha: {formatDateTimeLabel(invoiceSale.soldAt)}
                    </div>
                    {(data.shopAddress || data.shopPhone) && (
                      <div style={{ fontSize: '9.5px', color: '#94A3B8', marginTop: '3px' }}>
                        {data.shopAddress} {data.shopPhone ? `• ${data.shopPhone}` : ''}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '13px' }}>
                  <div>
                    <div style={{ fontSize: '11.5px', fontWeight: 800, letterSpacing: '0.4px', marginBottom: '6px' }}>
                      DATOS DEL CLIENTE
                    </div>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: invoiceSale.buyerCedula ? '1.3fr 1fr' : '1fr',
                        border: '1px solid #CBD5E1',
                        borderRadius: '6px',
                        padding: '8px 10px',
                        fontSize: '11.5px',
                        gap: '6px',
                      }}
                    >
                      <div><strong>Nombre:</strong> {invoiceSale.buyerName || 'Cliente mostrador'}</div>
                      {invoiceSale.buyerCedula && <div><strong>Cédula:</strong> {invoiceSale.buyerCedula}</div>}
                      {invoiceSale.buyerPhone && <div><strong>Teléfono:</strong> {invoiceSale.buyerPhone}</div>}
                    </div>
                  </div>

                  <div style={{ border: '1px solid #CBD5E1', borderRadius: '8px', overflow: 'hidden' }}>
                    <div
                      style={{
                        backgroundColor: '#0F172A',
                        color: '#FFFFFF',
                        display: 'grid',
                        gridTemplateColumns: '1.8fr 1fr 0.9fr',
                        padding: '8px 10px',
                        fontSize: '10.5px',
                        fontWeight: 800,
                      }}
                    >
                      <span>EQUIPO / PRODUCTO</span>
                      <span>IMEI / CAT.</span>
                      <span style={{ textAlign: 'right' }}>TOTAL</span>
                    </div>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1.8fr 1fr 0.9fr',
                        padding: '9px 10px',
                        fontSize: '11.5px',
                        alignItems: 'center',
                      }}
                    >
                      <span>
                        <strong>{invoiceSale.model}</strong>
                        {invoiceSale.color ? ` / ${invoiceSale.color}` : ''}
                        {invoiceSale.specs ? ` / ${invoiceSale.specs}` : ''}
                      </span>
                      <span style={{ color: '#475569' }}>
                        {invoiceSale.imei ? `IMEI: ${invoiceSale.imei}` : invoiceSale.category || 'Producto'}
                      </span>
                      <span style={{ textAlign: 'right', fontWeight: 800 }}>{formatMoney(priceVal)}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#1E293B' }}>
                      Precio: {formatMoney(priceVal)} ({invoiceSale.paymentMethod || 'Pago en efectivo'})
                    </div>
                    <div
                      style={{
                        backgroundColor: '#0F172A',
                        color: '#FFFFFF',
                        padding: '8px 14px',
                        borderRadius: '6px',
                        fontSize: '13px',
                        fontWeight: 800,
                      }}
                    >
                      TOTAL: {formatMoney(priceVal)}
                    </div>
                  </div>

                  {/* Condiciones de Garantía y Políticas de Venta completas */}
                  <div style={{ borderTop: '1px solid #CBD5E1', paddingTop: '10px', fontSize: '10px', color: '#334155', lineHeight: 1.45 }}>
                    <div style={{ fontWeight: 800, color: '#0F172A', marginBottom: '4px' }}>CONDICIONES DE GARANTÍA</div>
                    <p style={{ margin: '0 0 6px' }}>
                      El equipo cuenta con una garantía de <strong>({wMonths}) mes(es)</strong> a partir de la fecha de entrega. La garantía cubre únicamente fallas de funcionamiento atribuibles al equipo o a defectos de fábrica, siempre que el dispositivo haya sido utilizado correctamente.
                    </p>
                    <div style={{ fontWeight: 800, color: '#0F172A', marginBottom: '3px' }}>
                      La garantía NO aplica en los siguientes casos:
                    </div>
                    <ul style={{ margin: '0 0 8px', paddingLeft: '16px' }}>
                      {INVOICE_WARRANTY_NO_CASES.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>

                    <div style={{ fontWeight: 800, color: '#0F172A', marginBottom: '3px' }}>POLÍTICAS DE VENTA</div>
                    <ul style={{ margin: '0 0 8px', paddingLeft: '16px' }}>
                      {INVOICE_SALE_POLICIES.map((pol, idx) => (
                        <li key={idx}>{pol}</li>
                      ))}
                    </ul>

                    <div style={{ color: '#0F172A' }}>
                      <strong>DECLARACIÓN:</strong> Con mi firma certifico que recibí el equipo descrito anteriormente en buen estado, con sus respectivos accesorios (si aplica), y acepto las condiciones de venta y garantía establecidas en este documento.
                    </div>
                  </div>

                  <div
                    style={{
                      borderTop: '1px solid #E2E8F0',
                      paddingTop: '10px',
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '10px',
                      fontSize: '10px',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 800 }}>CONTACTO Y PAGO</div>
                      <div>{data.shopSocial || data.shopPhone || 'Duban Taller'}</div>
                      <div>{data.shopBankInfo || 'Efectivo / Transferencia'}</div>
                    </div>
                    <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                      <div style={{ borderTop: '1px solid #0F172A', paddingTop: '4px', fontWeight: 800 }}>
                        FIRMA {data.shopName || 'DUBAN TALLER'}
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    height: '18px',
                    background:
                      'repeating-linear-gradient(135deg, #0B1118 0px, #0B1118 14px, #1E293B 14px, #1E293B 15px)',
                  }}
                />
              </div>
            </div>
          </div>
        );
      })()}

      {saleToDelete && (
        <div
          className="ios-backdrop-enter"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 86,
            backgroundColor: 'rgba(0,0,0,0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            className="ios-screen-enter"
            style={{
              width: '100%',
              maxWidth: '340px',
              backgroundColor: theme.cardSolid,
              border: `1px solid ${theme.borderStrong}`,
              borderRadius: '20px',
              padding: '20px',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '16px', fontWeight: 700, marginBottom: '6px' }}>
              ¿Eliminar esta venta?
            </div>
            <div style={{ fontSize: '13px', color: theme.textSecondary, marginBottom: '16px' }}>
              Se borrará la venta de "{saleToDelete.model}" y el producto volverá a estar disponible.
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setSaleToDelete(null)}
                style={{
                  flex: 1,
                  padding: '11px',
                  borderRadius: '12px',
                  border: `1px solid ${theme.border}`,
                  backgroundColor: theme.cardSubtle,
                  color: theme.textPrimary,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDeleteSale}
                style={{
                  flex: 1,
                  padding: '11px',
                  borderRadius: '12px',
                  border: 'none',
                  backgroundColor: theme.danger,
                  color: '#FFFFFF',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODALES DE CONFIRMACIÓN ================= */}
      {repairToDelete && (
        <div
          className="ios-backdrop-enter"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 85,
            backgroundColor: 'rgba(0,0,0,0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            className="ios-screen-enter"
            style={{
              width: '100%',
              maxWidth: '340px',
              backgroundColor: theme.cardSolid,
              border: `1px solid ${theme.borderStrong}`,
              borderRadius: '20px',
              padding: '20px',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '16px', fontWeight: 700, marginBottom: '6px' }}>
              ¿Eliminar orden #{repairToDelete.orderNumber}?
            </div>
            <div style={{ fontSize: '13px', color: theme.textSecondary, marginBottom: '16px' }}>
              Se borrará el registro de {repairToDelete.clientName} ({repairToDelete.deviceModel}).
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setRepairToDelete(null)}
                style={{
                  flex: 1,
                  padding: '11px',
                  borderRadius: '12px',
                  border: `1px solid ${theme.border}`,
                  backgroundColor: theme.cardSubtle,
                  color: theme.textPrimary,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDeleteRepair}
                style={{
                  flex: 1,
                  padding: '11px',
                  borderRadius: '12px',
                  border: 'none',
                  backgroundColor: theme.danger,
                  color: '#FFFFFF',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {orderToDelete && (
        <div
          className="ios-backdrop-enter"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 85,
            backgroundColor: 'rgba(0,0,0,0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            className="ios-screen-enter"
            style={{
              width: '100%',
              maxWidth: '340px',
              backgroundColor: theme.cardSolid,
              border: `1px solid ${theme.borderStrong}`,
              borderRadius: '20px',
              padding: '20px',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '16px', fontWeight: 700, marginBottom: '6px' }}>
              ¿Eliminar este pedido?
            </div>
            <div style={{ fontSize: '13px', color: theme.textSecondary, marginBottom: '16px' }}>
              Se quitará "{orderToDelete.itemName}" de tu lista.
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setOrderToDelete(null)}
                style={{
                  flex: 1,
                  padding: '11px',
                  borderRadius: '12px',
                  border: `1px solid ${theme.border}`,
                  backgroundColor: theme.cardSubtle,
                  color: theme.textPrimary,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDeleteOrder}
                style={{
                  flex: 1,
                  padding: '11px',
                  borderRadius: '12px',
                  border: 'none',
                  backgroundColor: theme.danger,
                  color: '#FFFFFF',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {chinaToDelete && (
        <div
          className="ios-backdrop-enter"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 85,
            backgroundColor: 'rgba(0,0,0,0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            className="ios-screen-enter"
            style={{
              width: '100%',
              maxWidth: '340px',
              backgroundColor: theme.cardSolid,
              border: `1px solid ${theme.borderStrong}`,
              borderRadius: '20px',
              padding: '20px',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '16px', fontWeight: 700, marginBottom: '6px' }}>
              ¿Eliminar pedido de AliExpress?
            </div>
            <div style={{ fontSize: '13px', color: theme.textSecondary, marginBottom: '16px' }}>
              Se quitará "{chinaToDelete.itemName}" de la lista.
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setChinaToDelete(null)}
                style={{
                  flex: 1,
                  padding: '11px',
                  borderRadius: '12px',
                  border: `1px solid ${theme.border}`,
                  backgroundColor: theme.cardSubtle,
                  color: theme.textPrimary,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDeleteChinaOrder}
                style={{
                  flex: 1,
                  padding: '11px',
                  borderRadius: '12px',
                  border: 'none',
                  backgroundColor: theme.danger,
                  color: '#FFFFFF',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {wishToDelete && (
        <div
          className="ios-backdrop-enter"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 85,
            backgroundColor: 'rgba(0,0,0,0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            className="ios-screen-enter"
            style={{
              width: '100%',
              maxWidth: '340px',
              backgroundColor: theme.cardSolid,
              border: `1px solid ${theme.borderStrong}`,
              borderRadius: '20px',
              padding: '20px',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '16px', fontWeight: 700, marginBottom: '6px' }}>
              ¿Eliminar de Lista de Deseos?
            </div>
            <div style={{ fontSize: '13px', color: theme.textSecondary, marginBottom: '16px' }}>
              Se quitará "{wishToDelete.name}" de tus deseos.
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setWishToDelete(null)}
                style={{
                  flex: 1,
                  padding: '11px',
                  borderRadius: '12px',
                  border: `1px solid ${theme.border}`,
                  backgroundColor: theme.cardSubtle,
                  color: theme.textPrimary,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDeleteWish}
                style={{
                  flex: 1,
                  padding: '11px',
                  borderRadius: '12px',
                  border: 'none',
                  backgroundColor: theme.danger,
                  color: '#FFFFFF',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {phoneToDelete && (
        <div
          className="ios-backdrop-enter"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 85,
            backgroundColor: 'rgba(0,0,0,0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            className="ios-screen-enter"
            style={{
              width: '100%',
              maxWidth: '340px',
              backgroundColor: theme.cardSolid,
              border: `1px solid ${theme.borderStrong}`,
              borderRadius: '20px',
              padding: '20px',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '16px', fontWeight: 700, marginBottom: '6px' }}>
              ¿Eliminar este celular?
            </div>
            <div style={{ fontSize: '13px', color: theme.textSecondary, marginBottom: '16px' }}>
              Se quitará "{phoneToDelete.model}" del inventario.
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setPhoneToDelete(null)}
                style={{
                  flex: 1,
                  padding: '11px',
                  borderRadius: '12px',
                  border: `1px solid ${theme.border}`,
                  backgroundColor: theme.cardSubtle,
                  color: theme.textPrimary,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDeletePhone}
                style={{
                  flex: 1,
                  padding: '11px',
                  borderRadius: '12px',
                  border: 'none',
                  backgroundColor: theme.danger,
                  color: '#FFFFFF',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {resetStep === 1 && isOwner && (
        <div
          className="ios-backdrop-enter"
          onClick={() => setResetStep(0)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 85,
            backgroundColor: 'rgba(0,0,0,0.82)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            className="ios-screen-enter"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '340px',
              backgroundColor: theme.cardSolid,
              border: `1.5px solid ${theme.danger}`,
              borderRadius: '20px',
              padding: '20px',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '16px', fontWeight: 800, color: theme.danger, marginBottom: '8px' }}>
              ¿Borrar todos los datos?
            </div>
            <div style={{ fontSize: '13px', color: theme.textSecondary, marginBottom: '16px' }}>
              Se eliminarán todas las reparaciones, pedidos, deseos y celulares guardados en la nube y en este dispositivo.
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setResetStep(0)}
                style={{
                  flex: 1,
                  padding: '11px',
                  borderRadius: '12px',
                  border: `1px solid ${theme.border}`,
                  backgroundColor: theme.cardSubtle,
                  color: theme.textPrimary,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  const fresh = {
                    ...DEFAULT_DATA,
                    appUsers: Array.isArray(data.appUsers) && data.appUsers.length > 0 ? data.appUsers : INITIAL_APP_USERS,
                    firstOpenedAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                  };
                  localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
                  setData(fresh);
                  setResetStep(0);
                  setActiveTab('reparaciones');
                  showToast('Aplicación reiniciada en cero');
                }}
                style={{
                  flex: 1,
                  padding: '11px',
                  borderRadius: '12px',
                  border: 'none',
                  backgroundColor: theme.danger,
                  color: '#FFFFFF',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Sí, borrar todo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL MOVIMIENTOS DE VENTAS (DENTRO DE PRODUCTOS) ================= */}
      {showProductSalesMovementsModal && (
        <div
          className="ios-backdrop-enter"
          onClick={() => setShowProductSalesMovementsModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 77,
            backgroundColor: 'rgba(0, 0, 0, 0.82)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            className="ios-screen-enter"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '410px',
              backgroundColor: theme.cardSolid,
              border: `1.5px solid ${theme.borderStrong}`,
              borderRadius: '22px',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              maxHeight: '86dvh',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '16px', fontWeight: 800 }}>Movimientos de ventas</div>
                <div style={{ fontSize: '11px', color: theme.textSecondary }}>
                  {data.phoneSales.length} {data.phoneSales.length === 1 ? 'venta registrada' : 'ventas registradas'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowProductSalesMovementsModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: theme.textSecondary,
                  fontSize: '18px',
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>

            {data.phoneSales.length === 0 ? (
              <div style={{ fontSize: '13px', color: theme.textMuted, textAlign: 'center', padding: '18px' }}>
                Aún no hay ventas de productos registradas.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {data.phoneSales.map((sale, idx, arr) => {
                  const curDay = getLocalDayKey(new Date(sale.soldAt || Date.now()));
                  const prevDay =
                    idx > 0 ? getLocalDayKey(new Date(arr[idx - 1].soldAt || Date.now())) : null;
                  const showDivider = idx === 0 || curDay !== prevDay;
                  const canEditSale = canModifyRecord(sale);

                  return (
                    <React.Fragment key={sale.id}>
                      {showDivider && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: idx === 0 ? '2px' : '6px' }}>
                          <span
                            style={{
                              fontSize: '10.5px',
                              fontWeight: 800,
                              color: theme.accentGreenText,
                              background: theme.accentGreenSoft,
                              padding: '2px 9px',
                              borderRadius: '999px',
                            }}
                          >
                            {formatDateDividerLabel(sale.soldAt)}
                          </span>
                          <div style={{ flex: 1, height: '1px', backgroundColor: theme.border }} />
                        </div>
                      )}

                      <div
                        onClick={() => {
                          setShowProductSalesMovementsModal(false);
                          setSelectedSaleDetail(sale);
                        }}
                        style={{
                          backgroundColor: theme.cardSubtle,
                          border: `1px solid ${theme.border}`,
                          borderRadius: '13px',
                          padding: '11px 12px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '7px',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '13.5px', fontWeight: 800 }}>
                              {sale.category ? `${sale.category}: ` : ''}
                              {sale.model}
                            </div>
                            <div style={{ fontSize: '11.5px', color: theme.textSecondary, marginTop: '2px' }}>
                              Comprador: {sale.buyerName || 'Cliente mostrador'}
                              {sale.buyerCedula ? ` • CC: ${sale.buyerCedula}` : ''}
                            </div>
                            <div style={{ fontSize: '10.5px', color: theme.textMuted, marginTop: '2px' }}>
                              {formatDateTimeLabel(sale.soldAt)}
                            </div>
                          </div>

                          <span style={{ fontSize: '14px', fontWeight: 800, color: theme.success, whiteSpace: 'nowrap' }}>
                            +{renderMoney(sale.salePrice)}
                          </span>
                        </div>

                        <div
                          onClick={(e) => e.stopPropagation()}
                          style={{
                            display: 'grid',
                            gridTemplateColumns: canEditSale ? '1fr auto' : '1fr',
                            gap: '6px',
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setShowProductSalesMovementsModal(false);
                              setInvoiceSale(sale);
                            }}
                            style={{
                              padding: '6px 9px',
                              borderRadius: '8px',
                              border: `1px solid ${theme.accentGreenBright}`,
                              background: theme.accentGreenSoft,
                              color: theme.accentGreenText,
                              fontSize: '11px',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            Ver Factura / PDF
                          </button>
                          {canEditSale && (
                            <button
                              type="button"
                              onClick={() => {
                                setShowProductSalesMovementsModal(false);
                                openEditSaleModal(sale);
                              }}
                              style={{
                                padding: '6px 9px',
                                borderRadius: '8px',
                                border: `1px solid ${theme.border}`,
                                backgroundColor: theme.inputBg,
                                color: theme.textSecondary,
                                fontSize: '11px',
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              Editar
                            </button>
                          )}
                        </div>
                      </div>
                    </React.Fragment>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= MODAL MOVIMIENTOS DE PEDIDOS (DENTRO DE PEDIDOS) ================= */}
      {showOrdersMovementsModal && (
        <div
          className="ios-backdrop-enter"
          onClick={() => setShowOrdersMovementsModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 77,
            backgroundColor: 'rgba(0, 0, 0, 0.82)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            className="ios-screen-enter"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '410px',
              backgroundColor: theme.cardSolid,
              border: `1.5px solid ${theme.borderStrong}`,
              borderRadius: '22px',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              maxHeight: '86dvh',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '16px', fontWeight: 800 }}>Movimientos de pedidos</div>
                <div style={{ fontSize: '11px', color: theme.textSecondary }}>
                  {data.orders.length} pedidos registrados en total
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowOrdersMovementsModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: theme.textSecondary,
                  fontSize: '18px',
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>

            {data.orders.length === 0 ? (
              <div style={{ fontSize: '13px', color: theme.textMuted, textAlign: 'center', padding: '18px' }}>
                Aún no hay movimientos de pedidos registrados.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {data.orders.map((ord) => {
                  const stMeta = ORDER_STATUSES.find((s) => s.id === ord.status) || ORDER_STATUSES[0];
                  return (
                    <div
                      key={ord.id}
                      onClick={() => {
                        setShowOrdersMovementsModal(false);
                        setSelectedOrderDetail(ord);
                      }}
                      style={{
                        backgroundColor: theme.cardSubtle,
                        border: `1px solid ${theme.border}`,
                        borderRadius: '13px',
                        padding: '11px 12px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '13.5px', fontWeight: 800 }}>
                          {ord.quantity > 1 ? `(${ord.quantity}x) ` : ''}
                          {ord.itemName}
                        </div>
                        <div style={{ fontSize: '11px', color: theme.textSecondary, marginTop: '2px' }}>
                          {isOwner && ord.supplier ? `Proveedor: ${ord.supplier} • ` : ''}
                          {ord.clientRef ? `Cliente: ${ord.clientRef} • ` : ''}
                          {formatDateTimeLabel(ord.createdAt)}
                        </div>
                      </div>

                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <span
                          style={{
                            fontSize: '10.5px',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: '999px',
                            backgroundColor: stMeta.bg,
                            color: stMeta.color,
                            display: 'inline-block',
                          }}
                        >
                          {stMeta.label}
                        </span>
                        {isOwner && Number(ord.totalCost) > 0 && (
                          <div style={{ fontSize: '12px', fontWeight: 800, color: theme.warning, marginTop: '4px' }}>
                            {renderMoney(ord.totalCost)}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= BARRA INFERIOR DE NAVEGACIÓN (TALLER, PEDIDOS, PRODUCTOS + '+') ================= */}
      <nav
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 30,
          backgroundColor: theme.navBg,
          borderTop: `1px solid ${theme.border}`,
          padding: '8px 6px calc(10px + env(safe-area-inset-bottom))',
          overflow: 'visible',
        }}
      >
        <div
          style={{
            maxWidth: '480px',
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr) 74px',
            alignItems: 'center',
            gap: '2px',
            position: 'relative',
          }}
        >
          {[
            {
              id: 'reparaciones',
              label: 'Taller',
              icon: (
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
                </svg>
              ),
            },
            {
              id: 'pedidos',
              label: 'Pedidos',
              icon: (
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
              ),
            },
            {
              id: 'celulares',
              label: 'Productos',
              icon: (
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="6" y="2" width="12" height="20" rx="2.5" />
                  <line x1="11" y1="18" x2="13" y2="18" />
                </svg>
              ),
            },
          ].map((tab) => {
            const active =
              activeTab === tab.id || (tab.id === 'reparaciones' && activeTab === 'movimientos');
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '6px 2px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '4px',
                  color: active ? theme.accentGreenText : theme.textMuted,
                  fontSize: '10px',
                  fontWeight: active ? 700 : 500,
                  cursor: 'pointer',
                }}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}

          {/* Botón "+" doble de grande sobresaliendo en la parte inferior derecha */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative' }}>
            <button
              type="button"
              onClick={() => setShowQuickAddSheet(true)}
              title="Nuevo arreglo o pedido"
              style={{
                width: '66px',
                height: '66px',
                borderRadius: '50%',
                border: `3px solid ${theme.bg}`,
                background: theme.iconCircleBg,
                color: '#FFFFFF',
                fontSize: '36px',
                fontWeight: 700,
                lineHeight: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transform: 'translateY(-16px)',
                boxShadow: '0 10px 26px rgba(14, 165, 233, 0.55)',
              }}
            >
              +
            </button>
          </div>
        </div>
      </nav>
    </div>
  );
}