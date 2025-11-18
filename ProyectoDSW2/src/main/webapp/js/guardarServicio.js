// --- RUTAS DE API (FIJAS) ---
// Usamos la URL base completa para evitar errores de ReferenceError.
const BASE_URL_COMPLETA = "http://localhost:8282/ProyectoDSW2/taller";

const apiServicio = `${BASE_URL_COMPLETA}/servicio`;
const apiEmpleado = `${BASE_URL_COMPLETA}/empleado`;
const apiCliente = `${BASE_URL_COMPLETA}/cliente`;

// --- INICIALIZACIÓN DE LA APLICACIÓN ---
document.addEventListener('DOMContentLoaded', () => {
    if (typeof loadLayout === 'function') {
        loadLayout();
    }
    inicializarFormularioServicio();
});


/**
 * Función principal que se ejecuta al cargar la página.
 * Determina si estamos en modo REGISTRO o EDICIÓN.
 */
async function inicializarFormularioServicio() {
    const params = new URLSearchParams(window.location.search);
    const idServicio = params.get("id");

    const titulo = document.getElementById("titulo-form-servicio");
    const btnGuardar = document.getElementById("btnGuardarServicio");

    // Agregamos un div para mostrar errores al usuario
    const errorDisplay = document.createElement('div');
    errorDisplay.id = 'error-message';
    errorDisplay.className = 'alert alert-danger d-none mt-3';
    errorDisplay.setAttribute('role', 'alert');
    document.querySelector('form').prepend(errorDisplay);

    if (idServicio) {
        // --- MODO EDICIÓN ---
        titulo.textContent = "Editar Servicio";
        btnGuardar.textContent = "Actualizar";
        document.getElementById("idServicio").value = idServicio;
        await cargarServicioParaEdicion(idServicio);
    } else {
        // --- MODO REGISTRO ---
        titulo.textContent = "Registrar Servicio";
        btnGuardar.textContent = "Guardar";
    }
}

/**
 * Muestra un mensaje de error en la interfaz
 */
function displayError(message) {
    const errorBox = document.getElementById('error-message');
    errorBox.textContent = "Error: " + message;
    errorBox.classList.remove('d-none');
}

/**
 * Oculta el mensaje de error de la interfaz
 */
function hideError() {
    const errorBox = document.getElementById('error-message');
    errorBox.classList.add('d-none');
}

/**
 * Carga los datos de un servicio existente (Modo Edición).
 */
async function cargarServicioParaEdicion(id) {
    try {
        const resp = await fetch(`${apiServicio}/buscarS/${id}`);
        
        if (!resp.ok) throw new Error(`Error al cargar el servicio. Status: ${resp.status}`);
        
        const servicio = await resp.json();

        // Llenar campos del servicio
        document.getElementById("nombreServicio").value = servicio.nombreServicio || '';
        document.getElementById("precioServicio").value = servicio.precio || '';
        document.getElementById("descripcionServicio").value = servicio.descripcionServicio || '';

        // Llenar datos del Empleado (Nota: Aquí asumimos que la API de Edición devuelve los IDs planos)
        const idEmpleado = servicio.idEmpleado || servicio.empleado?.idEmpleado; // Manejo defensivo
        if (idEmpleado) {
            document.getElementById("idEmpleadoAsignado").value = idEmpleado;
            document.getElementById("empleadoSeleccionado").textContent = `Empleado Asignado (ID ${idEmpleado})`;
        }

        const idCliente = servicio.idCliente || servicio.cliente?.idCliente; // Manejo defensivo
        if (idCliente) {
            document.getElementById("idClienteAsignado").value = idCliente;
            document.getElementById("clienteSeleccionado").textContent = `Cliente Asignado (ID ${idCliente})`;
        }

    } catch (err) {
        console.error("Error en cargarServicioParaEdicion:", err);
        displayError(`No se pudo cargar el servicio para edición: ${err.message}`);
    }
}

/**
 * Busca Empleados o Clientes basado en el tipo y el texto de búsqueda.
 * (Esta función no se modifica)
 */
async function buscarEntidad(tipo) {
    hideError();
    let busquedaInputId, selectResultadoId, url, texto;

    if (tipo === 'empleado') {
        busquedaInputId = 'busquedaEmpleado';
        selectResultadoId = 'resultadoEmpleado';
        texto = document.getElementById(busquedaInputId).value.trim();
        url = /^\d+$/.test(texto) 
            ? `${apiEmpleado}/buscar/${texto}` 
            : `${apiEmpleado}/buscar/nombre/${texto}`; 
    } else if (tipo === 'cliente') {
        busquedaInputId = 'busquedaCliente';
        selectResultadoId = 'resultadoCliente';
        texto = document.getElementById(busquedaInputId).value.trim();
        url = /^\d+$/.test(texto)
            ? `${apiCliente}/buscarC/${texto}` 
            : `${apiCliente}/buscar/nombreC/${texto}`; 
    } else {
        return;
    }

    if (texto === '') {
        const selectElement = document.getElementById(selectResultadoId);
        selectElement.innerHTML = '<option>Ingrese un ID o Nombre/DNI para buscar.</option>';
        return;
    }

    const selectElement = document.getElementById(selectResultadoId);
    selectElement.innerHTML = '<option>Buscando...</option>';
    selectElement.className = "form-select mb-2";

    try {
        console.log(`Buscando ${tipo}: URL -> ${url}`);
        const resp = await fetch(url);
        
        if (resp.status === 404) {
             selectElement.innerHTML = '<option>Error 404: Endpoint no encontrado (Revise su URL de API) o no hay resultados.</option>';
             selectElement.className = "form-select mb-2 text-danger";
             console.error(`Error 404 al buscar ${tipo}. URL: ${url}`);
             return;
        }

        if (!resp.ok) {
            const errorText = await resp.text();
            selectElement.innerHTML = `<option>Error ${resp.status}: Revise la consola.</option>`;
            selectElement.className = "form-select mb-2 text-danger";
            console.error(`Error al buscar ${tipo}. Status: ${resp.status}, Respuesta: ${errorText}`);
            return;
        }

        const data = await resp.json();
        const resultados = Array.isArray(data) ? data : (data ? [data] : []);

        if (resultados.length === 0) {
            selectElement.innerHTML = '<option>No se encontraron resultados que coincidan.</option>';
            selectElement.className = "form-select mb-2 text-warning";
            return;
        }

        selectElement.innerHTML = ''; // Limpiar opciones
        selectElement.className = "form-select mb-2";

        resultados.forEach(item => {
            const option = document.createElement('option');
            option.value = (tipo === 'empleado') ? item.idEmpleado : item.idCliente;
            // Aseguramos que el ID se muestre en el texto para facilitar la depuración
            option.textContent = `(ID: ${option.value}) ${item.nombre} ${item.apellido || ''} - DNI: ${item.dni}`;
            selectElement.appendChild(option);
        });

        if (resultados.length > 0) {
             selectElement.selectedIndex = 0;
             seleccionarEntidad(tipo);
        }


    } catch (err) {
        console.error(`Error en buscarEntidad (${tipo}):`, err);
        selectElement.innerHTML = '<option>Error de red o procesamiento. Revise la consola.</option>';
        selectElement.className = "form-select mb-2 text-danger";
    }
}

