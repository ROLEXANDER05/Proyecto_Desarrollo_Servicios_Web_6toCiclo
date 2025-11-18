package com.taller.citas.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ServicioCountDTO {

	private Long id; 
	
	private String nombreCompleto;
	
	private Long cantidadServicios;
	
}
