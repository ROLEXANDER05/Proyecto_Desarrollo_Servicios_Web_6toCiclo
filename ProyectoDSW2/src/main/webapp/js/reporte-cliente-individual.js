// --- CONFIGURACIÓN DE RUTAS ---
// ¡IMPORTANTE! Aseguramos que todas las rutas lleven /taller/ según tu estructura.
const API_CLIENTES_BUSCAR_NOMBRE = '/ProyectoDSW2/taller/cliente/buscar/nombreC'; 
const API_REPORTE_SERVICIOS_CLIENTE = '/ProyectoDSW2/taller/servicio/buscarS/idCliS'; 

// --- CACHE DE CLIENTES ---
let clientesCache = []; 

// --- FUNCIÓN DE INICIALIZACIÓN ---
function setupInitialState() {
    const reporteContainer = document.getElementById('reporteIndividualContainer');
    const loadingSpinner = document.getElementById('loading-spinner');
    if (reporteContainer) reporteContainer.classList.add('hidden');
    if (loadingSpinner) loadingSpinner.classList.add('hidden');
}

// Inicializar estado de la UI al cargar
document.addEventListener('DOMContentLoaded', setupInitialState); 

// --- FUNCIONES DE BÚSQUEDA Y REPORTE ---

/**
 * Realiza una llamada al endpoint /cliente/buscar/nombre/{nombre} para buscar clientes 
 * y muestra las sugerencias, incluyendo el nombre completo y el ID/DNI.
 * @param {string} input - Texto ingresado por el usuario.
 */
window.buscarClientesAutocomplete = async function(input) {
    const resultsContainer = document.getElementById('autocompleteResults');
    const busquedaInput = document.getElementById('busquedaClienteInput');
    const normalizedInput = input.trim();

    // Ocultar resultados si el input es muy corto
    if (normalizedInput.length < 2) {
        resultsContainer.innerHTML = '';
        resultsContainer.classList.add('hidden');
        return;
    }

    try {
        // Incluimos el texto de búsqueda en la URL
        const response = await fetch(`${API_CLIENTES_BUSCAR_NOMBRE}/${encodeURIComponent(normalizedInput)}`);
        
        if (!response.ok) {
            throw new Error(`Error en el servidor: ${response.status} ${response.statusText}`);
        }

        const clientes = await response.json();
        clientesCache = clientes;

        resultsContainer.innerHTML = '';

        if (clientes.length > 0) {
            clientes.forEach(cliente => {
                const nombreCompleto = `${cliente.nombre || ''} ${cliente.apellido || ''}`;
                const item = document.createElement('div');
                item.className = 'autocomplete-item cursor-pointer p-2 hover:bg-indigo-100 rounded-md transition-colors';
                const displayId = cliente.idCliente || 'N/A';
                const displayDni = cliente.dni || 'N/A';

                item.textContent = `${nombreCompleto} (ID: ${displayId} | DNI: ${displayDni})`;
                
                item.onclick = () => {
                    busquedaInput.value = `${nombreCompleto} (ID: ${displayId})`; 
                    resultsContainer.classList.add('hidden'); 
                    generarReporteCliente(cliente.idCliente, cliente);
                };
                resultsContainer.appendChild(item);
            });
            resultsContainer.classList.remove('hidden');
        } else {
            resultsContainer.innerHTML = `<div class="p-2 text-gray-500">No se encontraron clientes.</div>`;
            resultsContainer.classList.remove('hidden');
        }

    } catch (error) {
        console.error("Error al buscar clientes:", error);
        resultsContainer.innerHTML = `<div class="p-2 text-red-500">Error: No se pudo conectar con el servicio de búsqueda de clientes.</div>`;
        resultsContainer.classList.remove('hidden');
    }
}

/**
 * Genera y muestra el reporte de servicios para un cliente específico
 * haciendo una llamada al endpoint /servicio/buscarS/idClienteS/{id}.
 * @param {number} clienteId - El ID interno del cliente (idCliente en tu REST).
 * @param {Object} clienteData - Los datos del cliente.
 */
