package com.taller.citas.rest;

import java.util.List;
import javax.ws.rs.*;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;

import com.taller.citas.interfaces.IEmpleado;
import com.taller.citas.impl.EmpleadoImpl;
import com.taller.citas.model.Empleado;

@Path("/empleado")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class EmpleadoRest {

    // Creamos la instancia del DAO (implementación)
    private IEmpleado empleadoImpl = new EmpleadoImpl();

    // Listar todos los empleados
    @GET
    @Path("/listar")
    public List<Empleado> listarEmpleados() {
        return empleadoImpl.listar();
    }

    // Registrar un nuevo empleado
    @POST
    @Path("/registrar")
    public Response registrarEmpleado(Empleado empleado) {
    	empleadoImpl.registrar(empleado);
        return Response.status(Response.Status.CREATED).entity("Empleado registrado correctamente").build();
    }

    // Buscar empleado por ID
    @GET
    @Path("/buscar/{id}")
    public Response buscarEmpleado(@PathParam("id") int id) {
        Empleado emp = empleadoImpl.buscarPorId(id);
        if (emp != null) {
            return Response.ok(emp).build();
        } else {
            return Response.status(Response.Status.NOT_FOUND).entity("Empleado no encontrado").build();
        }
    }
    
    
    //Buscar por nombree
    @GET
    @Path("/buscar/nombre/{nombre}")
    @Produces(MediaType.APPLICATION_JSON)
    public Response buscarPorNombre(@PathParam("nombre") String nombre) {
        List<Empleado> lista = empleadoImpl.buscarPorNombre(nombre);
        return Response.ok(lista).build();
    }

    
    // Actualizar empleado
    @PUT
    @Path("/actualizar")
    public Response actualizarEmpleado(Empleado empleado) {
    	empleadoImpl.actualizar(empleado);
        return Response.ok("Empleado actualizado correctamente").build();
    }

    // Eliminar empleado
    @DELETE
    @Path("/eliminar/{id}")
    public Response eliminarEmpleado(@PathParam("id") int id) {
    	empleadoImpl.eliminar(id);
        return Response.ok("Empleado eliminado correctamente").build();
    }
}
