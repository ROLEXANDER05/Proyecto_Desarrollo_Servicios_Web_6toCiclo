package com.taller.citas.rest;

import java.util.List;

import javax.ws.rs.Consumes;
import javax.ws.rs.DELETE;
import javax.ws.rs.GET;
import javax.ws.rs.POST;
import javax.ws.rs.PUT;
import javax.ws.rs.Path;
import javax.ws.rs.PathParam;
import javax.ws.rs.Produces;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;

import com.taller.citas.dto.ServicioCountDTO;
import com.taller.citas.impl.ServicioImpl;
import com.taller.citas.interfaces.IServicio;
import com.taller.citas.model.Servicio;

@Path("/servicio")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ServicioRest {
	
	private static IServicio iServicio = new ServicioImpl();

	@GET
	@Path("/listarS")
	public List<Servicio> listarServicio(){
		return iServicio.listar();
	}
	
	@POST
	@Path("/registrarS")
	public Response registrarServicio(Servicio servicio){
		iServicio.registrar(servicio);
		return Response
				.status(Response.Status.CREATED)
				.entity("Servicio registrado correctamente.")
				.build();
	}
	
	@GET
	@Path("/buscarS/{id}")
	public Response buscarServicio(@PathParam("id") Long id){
		Servicio ser = iServicio.buscarPorID(id);
		if(ser != null){
			return Response.ok(ser).build();
		} else {
			return Response
					.status(Response.Status.NOT_FOUND)
					.entity("Servicio no encontrado.")
					.build();
		}
	}

	@GET
	@Path("/buscarS/nombreS/{nom}")
	@Produces(MediaType.APPLICATION_JSON)
	public Response buscarNombre(@PathParam("nom") String nom){
		List<Servicio> lista = iServicio.buscarPorNombre(nom);
		return Response
				.ok(lista)
				.build();
	}
	
	@GET
	@Path("/buscarS/idEmpS/{id}")
	@Produces(MediaType.APPLICATION_JSON)
	public Response buscarIdEmpleado(@PathParam("id") int id){
		List<Servicio> lista = iServicio.buscarPorEmpleado(id);
		return Response
				.ok(lista)
				.build();
	}
	
	@GET
	@Path("/buscarS/idCliS/{id}")
	@Produces(MediaType.APPLICATION_JSON)
	public Response buscarIdCliente(@PathParam("id") int id){
		List<Servicio> lista = iServicio.buscarPorCliente(id);
		return Response
				.ok(lista)
				.build();
	}
	
	@PUT
	@Path("/actualizarS")
	public Response actualizarServicio(Servicio servicio){
		iServicio.actualizar(servicio);
		return Response
				.ok("Servicio actualizado correctamente")
				.build();
	}

	@DELETE
	@Path("/eliminar/{id}")
	public Response eliminarServicio(@PathParam("id") Long id){
		iServicio.eliminar(id);
		return Response
				.ok("Servicio eliminado Correctamente.")
				.build();
	}
	
	@GET
    @Path("/reportes/serviciosPorEmpleado")
    public List<ServicioCountDTO> serviciosPorEmpleado(){
        return iServicio.contarServiciosPorEmpleado();
    }

    @GET
    @Path("/reportes/serviciosPorCliente")
    public List<ServicioCountDTO> serviciosPorCliente(){
        return iServicio.contarServiciosPorCliente();
    }
	
}