/**
 * Asigna la entidad (Empleado o Cliente) seleccionada del <select> a los campos ocultos.
 * (Esta función no se modifica)
 */
function seleccionarEntidad(tipo) {
    const selectId = (tipo === 'empleado') ? 'resultadoEmpleado' : 'resultadoCliente';
    const hiddenInputId = (tipo === 'empleado') ? 'idEmpleadoAsignado' : 'idClienteAsignado';
    const displayId = (tipo === 'empleado') ? 'empleadoSeleccionado' : 'clienteSeleccionado';

    const selectElement = document.getElementById(selectId);
    const selectedOption = selectElement.options[selectElement.selectedIndex];

    if (selectedOption && selectedOption.value && !isNaN(parseInt(selectedOption.value))) {
        document.getElementById(hiddenInputId).value = selectedOption.value;
        document.getElementById(displayId).textContent = `Seleccionado: ${selectedOption.textContent}`;
        document.getElementById(displayId).className = "mt-2 text-success fw-bold";
    } else {
        document.getElementById(hiddenInputId).value = ''; 
        document.getElementById(displayId).textContent = `No se ha seleccionado ${tipo} válido.`;
        document.getElementById(displayId).className = "mt-2 text-danger fw-bold";
    }
}

/**
 * Función principal para GUARDAR o ACTUALIZAR el Servicio.
 */
async function guardarServicio() {
    hideError(); // Ocultar errores anteriores
    
    const idServicio = document.getElementById("idServicio").value || null;
    const idEmpleado = document.getElementById("idEmpleadoAsignado").value;
    const idCliente = document.getElementById("idClienteAsignado").value;

    // --- VALIDACIÓN ---
    if (!idEmpleado || isNaN(parseInt(idEmpleado))) {
        displayError("Debe seleccionar un Empleado válido.");
        return;
    }
    if (!idCliente || isNaN(parseInt(idCliente))) {
        displayError("Debe seleccionar un Cliente válido.");
        return;
    }

    // --- CONSTRUCCIÓN DEL OBJETO SERVICIO (Mapeo plano a IDs) ---
    const servicio = {
        idServicio: idServicio ? parseInt(idServicio) : null,
        nombreServicio: document.getElementById("nombreServicio").value,
        precio: parseFloat(document.getElementById("precioServicio").value) || 0,
        descripcionServicio: document.getElementById("descripcionServicio").value,
        
        // Enviamos los IDs como campos planos, coincidiendo con el modelo Java
        idEmpleado: parseInt(idEmpleado),
        idCliente: parseInt(idCliente)
    };

    // Determinar método (POST o PUT) y URL
    const isEditing = !!idServicio;
    const method = isEditing ? "PUT" : "POST";
    const url = isEditing ? `${apiServicio}/actualizarS` : `${apiServicio}/registrarS`;

    try {
        const resp = await fetch(url, {
            method: method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(servicio)
        });

        if (!resp.ok) {
            // Intentar obtener el error del cuerpo de la respuesta
            let serverError = `Error ${resp.status} Interno del Servidor.`;
            try {
                // Si el servidor devuelve un cuerpo de texto con el error, lo usamos
                serverError = await resp.text();
            } catch (e) {
                // Si falla al leer el texto, mantenemos el mensaje genérico
                console.warn("No se pudo leer el cuerpo de error del servidor.");
            }
            
            console.error(`Error ${resp.status}: ${serverError}`);
            displayError(`Error al guardar: ${serverError}. (Verifique la existencia de ID Cliente/Empleado en DB)`);
            
            // Lanza el error para detener el flujo de ejecución
            throw new Error(`Error ${resp.status}: ${serverError}`);
        }

        console.log(`Servicio ${isEditing ? 'actualizado' : 'registrado'} correctamente.`);
        
        window.location.href = "servicios.html";

    } catch (err) {
        console.error("Error en guardarServicio:", err);
        // Si el error ya fue manejado y mostrado, no hacemos nada más, sino mostramos un error de red/código
        if (!document.getElementById('error-message').classList.contains('d-none')) {
             console.log("Error ya mostrado en la interfaz.");
        } else {
             displayError(`Fallo de red o código: ${err.message}`);
        }
    }
}
