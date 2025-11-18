// Configuración base de la API
const apiBase = "http://localhost:8282/ProyectoDSW2/taller/empleado";

/**
 * 1. LISTAR EMPLEADOS
 * Obtiene la lista completa de empleados desde el endpoint REST y 
 * renderiza la tabla.
 */
async function listarEmpleados() {
	  try {
	    const resp = await fetch(`${apiBase}/listar`); 
	    
	    if (!resp.ok) throw new Error("Error al obtener empleados");

	    const empleados = await resp.json();
	    const tbody = document.getElementById("empleados-body");
	    tbody.innerHTML = "";

	    empleados.forEach(e => {
            // Usando Template Strings (comillas invertidas `) para evitar errores de sintaxis
	    	      const fila = `
                <tr>
                    <td>${e.idEmpleado}</td>
                    <td>${e.dni}</td>
                    <td>${e.nombre}</td>
                    <td>${e.apellido}</td>
                    <td>${e.cargo}</td>
                    <td>${e.telefono}</td>
                    <td>${e.email}</td>
                    <td>
                        <!-- Botones de acción. Añadido margen 'me-2' para separación visual -->
                        <button class="btn btn-primary btn-sm me-2" onclick="editarEmpleado(${e.idEmpleado})">Editar</button>
                        <button class="btn btn-danger btn-sm" onclick="eliminarEmpleado(${e.idEmpleado})">Eliminar</button>
                    </td>
                </tr>
            `;
	    	      tbody.innerHTML += fila;
	    	    });

	  } catch (error) {
	    console.error("Error al listar empleados:", error);
        const tbody = document.getElementById("empleados-body");
        if(tbody) {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center text-danger">Error al cargar datos. Verifique la conexión al API.</td></tr>';
        }
	    console.warn("¡ATENCIÓN! No se pudieron cargar los empleados. Asegúrese de que el servidor JAX-RS esté corriendo.");
	  }
	}


/**
 * 2. EDITAR EMPLEADO
 * Redirige a guardarEmpleado.html adjuntando el ID para cargar los datos.
 * @param {number} idEmpleado 
 */
function editarEmpleado(idEmpleado) {
    // Busca la ruta base (e.g., /ProyectoDSW2/vistasEmpleado)
    const currentPath = window.location.pathname;
    const basePath = currentPath.substring(0, currentPath.lastIndexOf('/'));
    
    // Redirige al formulario de guardado/edición con el ID en el parámetro 'id'
    window.location.href = `${basePath}/guardarEmpleado.html?id=${idEmpleado}`;
}


/**
 * 3. ELIMINAR EMPLEADO
 * Llama al endpoint DELETE para eliminar un empleado por ID.
 * @param {number} id 
 */
async function eliminarEmpleado(id) {
	  if (!confirm("¿Seguro que deseas eliminar este empleado?")) {
	    return;
	  }

	  try {
	    const resp = await fetch(`${apiBase}/eliminar/${id}`, {
	      method: "DELETE",
	    });

	    if (resp.ok) {
	      alert("Empleado eliminado correctamente.");
	      listarEmpleados(); // Refresca la lista
	    } else {
	      const error = await resp.text();
	      console.error("Error al eliminar:", error);
	      alert("Error al eliminar el empleado: " + error);
	    }
	  } catch (error) {
	    console.error("Error de conexión:", error);
	    alert("No se pudo conectar con el servidor.");
	  }
	}


/**
 * 4. BUSCAR EMPLEADO
 * Realiza una búsqueda por ID o por nombre.
 */
async function buscarEmpleado() {
	  const texto = document.getElementById("busqueda").value.trim();
	  const cuerpo = document.getElementById("empleados-body");

	  if (texto === "") {
	    listarEmpleados(); // Si está vacío, muestra todos
	    return;
	  }

	  try {
	    let url = "";
	    if (/^\d+$/.test(texto)) {
	      // Buscar por ID
	      url = `${apiBase}/buscar/${texto}`;
	    } else {
	      // Buscar por nombre
	      url = `${apiBase}/buscar/nombre/${texto}`;
	    }

	    const resp = await fetch(url);
	    if (!resp.ok) {
	      cuerpo.innerHTML = `<tr><td colspan="8" class="text-center text-muted">No se encontraron resultados</td></tr>`;
	      return;
	    }

	    const data = await resp.json();
	    // Asegura que 'empleados' siempre sea un array 
	    let empleados = Array.isArray(data) ? data : (data ? [data] : []); 

	    cuerpo.innerHTML = empleados.map(e => `
	      <tr>
	        <td>${e.idEmpleado}</td>
	        <td>${e.dni}</td>
	        <td>${e.nombre}</td>
	        <td>${e.apellido}</td>
	        <td>${e.cargo}</td>
	        <td>${e.telefono}</td>
	        <td>${e.email}</td>
	        <td>
	          <button class="btn btn-primary btn-sm me-2" onclick="editarEmpleado(${e.idEmpleado})">Editar</button>
	          <button class="btn btn-danger btn-sm" onclick="eliminarEmpleado(${e.idEmpleado})">Eliminar</button>
	        </td>
	      </tr>
	    `).join("");

	  } catch (error) {
	    console.error("Error al buscar empleado:", error);
	    cuerpo.innerHTML = `<tr><td colspan="8" class="text-center text-danger">Error al buscar empleados</td></tr>`;
	  }
	}
