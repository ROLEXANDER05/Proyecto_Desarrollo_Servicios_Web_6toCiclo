// --- CONFIGURACIÓN DE RUTAS ---
// ¡IMPORTANTE! Aseguramos que todas las rutas lleven /taller/ según tu estructura.
const API_EMPLEADOS_BUSCAR_NOMBRE = '/ProyectoDSW2/taller/empleado/buscar/nombre'; 
const API_REPORTE_SERVICIOS_EMPLEADO = '/ProyectoDSW2/taller/servicio/buscarS/idEmpS'; 

// --- CACHE DE EMPLEADOS ---
let empleadosCache = []; 

// --- FUNCIÓN DE INICIALIZACIÓN ---

function setupInitialState() {
    const reporteContainer = document.getElementById('reporteIndividualContainer');
    const loadingSpinner = document.getElementById('loading-spinner');
    if (reporteContainer) reporteContainer.classList.add('hidden');
    if (loadingSpinner) loadingSpinner.classList.add('hidden');
}

// Inicializar estado de la UI
window.onload = setupInitialState; 

// --- FUNCIONES DE BÚSQUEDA Y REPORTE ---

/**
 * Realiza una llamada al endpoint /empleado/buscar/nombre/{nombre} para buscar empleados 
 * y muestra las sugerencias, incluyendo el nombre completo y el ID/DNI.
 * @param {string} input - Texto ingresado por el usuario.
 */
window.buscarEmpleadosAutocomplete = async function(input) {
    const resultsContainer = document.getElementById('autocompleteResults');
    const busquedaInput = document.getElementById('busquedaEmpleadoInput');
    const normalizedInput = input.trim();

    // Ocultar resultados si el input es muy corto
    if (normalizedInput.length < 2) {
        resultsContainer.innerHTML = '';
        resultsContainer.classList.add('hidden');
        return;
    }

    try {
        // Tu endpoint usa @PathParam, por lo que incluimos el texto de búsqueda en la URL
        const response = await fetch(`${API_EMPLEADOS_BUSCAR_NOMBRE}/${encodeURIComponent(normalizedInput)}`);
        
        if (!response.ok) {
            throw new Error(`Error en el servidor: ${response.status} ${response.statusText}`);
        }

        const empleados = await response.json();
        empleadosCache = empleados;

        resultsContainer.innerHTML = '';

        if (empleados.length > 0) {
            empleados.forEach(empleado => {
                
                // *** CORRECCIÓN CLAVE: Usamos 'nombre' y 'apellido' de tu modelo Java ***
                const nombreCompleto = `${empleado.nombre || ''} ${empleado.apellido || ''}`;
                
                const item = document.createElement('div');
                item.className = 'autocomplete-item cursor-pointer p-2 hover:bg-indigo-100 rounded-md transition-colors';
                
                // *** CORRECCIÓN CLAVE: Usamos 'idEmpleado' y 'dni' de tu modelo Java ***
                const displayId = empleado.idEmpleado || 'N/A'; // ID interno del sistema
                const displayDni = empleado.dni || 'N/A';
                
                // Mostramos Nombre Completo, ID (interno) y DNI para facilitar la identificación
                item.textContent = `${nombreCompleto} (ID: ${displayId} | DNI: ${displayDni})`;
                
                item.onclick = () => {
                    // Rellenamos el input con el nombre completo y el ID interno (ID del sistema)
                    busquedaInput.value = `${nombreCompleto} (ID: ${displayId})`; 
                    resultsContainer.classList.add('hidden'); 
                    
                    // Enviamos el ID INTERNO del empleado a la función de reporte
                    generarReporteEmpleado(empleado.idEmpleado, empleado);
                };
                resultsContainer.appendChild(item);
            });
            resultsContainer.classList.remove('hidden');
        } else {
            resultsContainer.innerHTML = `<div class="p-2 text-gray-500">No se encontraron empleados.</div>`;
            resultsContainer.classList.remove('hidden');
        }

    } catch (error) {
        console.error("Error al buscar empleados:", error);
        resultsContainer.innerHTML = `<div class="p-2 text-red-500">Error: No se pudo conectar con el servicio de búsqueda de empleados.</div>`;
        resultsContainer.classList.remove('hidden');
    }
}

/**
 * Genera y muestra el reporte de servicios para un empleado específico
 * haciendo una llamada al endpoint /servicio/buscarS/idEmpS/{id}.
 * @param {number} empleadoId - El ID interno del empleado (idEmpleado en tu REST).
 * @param {Object} empleadoData - Los datos del empleado.
 */
