// Carga las figuras iniciales en la base de datos (a través de la API).
// Uso (con la API corriendo):   node scripts/cargar-figuras.mjs
// Opcional:                     node scripts/cargar-figuras.mjs http://localhost:10000 admin@duoc.cl admin12345
// Si una figura ya existe (mismo nombre) se omite, así que se puede ejecutar más de una vez.

const API = (process.argv[2] || 'http://localhost:10000').replace(/\/$/, '');
const EMAIL = process.argv[3] || 'admin@duoc.cl';
const PASSWORD = process.argv[4] || 'admin12345';

// Las imágenes están en la carpeta public/imagenes de la página
const figuras = [
  { name: 'Hatsune Miku', brand: 'POPUP_PARADE', price: 56990, state: 'PRE_SALE', units: 5, tags: ['vocaloid'], featured: true, imageUrl: '/imagenes/HatsuneMiku.webp', description: 'POP UP PARADE Hatsune Miku: Cinnamoroll Collaboration Ver. L Size' },
  { name: 'Frieren', brand: 'POPUP_PARADE', price: 30990, state: 'AVAILABLE', units: 12, tags: [], featured: true, imageUrl: '/imagenes/Frieren.webp', description: 'POP UP PARADE Frieren: Braids Ver.' },
  { name: 'Kirby', brand: 'POPUP_PARADE', price: 40990, state: 'AVAILABLE', units: 8, tags: [], featured: false, imageUrl: '/imagenes/kirby.webp', description: 'POP UP PARADE Kirby: Wheelie Rider Ver.' },
  { name: 'Marin Kitagawa Nendoroid', brand: 'NENDROID', price: 43990, state: 'PRE_SALE', units: 6, tags: [], featured: true, imageUrl: '/imagenes/MarinKitagawaS2_Nendoroid.webp', description: 'My Dress-Up Darling Temporada 2 - Figura Nendoroid Marin Kitagawa: Uniforme de Invierno Ver.' },
  { name: 'Wakana Gojo Nendoroid', brand: 'NENDROID', price: 43990, state: 'ON_SALE', units: 10, tags: [], featured: true, imageUrl: '/imagenes/WakanaGojo_Nendoroid.webp', description: 'My Dress-Up Darling - Figura Nendoroid Wakana Gojo (Reedición)' },
  { name: 'Hatsune Miku Monitoring Ver.', brand: 'NENDROID', price: 50990, state: 'AVAILABLE', units: 4, tags: ['vocaloid'], featured: false, imageUrl: '/imagenes/MikuMonitoring_Nendoroid.webp', description: 'Hatsune Miku - Nendoroid Hatsune Miku: Figura Ver. de Monitoreo' },
];

async function pedir(ruta, metodo = 'GET', cuerpo, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(API + ruta, { method: metodo, headers, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
  const datos = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`${metodo} ${ruta} -> ${res.status} ${datos?.message ?? ''}`);
  return datos;
}

try {
  const sesion = await pedir('/api/auth/login', 'POST', { email: EMAIL, password: PASSWORD });
  const existentes = (await pedir('/api/figures')).map((f) => f.name);

  for (const figura of figuras) {
    if (existentes.includes(figura.name)) {
      console.log(`- ya existía: ${figura.name}`);
      continue;
    }
    await pedir('/api/figures', 'POST', figura, sesion.accessToken);
    console.log(`+ creada:    ${figura.name}`);
  }
  console.log('Listo. Abre la página y revisa el catálogo.');
} catch (error) {
  console.error('No se pudo cargar las figuras:', error.message);
  console.error('¿Está corriendo la API (docker compose up) y son correctos el correo y la contraseña del admin?');
  process.exit(1);
}
