<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Inicio - Taller de Citas</title>
    
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" 
          rel="stylesheet" 
          integrity="sha384-QWTKZyjpPEjISv5WaRU9OFeRpok6YctnYmDr5pNlyT2bRjXh0JMhjY6hW+ALEwIH" 
          crossorigin="anonymous">
</head>

<body onload="loadLayout()"> 

    <div id="header-placeholder">
        </div>

    <div class="container mt-4">
        <h1 class="mb-4 text-primary">Bienvenido al Sistema de Citas</h1>
        <p class="lead">
            Utiliza el menú de navegación para acceder a la gestión de Empleados, Clientes y Servicios. 
            Todas las vistas consumen los endpoints REST que creaste.
        </p>
        
        <div class="alert alert-info mt-5" role="alert">
            <p>Para ver un ejemplo, haz clic en el enlace "Empleados".</p>
        </div>
    </div>
    
    <div id="footer-placeholder">
        </div>

    <script src="js/layout.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js" 
            integrity="sha384-YvpcrYf0tY3lHB60NNkmXc5s9fDVZLESaAA55NDzOxhy9GkcIdslK1eN7N6jIeHz" 
            crossorigin="anonymous">
    </script>
</body>
</html>