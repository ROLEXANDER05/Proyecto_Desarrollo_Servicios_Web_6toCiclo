// 🚨 La base de la URL debe coincidir con el mapeo de tu aplicación JAX-RS
const apiBase = "http://localhost:8282/ProyectoDSW2/taller/cliente";

// ======================================
// 1. LÓGICA DE DIÁLOGOS PERSONALIZADOS (Reemplazo de alert/confirm)
// ======================================

/**
 * Muestra un diálogo de notificación o confirmación.
 * Esta función es necesaria para reemplazar alert() y confirm().
 * Requiere que el HTML tenga la estructura del modal con IDs: custom-dialog, dialog-title, etc.
 * @param {string} message Mensaje a mostrar.
 * @param {'alert'|'confirm'} type Tipo de diálogo.
 * @returns {Promise<boolean>} Resuelve a true si se confirma, false si se cancela (solo para 'confirm').
 */
function showCustomDialog(message, type = 'alert') {
    return new Promise(resolve => {
        const dialogOverlay = document.getElementById('custom-dialog');
        const dialogTitle = document.getElementById('dialog-title');
        const dialogMessage = document.getElementById('dialog-message');
        const dialogActions = document.getElementById('dialog-actions');

        // Si faltan elementos del modal, logueamos y resolvemos de forma segura
        if (!dialogOverlay || !dialogMessage || !dialogActions) {
            console.warn(`[Diálogo Faltante] Por favor, implementa el modal con ID 'custom-dialog' en el HTML. Mensaje: ${message}`);
            return resolve(type === 'confirm' ? true : true);
        }

        dialogTitle.textContent = type === 'alert' ? 'Notificación' : 'Confirmación';
        dialogMessage.textContent = message;
        dialogActions.innerHTML = '';
        
        const closeDialog = (result) => {
            dialogOverlay.style.display = 'none';
            resolve(result);
        };

        // Botón principal (Aceptar / OK)
        const okButton = document.createElement('button');
        okButton.className = 'btn btn-primary';
        okButton.textContent = 'Aceptar';
        okButton.onclick = () => closeDialog(true);
        dialogActions.appendChild(okButton);

        // Botón de cancelar (solo para confirm)
        if (type === 'confirm') {
            const cancelButton = document.createElement('button');
            cancelButton.className = 'btn btn-secondary';
            cancelButton.textContent = 'Cancelar';
            cancelButton.onclick = () => closeDialog(false);
            dialogActions.insertBefore(cancelButton, okButton);
        }

        dialogOverlay.style.display = 'flex'; // Mostrar el modal
    });
}


/**
 * ======================================
 * 2. LÓGICA CRUD DE CLIENTES
 * ======================================
 */


/**
 * Función principal para obtener y listar todos los clientes.
 */
async function listarClientes() {
    const cuerpoTabla = document.getElementById("clientes-body");
    cuerpoTabla.innerHTML = `<tr><td colspan="7" class="text-center text-muted">Cargando clientes...</td></tr>`;

    try {	
        // Endpoint: @Path("/listarC")
        const resp = await fetch(`${apiBase}/listarC`);
        
        if (!resp.ok) {
            throw new Error(`Error al obtener clientes: ${resp.status}`);
        }

        const clientes = await resp.json();
        
        if (clientes.length === 0) {
            cuerpoTabla.innerHTML = `<tr><td colspan="7" class="text-center text-muted">No hay clientes registrados.</td></tr>`;
            return;
        }

        cuerpoTabla.innerHTML = ""; // Limpiar antes de poblar
        clientes.forEach(c => {
            const fila = `
                <tr>
                    <td>${c.idCliente}</td>
                    <td>${c.dni}</td>
                    <td>${c.nombre}</td>
                    <td>${c.apellido}</td>
                    <td>${c.telefono}</td>
                    <td>${c.email}</td>
                    <td>
                        <button class="btn btn-primary btn-sm me-2" onclick="editarCliente(${c.idCliente})">Editar</button>
                        <button class="btn btn-danger btn-sm" onclick="eliminarCliente(${c.idCliente})">Eliminar</button>
                    </td>
                </tr>
            `;
            cuerpoTabla.innerHTML += fila;
        });

    } catch (error) {
        console.error("Error al listar clientes:", error);
        await showCustomDialog("Error: No se pudo conectar o listar clientes. Verifique la consola.", 'alert');
        cuerpoTabla.innerHTML = `<tr><td colspan="7" class="text-center text-danger">Error: No se pudo conectar con la API.</td></tr>`;
    }
}

/**
 * Función para buscar clientes por ID o Nombre.
 */