async function generarReporteEmpleado(empleadoId, empleadoData) {
    const loadingSpinner = document.getElementById('loading-spinner');
    const reporteContainer = document.getElementById('reporteIndividualContainer');
    const serviciosBody = document.getElementById('serviciosRealizadosBody');
    const empleadoNombreReporte = document.getElementById('empleadoNombreReporte');
    const totalServiciosEl = document.getElementById('totalServicios');

    // Validación CRÍTICA: Si el ID es nulo o indefinido, detener y mostrar error
    if (!empleadoId) {
        console.error("Error crítico: El ID del empleado es nulo o indefinido.");
        loadingSpinner.classList.add('hidden');
        // Usamos el nombre del empleado para el mensaje de error, si está disponible
        const errorNombre = `${empleadoData.nombre || ''} ${empleadoData.apellido || ''}`;
        empleadoNombreReporte.textContent = `Error al obtener reporte para ${errorNombre}.`;
        serviciosBody.innerHTML = '<tr><td colspan="5" class="text-center text-red-500 p-4">Error: ID del empleado no disponible para generar el reporte.</td></tr>';
        reporteContainer.classList.remove('hidden');
        return;
    }
    
    // Ocultar reporte previo y MOSTRAR spinner
    reporteContainer.classList.add('hidden');
    loadingSpinner.classList.remove('hidden');
    serviciosBody.innerHTML = '';
    totalServiciosEl.innerHTML = '';
    
    try {
        // 1. Mostrar nombre del empleado seleccionado en el título del reporte
        const nombreCompleto = `${empleadoData.nombre || ''} ${empleadoData.apellido || ''}`;
        empleadoNombreReporte.textContent = `${nombreCompleto} (ID: ${empleadoId})`;

        // 2. Consultar la API de servicios realizados
        // Ruta corregida: /ProyectoDSW2/taller/servicio/buscarS/idEmpS/{id}
        const response = await fetch(`${API_REPORTE_SERVICIOS_EMPLEADO}/${empleadoId}`);

        if (!response.ok) {
            throw new Error(`Error en el servidor al obtener reporte: ${response.status} ${response.statusText}`);
        }

        const servicios = await response.json(); 

        let totalServiciosRealizados = 0;
        let costoTotal = 0;
        let rowsHtml = '';

        if (servicios.length === 0) {
            rowsHtml = '<tr><td colspan="5" class="text-center text-gray-500 p-4">Este empleado no ha realizado servicios registrados.</td></tr>';
        } else {
            servicios.forEach(servicio => {
                // Asumiendo que el modelo Servicio tiene 'precio' o 'costo'
                const costo = parseFloat(servicio.precio || servicio.costo || 0); 
                totalServiciosRealizados++;
                costoTotal += costo;

                // Asumiendo que el campo de la fecha es 'fecha'
                const fechaDisplay = servicio.fecha ? new Date(servicio.fecha).toLocaleDateString() : 'N/A';
                
                // Asumiendo que el nombre del servicio es 'nombre' o 'nombreServicio'
                const nombreServicio = servicio.nombre || servicio.nombreServicio || 'Servicio sin nombre';
                
                // Usamos el idCliente si existe
                const clienteDisplay = servicio.idCliente ? `ID Cliente: ${servicio.idCliente}` : 'N/A';
                
                // Usamos idServicio o id para el ID del servicio
                const idServicio = servicio.idServicio || servicio.id || 'N/A';

                rowsHtml += `
                    <tr>
                        <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${idServicio}</td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${nombreServicio}</td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${fechaDisplay}</td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm font-bold text-green-700">S/. ${costo.toFixed(2)}</td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${clienteDisplay}</td>
                    </tr>
                `;
            });
        }
        
        serviciosBody.innerHTML = rowsHtml;

        // Mostrar el total
        totalServiciosEl.innerHTML = `
            <span class="font-semibold text-lg">Total de Servicios: ${totalServiciosRealizados}</span> 
            <span class="mx-4 text-gray-400">|</span> 
            <span class="font-bold text-xl text-indigo-700">Total Acumulado de Costos: S/. ${costoTotal.toFixed(2)}</span>
        `;
        
    } catch (error) {
        console.error("Error al generar el reporte del empleado:", error);
        serviciosBody.innerHTML = '<tr><td colspan="5" class="text-center text-red-500 p-4">Error: No se pudo obtener el reporte del servidor. Verifique el log del servidor.</td></tr>';
        totalServiciosEl.innerHTML = '<span class="text-red-600">No se pudieron calcular los totales.</span>';
    } finally {
        loadingSpinner.classList.add('hidden');
        reporteContainer.classList.remove('hidden');
    }
}
