package com.taller.citas.model;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.Table;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "servicio")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Servicio {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long idServicio;
	
	@Column(nullable = false)
	private String nombreServicio;
	
	@Column(nullable = false)
	private String descripcionServicio;
	
	@Column(nullable = false)
	private double precio;
	
	@Column(nullable = false)
	private int idCliente;
	
	@Column(nullable = false)
	private int idEmpleado;
	
}
