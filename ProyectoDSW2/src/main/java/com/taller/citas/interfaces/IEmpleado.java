package com.taller.citas.interfaces;

import java.util.List;
import com.taller.citas.model.Empleado;

public interface IEmpleado {
	
    void registrar(Empleado empleado);
    void actualizar(Empleado empleado);
    void eliminar(int idEmpleado);
    Empleado buscarPorId(int idEmpleado);
    List<Empleado> buscarPorNombre(String nombre);
    List<Empleado> listar();
}
