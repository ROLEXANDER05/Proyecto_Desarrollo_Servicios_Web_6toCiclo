package com.taller.citas.model;

import javax.persistence.*;
import lombok.*;

@Entity
@Table(name = "empleado")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Empleado {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int idEmpleado;

    @Column(name = "dni", nullable = false, unique = true)
    private String dni;
    
    @Column(nullable = false)
    private String nombre;
    
    @Column(nullable = false)
    private String apellido;
    
    @Column(nullable = false)
    private String cargo;
    
    @Column(nullable = false)
    private String telefono;
    
    @Column(nullable = false)
    private String email;
}
