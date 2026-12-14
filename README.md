# PetCare – MVP funcional

Módulo de **solicitud y gestión de servicios para mascotas**, construido con HTML, CSS y JavaScript sin dependencias. Sigue la guía de estilos y el prototipo de Figma: paleta morada y lavanda, tipografías Poppins e Inter, tarjetas, barra lateral y panel de detalle.

## Estructura

```
petcare/
├── index.html        Estructura base: barra lateral, barra superior, modal y notificaciones
├── css/styles.css    Tokens del UI Kit, componentes y diseño adaptable (responsive)
├── js/data.js        Catálogo de servicios, categorías, estados y usuarios de demostración
├── js/storage.js     Persistencia (localStorage): crear, leer, actualizar y eliminar solicitudes
├── js/ui.js          Utilidades y componentes: iconos, formatos, etiquetas, modal y notificaciones
├── js/views.js       Pantallas: panel, servicios, formulario, mis solicitudes y panel del proveedor
├── js/app.js         Enrutador por hash, navegación por rol, búsqueda e inicialización
└── serve.ps1         Servidor local opcional (PowerShell)
```

## Cómo ejecutarlo

- **Opción 1:** doble clic en `index.html` para abrirlo en el navegador.
- **Opción 2:** usar un servidor local. Ejecuta `powershell -ExecutionPolicy Bypass -File serve.ps1` y abre http://localhost:5500. También sirve la extensión *Live Server* de VS Code.

## Flujo principal

1. **Inicio** (`#/inicio`): resumen con totales, pendientes, aceptadas y rechazadas, últimas solicitudes y servicios destacados.
2. **Servicios** (`#/servicios`): catálogo en tarjetas con filtro por categoría y búsqueda.
3. **Solicitar** (`#/solicitar/:id`): formulario con los datos de la mascota y de la solicitud, con validaciones.
4. **Confirmación**: un modal muestra el resumen antes de guardar.
5. **Mis solicitudes** (`#/solicitudes`): lista con pestañas (Todas, Pendientes, Aceptadas, Rechazadas), detalle y seguimiento. Una solicitud pendiente se puede cancelar.
6. **Proveedor** (`#/proveedor`): el selector de rol "Proveedor" permite aceptar o rechazar las solicitudes recibidas. El propietario ve el cambio con un aviso en el inicio, un punto en la campana y un contador en el menú.

Cada solicitud guarda: `id` (SOL-0001…), `petName`, `petType`, `serviceType`, `serviceName`, `provider`, `description`, `preferredDate`, `preferredTime`, `phone`, `createdAt` (fecha de solicitud) y `status` (Pendiente, Aceptada o Rechazada).

## Persistencia

`js/storage.js` guarda las solicitudes en `localStorage`:

- `petcare.requests.v1`: arreglo JSON con las solicitudes.
- `petcare.seq.v1`: consecutivo para generar los identificadores.
- `petcare.prefs.v1`: último rol usado.

Los datos se mantienen al recargar la página y se sincronizan entre pestañas abiertas (evento `storage`). Como las vistas solo usan la interfaz `Store`, para conectar un backend basta con cambiar este archivo por llamadas `fetch`. El botón **Restablecer datos** borra las solicitudes.

## Validaciones del formulario

| Campo | Regla |
|---|---|
| Nombre de la mascota | Obligatorio, de 2 a 30 caracteres, solo letras y espacios |
| Tipo de mascota | Obligatorio (Perro, Gato, Ave u Otro) |
| Fecha deseada | Obligatoria, no puede ser anterior a hoy |
| Hora deseada | Obligatoria, entre 7:00 a. m. y 7:00 p. m. |
| Teléfono | Obligatorio, de 7 a 15 dígitos |
| Descripción | Obligatoria, de 10 a 300 caracteres |

Los textos que escribe el usuario se escapan antes de mostrarse para evitar la inyección de HTML.

## Pendiente (fuera del alcance de este MVP)

- Inicio de sesión y registro reales (los usuarios son fijos de demostración).
- Backend y base de datos compartida: hoy cada navegador tiene sus propios datos.
- Pantallas del prototipo aún sin implementar: Mi perfil y mascotas, Historial, Mis servicios y Reportes del proveedor, Reprogramar.
- Separar las solicitudes por proveedor: hoy el rol proveedor ve todas las solicitudes.
