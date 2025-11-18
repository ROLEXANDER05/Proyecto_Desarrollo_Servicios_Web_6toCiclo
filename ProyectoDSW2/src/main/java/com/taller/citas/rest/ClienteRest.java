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

import com.taller.citas.impl.ClienteImpl;
import com.taller.citas.interfaces.ICliente;
import com.taller.citas.model.Cliente;

@Path("/cliente")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ClienteRest {
	
	private ICliente iCliente = new ClienteImpl();

	@GET
	@Path("/listarC")
	public List<Cliente> listarCliente(){
		return iCliente.listar();
	}
	
	@POST
	@Path("/registrarC")
	public Response registrarCliente(Cliente cliente){
		iCliente.registrar(cliente);
		return Response
				.status(Response.Status.CREATED)
				.entity("Cliente registrado correctamente.")
				.build();
	}
	
	@GET
	@Path("/buscarC/{id}")
	public Response buscarCliente (@PathParam("id") int id){
		Cliente cli = iCliente.buscarPorId(id);
		if (cli != null) {
			return Response.ok(cli).build();
		} else {
			return Response
					.status(Response.Status.NOT_FOUND)
					.entity("Cliente no encontrado")
					.build();
		}
	}

	@GET
	@Path("/buscar/nombreC/{nom}")
	@Produces(MediaType.APPLICATION_JSON)
	public Response buscarPorNombre(@PathParam("nom") String nom){
		List<Cliente> lista = iCliente.buscarPorNombre(nom);
		return Response
				.ok(lista)
				.build();
	}
	
	@PUT
	@Path("/actualizar")
	public Response actualizarCliente(Cliente cliente){
		iCliente.actualizar(cliente);
		return Response
				.ok("Cliente actualizado correctamente")
				.build();
	}
	
	@DELETE
	@Path("/eliminar/{id}")
	public Response eliminarCliente(@PathParam("id") int id){
		iCliente.eliminar(id);
		return Response
				.ok("Empleado Eliminado Correctamente.")
				.build();
	}
	
}