async function generarReporteCliente(clienteId, clienteData) {
    const loadingSpinner = document.getElementById('loading-spinner');
    const reporteContainer = document.getElementById('reporteIndividualContainer');
    const serviciosBody = document.getElementById('serviciosRealizadosBody');
    const clienteNombreReporte = document.getElementById('clienteNombreReporte');
    const totalServiciosEl = document.getElementById('totalServicios');

    // Validación CRÍTICA: Si el ID es nulo o indefinido, detener y mostrar error
    if (!clienteId) {
        console.error("Error crítico: El ID del cliente es nulo o indefinido.");
        loadingSpinner.classList.add('hidden');
        const errorNombre = `${clienteData.nombre || ''} ${clienteData.apellido || ''}`;
        clienteNombreReporte.textContent = `Error al obtener reporte para ${errorNombre}.`;
        serviciosBody.innerHTML = '<tr><td colspan="5" class="text-center text-red-500 p-4">Error: ID del cliente no disponible para generar el reporte.</td></tr>';
        reporteContainer.classList.remove('hidden');
        return;
    }
    
    // Ocultar reporte previo y MOSTRAR spinner
    reporteContainer.classList.add('hidden');
    loadingSpinner.classList.remove('hidden');
    serviciosBody.innerHTML = '';
    totalServiciosEl.innerHTML = '';
    
    try {
        const nombreCompleto = `${clienteData.nombre || ''} ${clienteData.apellido || ''}`;
        clienteNombreReporte.textContent = `${nombreCompleto} (ID: ${clienteId})`;

        const response = await fetch(`${API_REPORTE_SERVICIOS_CLIENTE}/${clienteId}`);

        if (!response.ok) {
            throw new Error(`Error en el servidor al obtener reporte: ${response.status} ${response.statusText}`);
        }

        const servicios = await response.json(); 

        let totalServiciosRealizados = 0;
        let costoTotal = 0;
        let rowsHtml = '';

        if (servicios.length === 0) {
            rowsHtml = '<tr><td colspan="5" class="text-center text-gray-500 p-2">Este cliente no tiene servicios registrados.</td></tr>';
        } else {
            const servicioPromises = servicios.map(async (servicio) => {
                const costo = parseFloat(servicio.precio || servicio.costo || 0); 
                totalServiciosRealizados++;
                costoTotal += costo;

                const fechaDisplay = servicio.fecha ? new Date(servicio.fecha).toLocaleDateString() : 'N/A';
                const nombreServicio = servicio.nombre || servicio.nombreServicio || 'Servicio sin nombre';
                const idEmpleado = servicio.idEmpleado || 'N/A';
                const empleadoDisplay = `ID Empleado: ${idEmpleado}`;
                const idServicio = servicio.idServicio || servicio.id || 'N/A';

                // Sin padding, estilo tipo Excel
                return `
                    <tr>
                        <td>${idServicio}</td>
                        <td>${nombreServicio}</td>
                        <td>${fechaDisplay}</td>
                        <td>S/. ${costo.toFixed(2)}</td>
                        <td>${empleadoDisplay}</td>
                    </tr>
                `;
            });
            rowsHtml = (await Promise.all(servicioPromises)).join('');
        }
        
        serviciosBody.innerHTML = rowsHtml;

        totalServiciosEl.innerHTML = `
            <span class="font-semibold text-base">Total de Servicios: ${totalServiciosRealizados}</span> 
            <span class="mx-4 text-gray-400">|</span> 
            <span class="font-bold text-lg text-indigo-700">Total Acumulado: S/. ${costoTotal.toFixed(2)}</span>
        `;
        
    } catch (error) {
        console.error("Error al generar el reporte del cliente:", error);
        serviciosBody.innerHTML = '<tr><td colspan="5" class="text-center text-red-500 p-4">Error: No se pudo obtener el reporte del servidor. Verifique el log.</td></tr>';
        totalServiciosEl.innerHTML = '<span class="text-red-600">No se pudieron calcular los totales.</span>';
    } finally {
        loadingSpinner.classList.add('hidden');
        reporteContainer.classList.remove('hidden');
    }
}
