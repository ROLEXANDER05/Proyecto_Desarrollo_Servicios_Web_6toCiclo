// src/main/webapp/js/layout.js
// 🚨 IMPORTANTE: Reemplaza "ProyectoDSW2" con el nombre exacto de tu Context Path si es diferente.
const CONTEXT_PATH = "/ProyectoDSW2"; 

async function loadFragment(elementId, fragmentPath) {
    try {
        // 🟢 CORRECCIÓN: Usar la ruta absoluta desde el Context Path
        const path = `${CONTEXT_PATH}/fragments/${fragmentPath}`; 
        
        const response = await fetch(path); 
        
        if (!response.ok) {
            // Mantenemos la sintaxis correcta de Template Literal
            throw new Error(`Error al cargar el fragmento: ${path}. Status: ${response.status}`);
        }
        
        const html = await response.text();
        document.getElementById(elementId).innerHTML = html;
    } catch (error) {
        console.error("Error en loadFragment:", error);
        const placeholder = document.getElementById(elementId);
        if (placeholder) {
            placeholder.innerHTML = `<div class="alert alert-danger" role="alert">Error al cargar ${fragmentPath}. Verifique la consola para la ruta de error.</div>`;
        }
    }
}

function loadLayout() {
    loadFragment('header-placeholder', 'navbar.html');
    loadFragment('footer-placeholder', 'footer.html');
}