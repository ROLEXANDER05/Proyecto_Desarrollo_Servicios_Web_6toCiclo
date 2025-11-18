// Usamos la convención de la ruta REST que ahora es /taller/
const apiBaseServicio = "http://localhost:8282/ProyectoDSW2/taller/servicio"; 
const apiBaseEmpleado = "http://localhost:8282/ProyectoDSW2/taller/empleado"; // Necesario para obtener nombres
const apiBaseCliente = "http://localhost:8282/ProyectoDSW2/taller/cliente"; // Necesario para obtener nombres

// Mapa para cachear nombres de Empleados y Clientes y evitar múltiples llamadas
const cacheNombres = {
    empleados: {},
    clientes: {}
};

/**
 * Función auxiliar para obtener el nombre de un Empleado.
 */
async function getNombreEmpleado(id) {
    if (!id) return "N/A";
    if (cacheNombres.empleados[id]) return cacheNombres.empleados[id];

    try {
        // Endpoint: /buscar/{id}
        const resp = await fetch(`${apiBaseEmpleado}/buscar/${id}`);
        if (resp.ok) {
            const empleado = await resp.json();
            const nombreCompleto = `${empleado.nombre} ${empleado.apellido}`;
            cacheNombres.empleados[id] = nombreCompleto;
            return nombreCompleto;
        }
    } catch (e) {
        console.warn(`No se pudo obtener el Empleado con ID: ${id}`);
    }
    return `ID Empleado: ${id}`;
}

/**
 * Función auxiliar para obtener el nombre de un Cliente.
 */
async function getNombreCliente(id) {
    if (!id) return "N/A";
    if (cacheNombres.clientes[id]) return cacheNombres.clientes[id];

    try {
        // Endpoint: /buscarC/{id}
        const resp = await fetch(`${apiBaseCliente}/buscarC/${id}`);
        if (resp.ok) {
            const cliente = await resp.json();
            const nombreCompleto = `${cliente.nombre} ${cliente.apellido}`;
            cacheNombres.clientes[id] = nombreCompleto;
            return nombreCompleto;
        }
    } catch (e) {
        console.warn(`No se pudo obtener el Cliente con ID: ${id}`);
    }
    return `ID Cliente: ${id}`;
}

/**
 * Función central para renderizar la tabla de servicios.
 * Se utiliza en listarServicios y buscarServicio.
 */
async function renderizarServicios(servicios) {
    const cuerpoTabla = document.getElementById("servicios-body");
    cuerpoTabla.innerHTML = "";
    
    // Ahora la tabla tiene 6 columnas (ID, Nombre, Empleado, Cliente, Costo, Acciones)
    const COLUMNAS_COUNT = 6; 

    if (!servicios || servicios.length === 0) {
        cuerpoTabla.innerHTML = `<tr><td colspan="${COLUMNAS_COUNT}" class="text-center text-muted">No hay servicios registrados.</td></tr>`;
        return;
    }

    // Mapear los servicios y esperar a que se resuelvan los nombres de empleado/cliente
    const filasPromises = servicios.map(async s => {
        
        // Lógica robusta para obtener IDs (maneja objetos anidados o IDs planos)
        const empleadoId = s.empleado?.idEmpleado || s.idEmpleado;
        const clienteId = s.cliente?.idCliente || s.idCliente;

        const nombreEmpleado = await getNombreEmpleado(empleadoId);
        const nombreCliente = await getNombreCliente(clienteId);

        // Intenta obtener la descripción de varias propiedades si es necesario
        // Usamos 'descripcionServicio', 'descripcion', o 'N/A'
        const descripcionServicio = s.descripcionServicio || s.descripcion || 'N/A';
        // Usamos 'costo', 'precioServicio', 'precio', o 0 por defecto
        const costoServicio = s.precioServicio || s.costo || s.precio || 0; 

        // Formateo de costo/precio. 
        const costoFormateado = `S/. ${(costoServicio).toFixed(2)}`;

        // Se condensa la plantilla a una sola línea para evitar espacios en blanco/saltos de línea en el DOM que puedan añadir separación.
        return `<tr data-id="${s.idServicio}" data-descripcion="${descripcionServicio}"><td>${s.idServicio}</td><td>${s.nombreServicio}</td><td>${nombreEmpleado}</td><td>${nombreCliente}</td><td>${costoFormateado}</td><td><button class="btn btn-info btn-sm text-white" onclick="verDetalle(${s.idServicio})">Detalle</button></td></tr>`;
    });

    // Esperar a que se completen todas las promesas y unirlas
    const filas = await Promise.all(filasPromises);
    cuerpoTabla.innerHTML = filas.join('');
}


