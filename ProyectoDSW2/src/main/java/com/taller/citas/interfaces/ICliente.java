package com.taller.citas.interfaces;

import java.util.List;
import com.taller.citas.model.Cliente;

public interface ICliente {
	
    void registrar(Cliente c);
    void actualizar(Cliente c);
    void eliminar(int idCliente);
    Cliente buscarPorId(int idCliente);
    List<Cliente> listar();
    List<Cliente> buscarPorNombre(String texto); 
}
