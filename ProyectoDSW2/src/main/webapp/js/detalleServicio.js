// Rutas de API (Asegúrate de que estas rutas son las correctas en tu backend)
const apiBaseServicio = "http://localhost:8282/ProyectoDSW2/taller/servicio"; 
const apiBaseEmpleado = "http://localhost:8282/ProyectoDSW2/taller/empleado"; 
const apiBaseCliente = "http://localhost:8282/ProyectoDSW2/taller/cliente"; 

/**
 * Función auxiliar para obtener el ID del servicio desde la URL.
 * @returns {string | null} El ID del servicio o null si no se encuentra.
 */
function obtenerIdServicioDesdeURL() {
    const params = new URLSearchParams(window.location.search);
    // Asume que el ID se pasa como '?id=X'
    return params.get('id'); 
}

/**
 * Muestra un mensaje de error en la consola y actualiza el HTML con un mensaje.
 */
function mostrarError(mensaje, contenedorIds) {
    console.error(mensaje);
    const mensajeError = "Error: No se pudo cargar el dato.";
    contenedorIds.forEach(id => {
        const elemento = document.getElementById(id);
        if (elemento) {
            elemento.textContent = mensajeError;
            elemento.classList.add('text-danger');
        }
    });
}

/**
 * Función principal para cargar el detalle del servicio y sus entidades asociadas.
 */
async function cargarDetalleServicio() {
    const idServicio = obtenerIdServicioDesdeURL();
    const idsServicio = ['detalle-id-servicio', 'detalle-nombre-servicio', 'detalle-costo', 'detalle-descripcion'];
    const idsEmpleado = ['empleado-id', 'empleado-nombre', 'empleado-cargo', 'empleado-dni', 'empleado-telefono', 'empleado-email'];
    const idsCliente = ['cliente-id', 'cliente-nombre', 'cliente-dni', 'cliente-telefono', 'cliente-email'];

    if (!idServicio) {
        mostrarError("ID de Servicio no encontrado en la URL.", [...idsServicio, ...idsEmpleado, ...idsCliente]);
        return;
    }

    try {
        // 1. Obtener los datos del Servicio
        // Endpoint: /buscar/{id} (Asumiendo que este endpoint devuelve todos los detalles del servicio)
        const respServicio = await fetch(`${apiBaseServicio}/buscarS/${idServicio}`);
        
        if (!respServicio.ok) {
            throw new Error(`Error al obtener servicio ID ${idServicio}: ${respServicio.status}`);
        }

        const servicio = await respServicio.json();
        
        // 2. Llenar los campos del Servicio
        document.getElementById('detalle-id-servicio').textContent = servicio.idServicio || 'N/A';
        document.getElementById('detalle-nombre-servicio').textContent = servicio.nombreServicio || 'N/A';
        // Ajuste para el costo (siempre tiene que ser numérico o 0)
        const costo = servicio.precioServicio || servicio.costo || servicio.precio || 0;
        document.getElementById('detalle-costo').textContent = `S/. ${costo.toFixed(2)}`;
        document.getElementById('detalle-descripcion').textContent = servicio.descripcionServicio || servicio.descripcion || 'Sin descripción';
        
        // --- Obtener y Mostrar datos del Empleado ---
        const empleadoId = servicio.empleado?.idEmpleado || servicio.idEmpleado;

        if (empleadoId) {
            await cargarDetalleEmpleado(empleadoId);
        } else {
            document.getElementById('empleado-id').textContent = 'No asignado';
            document.getElementById('empleado-nombre').textContent = 'No asignado';
        }


        // --- Obtener y Mostrar datos del Cliente ---
        const clienteId = servicio.cliente?.idCliente || servicio.idCliente;

        if (clienteId) {
            await cargarDetalleCliente(clienteId);
        } else {
            document.getElementById('cliente-id').textContent = 'No asignado';
            document.getElementById('cliente-nombre').textContent = 'No asignado';
        }


    } catch (error) {
        mostrarError(`Error al cargar los datos: ${error.message}`, [...idsServicio, ...idsEmpleado, ...idsCliente]);
    }
}


/**
 * Carga los datos completos del Empleado.
 * @param {number} idEmpleado 
 */
async function cargarDetalleEmpleado(idEmpleado) {
    try {
        // Endpoint: /buscar/{id} (asumido por la lógica de servicios-api.js)
        const resp = await fetch(`${apiBaseEmpleado}/buscar/${idEmpleado}`);
        
        if (resp.ok) {
            const empleado = await resp.json();
            document.getElementById('empleado-id').textContent = empleado.idEmpleado || 'N/A';
            document.getElementById('empleado-nombre').textContent = `${empleado.nombre || ''} ${empleado.apellido || ''}`.trim() || 'N/A';
            
            // Asumiendo que el objeto Empleado tiene propiedades como cargo, dni, telefono, email.
            document.getElementById('empleado-cargo').textContent = empleado.cargo || 'N/A';
            document.getElementById('empleado-dni').textContent = empleado.dni || 'N/A';
            document.getElementById('empleado-telefono').textContent = empleado.telefono || 'N/A';
            document.getElementById('empleado-email').textContent = empleado.email || 'N/A';
        } else {
             document.getElementById('empleado-id').textContent = `Error ID ${idEmpleado}`;
             document.getElementById('empleado-nombre').textContent = 'Empleado no encontrado';
        }
    } catch (e) {
        console.error(`Error al cargar Empleado ${idEmpleado}:`, e);
        document.getElementById('empleado-nombre').textContent = 'Error de conexión';
    }
}


/**
 * Carga los datos completos del Cliente.
 * @param {number} idCliente
 */
async function cargarDetalleCliente(idCliente) {
    try {
        // Endpoint: /buscarC/{id} (asumido por la lógica de servicios-api.js)
        const resp = await fetch(`${apiBaseCliente}/buscarC/${idCliente}`);
        
        if (resp.ok) {
            const cliente = await resp.json();
            document.getElementById('cliente-id').textContent = cliente.idCliente || 'N/A';
            document.getElementById('cliente-nombre').textContent = `${cliente.nombre || ''} ${cliente.apellido || ''}`.trim() || 'N/A';
            
            // Asumiendo que el objeto Cliente tiene propiedades como dni/codigo, telefono, email.
            document.getElementById('cliente-dni').textContent = cliente.dni || cliente.codigo || 'N/A';
            document.getElementById('cliente-telefono').textContent = cliente.telefono || 'N/A';
            document.getElementById('cliente-email').textContent = cliente.email || 'N/A';
        } else {
            document.getElementById('cliente-id').textContent = `Error ID ${idCliente}`;
            document.getElementById('cliente-nombre').textContent = 'Cliente no encontrado';
        }
    } catch (e) {
        console.error(`Error al cargar Cliente ${idCliente}:`, e);
        document.getElementById('cliente-nombre').textContent = 'Error de conexión';
    }
}

// Asegúrate de que esta función se llama al cargar el body en detalleServicio.html
// (Ya está en el atributo onload del body)