/**
 * Función para navegar a la vista de detalle.
 * Redirige a detalleServicio.html pasando el ID como parámetro de consulta.
 */
function verDetalle(idServicio) {
    console.log("Redirigiendo a Detalle del Servicio ID:", idServicio);
    // Redirección al nuevo Canvas de detalle, pasando el ID.
    window.location.href = `detalleServicio.html?id=${idServicio}`;
}


/**
 * Obtiene y lista todos los servicios.
 */
async function listarServicios() {
    const cuerpoTabla = document.getElementById("servicios-body");

    try {
        // Endpoint: @Path("/listarS")
        const resp = await fetch(`${apiBaseServicio}/listarS`); 
        
        if (!resp.ok) {
            throw new Error(`Error al obtener servicios: ${resp.status}`);
        }

        const servicios = await resp.json();
        
        await renderizarServicios(servicios);

    } catch (error) {
        console.error("Error al listar servicios:", error);
        // Corregimos el colspan a 6 columnas
        cuerpoTabla.innerHTML = `<tr><td colspan="6" class="text-center text-danger">Error: No se pudo conectar con la API de Servicios.</td></tr>`;
    }
}

/**
 * Función para buscar servicios por Nombre.
 */
async function buscarServicio() {
    const nombre = document.getElementById("busqueda").value.trim();
    const cuerpoTabla = document.getElementById("servicios-body");

    if (nombre === "") {
        listarServicios();
        return;
    }

    try {
        // Endpoint: @Path("/buscarS/nombreS/{nom}")
        const resp = await fetch(`${apiBaseServicio}/buscarS/nombreS/${nombre}`);
        
        if (!resp.ok) {
            // Corregimos el colspan a 6 columnas
            cuerpoTabla.innerHTML = `<tr><td colspan="6" class="text-center text-muted">No se encontraron servicios con ese nombre.</td></tr>`;
            return;
        }

        const servicios = await resp.json();
        
        await renderizarServicios(servicios);

    } catch (error) {
        console.error("Error al buscar servicio:", error);
        // Corregimos el colspan a 6 columnas
        cuerpoTabla.innerHTML = `<tr><td colspan="6" class="text-center text-danger">Error al buscar servicio.</td></tr>`;
    }
}


/**
 * Redirige al formulario de edición con el ID del servicio.
* (Función mantenida pero sin botón visible)
 */
function editarServicio(idServicio) {
    window.location.href = `guardarServicio.html?id=${idServicio}`;
}


/**
 * Elimina un servicio por ID.
* (Función mantenida pero sin botón visible)
 */
async function eliminarServicio(id) {
    console.log(`Petición de eliminación para el servicio ID ${id} enviada.`);
    
    try {
        // Endpoint: @Path("/eliminar/{id}")
        const resp = await fetch(`${apiBaseServicio}/eliminar/${id}`, {
            method: "DELETE",
        });

        if (resp.ok) {
            console.log("Servicio eliminado correctamente.");
            listarServicios(); // Refresca la lista
        } else {
            const error = await resp.text();
            console.error("Error al eliminar:", error);
            console.log("Error al eliminar el servicio: " + error);
        }
    } catch (error) {
        console.error("Error de conexión:", error);
        console.log("No se pudo conectar con el servidor.");
    }
}