async function buscarCliente() {
    const texto = document.getElementById("busqueda").value.trim();
    const cuerpoTabla = document.getElementById("clientes-body");
    cuerpoTabla.innerHTML = `<tr><td colspan="7" class="text-center text-muted">Buscando...</td></tr>`;

    if (texto === "") {
        await listarClientes(); // Si está vacío, muestra todos
        return;
    }

    try {
        let url = "";
        // Intenta buscar por ID si es un número, o por nombre en caso contrario
        if (!isNaN(parseInt(texto))) {
            // Asumimos que si es un número, intentamos buscar por ID o DNI
            url = `${apiBase}/buscarC/${texto}`;	
        } else {
            // Si es texto (asumimos Nombre): Endpoint: /buscar/nombreC/{nom}
            url = `${apiBase}/buscar/nombreC/${texto}`;
        }

        const resp = await fetch(url);

        if (!resp.ok) {
            cuerpoTabla.innerHTML = `<tr><td colspan="7" class="text-center text-muted">No se encontraron resultados</td></tr>`;
            return;
        }

        const data = await resp.json();
        // Asegura que 'clientes' siempre sea un array
        let clientes = Array.isArray(data) ? data : (data ? [data] : []);

        if (clientes.length === 0) {
            cuerpoTabla.innerHTML = `<tr><td colspan="7" class="text-center text-muted">No se encontraron resultados</td></tr>`;
            return;
        }

        cuerpoTabla.innerHTML = clientes.map(c => `
            <tr>
                <td>${c.idCliente}</td>
                <td>${c.dni}</td>
                <td>${c.nombre}</td>
                <td>${c.apellido}</td>
                <td>${c.telefono}</td>
                <td>${c.email}</td>
                <td>
                    <button class="btn btn-primary btn-sm me-2" onclick="editarCliente(${c.idCliente})">Editar</button>
                    <button class="btn btn-danger btn-sm" onclick="eliminarCliente(${c.idCliente})">Eliminar</button>
                </td>
            </tr>
        `).join("");

    } catch (error) {
        console.error("Error al buscar cliente:", error);
        await showCustomDialog("Error al buscar clientes. Verifique la consola.", 'alert');
        cuerpoTabla.innerHTML = `<tr><td colspan="7" class="text-center text-danger">Error al buscar clientes</td></tr>`;
    }
}


/**
 * Redirige al formulario de edición con el ID del cliente.
 */
function editarCliente(idCliente) {
    // Redirige al formulario de guardado/edición con el ID
    window.location.href = `guardarCliente.html?id=${idCliente}`;
}


/**
 * Elimina un cliente por ID.
 */
async function eliminarCliente(id) {
    // Reemplazo de 'confirm()' por showCustomDialog
    const isConfirmed = await showCustomDialog(`¿Estás seguro de que deseas eliminar el cliente con ID ${id}?`, 'confirm');

    if (!isConfirmed) {
        return;
    }

    try {
        // Endpoint: @Path("/eliminar/{id}")
        const resp = await fetch(`${apiBase}/eliminar/${id}`, {
            method: "DELETE",
        });

        if (resp.ok) {
            // Reemplazo de 'alert()' por showCustomDialog
            await showCustomDialog("Cliente eliminado correctamente.", 'alert');
            listarClientes(); // Refresca la lista
        } else {
            const errorText = await resp.text();
            console.error("Error al eliminar:", errorText);
            // Reemplazo de 'alert()' por showCustomDialog
            await showCustomDialog(`Error al eliminar el cliente: ${errorText}`, 'alert');
        }
    } catch (error) {
        console.error("Error de conexión:", error);
        // Reemplazo de 'alert()' por showCustomDialog
        await showCustomDialog("No se pudo conectar con el servidor.", 'alert');
    }
}

/**
 * ======================================
 * 3. FUNCIÓN DE BÚSQUEDA PARA REPORTES (GLOBAL)
 * ======================================
 * Función adaptada para buscar y devolver un formato simple para el autocompletado del reporte.
 * Se define en el objeto 'window' para ser accesible globalmente desde cualquier otro script.
 * @param {string} queryText - Texto de búsqueda (DNI o Nombre).
 * @returns {Promise<Array<{idCliente: number, dni: string, nombreCompleto: string}>>} - Lista de clientes.
 */
window.buscarClientesParaReporte = async function(queryText) {
    const texto = queryText.trim();

    if (texto === "") {
        return [];
    }

    try {
        let url = "";
        // Asumimos que si es un número, intentamos buscar por ID o DNI
        if (!isNaN(parseInt(texto))) {
            url = `${apiBase}/buscarC/${texto}`;	
        } else {
            // Si es texto (asumimos Nombre)
            url = `${apiBase}/buscar/nombreC/${texto}`;
        }

        const resp = await fetch(url);
        
        if (!resp.ok) {
            return []; // No hay resultados o error 404/400
        }

        const data = await resp.json();
        let clientes = Array.isArray(data) ? data : (data ? [data] : []);

        // Mapeamos los resultados al formato que necesita el reporte:
        return clientes.map(c => ({
            idCliente: c.idCliente,
            dni: c.dni,
            nombreCompleto: `${c.nombre} ${c.apellido}` // Nombre + Apellido para el display
        }));

    } catch (error) {
        console.error("Error al buscar cliente para autocompletado:", error);
        return [];
    }
}
