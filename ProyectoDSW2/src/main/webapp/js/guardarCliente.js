// src/main/webapp/js/guardarCliente.js

// 🚨 IMPORTANTE: Debe coincidir con la URL base definida en clientes-api.js
const apiBase = "http://localhost:8282/ProyectoDSW2/taller/cliente";

/**
 * Función que se ejecuta al cargar la página. 
 * Detecta si es modo edición (hay 'id' en la URL) o registro.
 */
async function inicializarFormulario() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    const titulo = document.getElementById("titulo-form");
    const btnGuardar = document.getElementById("btnGuardar");

    if (id) {
        // Modo EDITAR
        titulo.textContent = "Editar Cliente";
        btnGuardar.textContent = "Actualizar";
        document.getElementById("idCliente").value = id;
        cargarCliente(id);
    } else {
        // Modo REGISTRAR
        titulo.textContent = "Registrar Cliente";
        btnGuardar.textContent = "Guardar";
    }
}

/**
 * Carga los datos de un cliente existente para su edición.
 * Llama al endpoint GET /buscarC/{id}
 */
async function cargarCliente(id) {
    try {
        // Endpoint: @Path("/buscarC/{id}")
        const resp = await fetch(`${apiBase}/buscarC/${id}`); 
        
        if (!resp.ok) {
            // Manejamos el 404 si el cliente no existe
            const errorBody = resp.status !== 404 ? await resp.text() : 'Cliente no encontrado (404)';
            throw new Error(`Error ${resp.status}: ${errorBody}`);
        }
        
        const cliente = await resp.json();

        // Llenar los campos del formulario con los datos del cliente
        document.getElementById("dni").value = cliente.dni || '';
        document.getElementById("nombre").value = cliente.nombre || '';
        document.getElementById("apellido").value = cliente.apellido || '';
        document.getElementById("telefono").value = cliente.telefono || '';
        document.getElementById("email").value = cliente.email || '';

    } catch (err) {
        console.error("Error al cargar cliente:", err);
        alert(`Error al cargar datos del cliente para edición: ${err.message}.`);
        // Opcional: Redirigir si falla la carga
        window.location.href = "clientes.html"; 
    }
}

/**
 * Función principal para enviar o actualizar datos del cliente.
 * Se llama al enviar el formulario (onsubmit).
 */
async function guardarCliente(event) {
    // Previene el envío por defecto del formulario (que recarga la página)
    if (event) event.preventDefault(); 

    // 1. Obtener datos del formulario
    const cliente = {
        // Si estamos editando, idCliente tendrá un valor; si estamos registrando, será null
        idCliente: document.getElementById("idCliente").value || null,
        dni: document.getElementById("dni").value.trim(),
        nombre: document.getElementById("nombre").value.trim(),
        apellido: document.getElementById("apellido").value.trim(),
        telefono: document.getElementById("telefono").value.trim(),
        email: document.getElementById("email").value.trim()
    };

    // 2. VALIDACIÓN BÁSICA
    if (!cliente.dni || !cliente.nombre || !cliente.apellido) {
        alert("Por favor, complete los campos DNI, Nombre y Apellido.");
        return;
    }
    
    // 3. Determinar el método y la URL
    const isEditing = cliente.idCliente && cliente.idCliente !== "0" && cliente.idCliente !== "";
    const method = isEditing ? "PUT" : "POST";
    const url = isEditing
        ? `${apiBase}/actualizar` // Endpoint PUT /actualizar
        : `${apiBase}/registrarC`; // Endpoint POST /registrarC

    try {
        const resp = await fetch(url, {
            method: method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(cliente)
        });

        if (!resp.ok) {
            const serverError = await resp.text();
            throw new Error(`Error ${resp.status}: ${serverError}`);
        }
        
        alert(`Cliente ${isEditing ? 'actualizado' : 'registrado'} correctamente.`);
        
        // Regresar a la vista de listado
        window.location.href = "clientes.html";
    } catch (err) {
        console.error("Error al guardar cliente:", err);
        alert(`Hubo un error al guardar el cliente: ${err.message}`);
    }
}

// Inicia la lógica del formulario al cargar la ventana
window.addEventListener('load', inicializarFormulario);
