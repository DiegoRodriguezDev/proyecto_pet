/* =====================================================================
   PetCare – Catálogo de servicios (datos semilla del MVP)
   Los servicios son de solo lectura; las solicitudes se guardan en
   localStorage (ver storage.js).
   ===================================================================== */
const PHOTO = (id) => `https://images.unsplash.com/${id}?w=600&q=70&fit=crop`;

const CATEGORIES = ['Veterinaria', 'Peluquería', 'Paseadores', 'Guardería'];

const SERVICES = [
  { id: 'vet-consulta', category: 'Veterinaria', name: 'Consulta general', provider: 'Clínica Huellitas',
    description: 'Revisión completa de salud, peso y signos vitales con médico veterinario.', price: 45000, rating: 4.9, distance: '1,2 km',
    photo: PHOTO('photo-1543466835-00a7907e9de1') },
  { id: 'vet-vacunacion', category: 'Veterinaria', name: 'Vacunación', provider: 'Clínica Huellitas',
    description: 'Aplicación de vacunas según el plan de tu mascota y registro en su carné.', price: 38000, rating: 4.9, distance: '1,2 km',
    photo: PHOTO('photo-1548199973-03cce0bbc87b') },
  { id: 'pel-bano', category: 'Peluquería', name: 'Baño y corte', provider: 'Spa Canino Peluditos',
    description: 'Baño con productos hipoalergénicos, corte de pelo, uñas y limpieza de oídos.', price: 35000, rating: 4.8, distance: '2,5 km',
    photo: PHOTO('photo-1517849845537-4d257902454a') },
  { id: 'pel-felino', category: 'Peluquería', name: 'Grooming felino', provider: 'Spa Canino Peluditos',
    description: 'Cepillado, deslanado y baño en seco para gatos, en ambiente tranquilo.', price: 40000, rating: 4.7, distance: '2,5 km',
    photo: PHOTO('photo-1574158622682-e40e69881006') },
  { id: 'pas-45', category: 'Paseadores', name: 'Paseo 45 min', provider: 'Paseos Felices',
    description: 'Paseo individual o en grupo pequeño con reporte y fotos al terminar.', price: 15000, rating: 4.7, distance: '0,8 km',
    photo: PHOTO('photo-1587300003388-59208cc962cb') },
  { id: 'gua-dia', category: 'Guardería', name: 'Guardería por día', provider: 'Patitas Felices',
    description: 'Cuidado diurno con juego, alimentación y descanso supervisado.', price: 60000, rating: 4.6, distance: '3,1 km',
    photo: PHOTO('photo-1514888286974-6c03e2ca1dba') }
];

const PET_TYPES = ['Perro', 'Gato', 'Ave', 'Otro'];

const STATUS = { PENDING: 'Pendiente', ACCEPTED: 'Aceptada', REJECTED: 'Rechazada' };

const USERS = {
  owner: { name: 'Laura Rodríguez', initials: 'LR', role: 'Propietaria' },
  provider: { name: 'Proveedores PetCare', initials: 'PC', role: 'Proveedor de servicios' }
};
