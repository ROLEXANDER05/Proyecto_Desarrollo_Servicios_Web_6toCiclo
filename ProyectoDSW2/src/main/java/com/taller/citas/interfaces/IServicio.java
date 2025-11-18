package com.taller.citas.interfaces;

import java.util.List;

import com.taller.citas.dto.ServicioCountDTO;
import com.taller.citas.model.Servicio;

public interface IServicio {

	void registrar(Servicio s);
	void actualizar(Servicio s);
	void eliminar(Long id);
	Servicio buscarPorID(Long idServicio);
	List<Servicio> listar();
	List<Servicio> buscarPorNombre(String nombre);
	List<Servicio> buscarPorEmpleado(int id);
	List<Servicio> buscarPorCliente(int id);
	
	List<ServicioCountDTO> contarServiciosPorEmpleado();
	List<ServicioCountDTO> contarServiciosPorCliente();
	
}
