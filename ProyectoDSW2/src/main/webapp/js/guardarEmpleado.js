// src/main/webapp/js/guardarEmpleado.js

// 🚨 IMPORTANTE: Asegúrate de que esta URL base coincida con tu endpoint JAX-RS
const apiBase = "http://localhost:8282/ProyectoDSW2/taller/empleado";

// Función que se ejecuta al cargar la página
async function inicializarFormulario() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    const titulo = document.getElementById("titulo-form");
    const btnGuardar = document.getElementById("btnGuardar");

    if (id) {
        // Modo EDITAR
        titulo.textContent = "Editar Empleado";
        btnGuardar.textContent = "Actualizar";
        document.getElementById("idEmpleado").value = id;
        cargarEmpleado(id);
    } else {
        // Modo REGISTRAR
        titulo.textContent = "Registrar Empleado";
        btnGuardar.textContent = "Guardar";
    }
}

// Carga los datos de un empleado para edición
async function cargarEmpleado(id) {
    try {
        const resp = await fetch(`${apiBase}/buscar/${id}`);
        if (!resp.ok) throw new Error(`Error al cargar el empleado. Status: ${resp.status}`);
        const empleado = await resp.json();

        // Llenar los campos del formulario
        document.getElementById("dni").value = empleado.dni || '';
        document.getElementById("nombre").value = empleado.nombre || '';
        document.getElementById("apellido").value = empleado.apellido || '';
        document.getElementById("cargo").value = empleado.cargo || '';
        document.getElementById("telefono").value = empleado.telefono || '';
        document.getElementById("email").value = empleado.email || '';
    } catch (err) {
        console.error("Error al cargar empleado:", err);
        alert("Error al cargar datos del empleado para edición.");
    }
}

// Función principal para enviar o actualizar datos
async function guardarEmpleado() {
    // 1. Obtener datos del formulario
    const empleado = {
        idEmpleado: document.getElementById("idEmpleado").value || null,
        dni: document.getElementById("dni").value.trim(),
        nombre: document.getElementById("nombre").value.trim(),
        apellido: document.getElementById("apellido").value.trim(),
        cargo: document.getElementById("cargo").value.trim(),
        telefono: document.getElementById("telefono").value.trim(),
        email: document.getElementById("email").value.trim()
    };

    // 2. 🚨 VALIDACIÓN MÍNIMA
    if (!empleado.dni || !empleado.nombre || !empleado.apellido || !empleado.cargo) {
        alert("Por favor, complete los campos DNI, Nombre, Apellido y Cargo.");
        return;
    }
    
    // 3. Determinar el método (PUT para editar, POST para registrar)
    const isEditing = empleado.idEmpleado && empleado.idEmpleado !== "0";
    const method = isEditing ? "PUT" : "POST";
    const url = isEditing
        ? `${apiBase}/actualizar`
        : `${apiBase}/registrar`;

    try {
        const resp = await fetch(url, {
            method: method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(empleado)
        });

        if (!resp.ok) {
            const serverError = await resp.text();
            throw new Error(`Error ${resp.status}: ${serverError}`);
        }
        
        alert(`Empleado ${isEditing ? 'actualizado' : 'registrado'} correctamente.`);
        
        // Regresar a la vista de listado
        window.location.href = "empleados.html";
    } catch (err) {
        console.error("Error al guardar empleado:", err);
        alert(`Hubo un error al guardar el empleado: ${err.message}`);
    }
}