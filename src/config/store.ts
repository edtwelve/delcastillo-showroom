export const STORE_CONFIG = {
  name: 'Del Castillo Store',
  domain: 'delcastillostore.com',
  city: 'Cali, Valle del Cauca, Colombia',
  legal: {
    holderName: '[COMPLETAR_TITULAR_O_RAZON_SOCIAL]',
    email: '[COMPLETAR_CORREO]',
    phone: '[COMPLETAR_TELEFONO]',
    pickupAddress: '[COMPLETAR_DIRECCION_RECOGIDA]',
  },
  shipping: {
    estimatedCodNote:
      'El flete se paga directo a la transportadora al recibir (aprox. $ 15.000 – $ 28.000 COP según destino y volumen).',
    cartSummaryNote:
      'Envío al cobro: pagas tus prendas en línea y cancelas el flete directo a la transportadora al recibir (o recoges gratis en Cali).',
    pickupNote:
      'Recogida sin costo en Cali. Una vez confirmado tu pago, coordinaremos contigo el horario de entrega en el punto de recogida.',
  },
  documentTypes: ['CC', 'CE', 'NIT', 'Pasaporte', 'TI'] as const,
  colombiaDepartments: [
    'Amazonas',
    'Antioquia',
    'Arauca',
    'Atlántico',
    'Bogotá D.C.',
    'Bolívar',
    'Boyacá',
    'Caldas',
    'Caquetá',
    'Casanare',
    'Cauca',
    'Cesar',
    'Chocó',
    'Córdoba',
    'Cundinamarca',
    'Guainía',
    'Guaviare',
    'Huila',
    'La Guajira',
    'Magdalena',
    'Meta',
    'Nariño',
    'Norte de Santander',
    'Putumayo',
    'Quindío',
    'Risaralda',
    'San Andrés y Providencia',
    'Santander',
    'Sucre',
    'Tolima',
    'Valle del Cauca',
    'Vaupés',
    'Vichada',
  ] as const,
} as const;

export type DocumentType = (typeof STORE_CONFIG.documentTypes)[number];
export type ColombiaDepartment = (typeof STORE_CONFIG.colombiaDepartments)[number];
