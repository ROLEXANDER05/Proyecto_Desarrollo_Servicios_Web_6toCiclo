package com.taller.citas.impl;

import java.util.Collections;
import java.util.List;

import javax.persistence.EntityManager;
import javax.persistence.TypedQuery;

import com.taller.citas.dto.ServicioCountDTO;
import com.taller.citas.interfaces.IServicio;
import com.taller.citas.model.Servicio;
import com.taller.citas.util.JPAUtil;

public class ServicioImpl implements IServicio{

	@Override
	public void registrar(Servicio s) {
		EntityManager em = JPAUtil.getEntityManager();
		try {
			em.getTransaction().begin();
			em.persist(s);
			em.getTransaction().commit();
		} catch (Exception e) {
			em.getTransaction().rollback();
			e.printStackTrace();
		} finally {
			if (em != null && em.isOpen()) { 
				em.close();
			}
		}
	}

	@Override
	public void actualizar(Servicio s) {
		EntityManager em = JPAUtil.getEntityManager();
		try {
			em.getTransaction().begin();
			em.merge(s);
			em.getTransaction().commit();
		} catch (Exception e) {
			em.getTransaction().rollback();
			e.printStackTrace();
		} finally {
			if (em != null && em.isOpen()) { 
				em.close();
			}
		}
	}

	@Override
	public void eliminar(Long id) {
		EntityManager em = JPAUtil.getEntityManager();
		try {
			Servicio s = em.find(Servicio.class, id);
			if( s != null){
				em.getTransaction().begin();
				em.remove(s);
				em.getTransaction().commit();
			}
		} catch (Exception e) {
			em.getTransaction().rollback();
			e.printStackTrace();
		} finally {
			if (em != null && em.isOpen()) { 
				em.close();
			}
		}
	}

	@Override
	public Servicio buscarPorID(Long idServicio) {
		EntityManager em = JPAUtil.getEntityManager();
		try {
			return em.find(Servicio.class, idServicio);
		} finally {
			if (em != null && em.isOpen()) { 
				em.close();
			}
		}
	}

	@Override
	public List<Servicio> listar() {
		EntityManager em = JPAUtil.getEntityManager();
		try {
			TypedQuery<Servicio> q = em.createQuery("SELECT s FROM Servicio s", Servicio.class);
			return q.getResultList();
		} finally {
			if (em != null && em.isOpen()) { 
				em.close();
			}
		}
	}

	@Override
	public List<Servicio> buscarPorNombre(String nombre) {
		EntityManager em = JPAUtil.getEntityManager();
		try {
			TypedQuery<Servicio> q = em.createQuery(
					"SELECT s FROM Servicio s "+ // *CORRECCIÓN* Espacio añadido para WHERE
					"WHERE LOWER(s.nombreServicio) LIKE LOWER(:f)",
					Servicio.class
					);
			q.setParameter("f","%"+nombre);
			return q.getResultList();
		} finally {
			if (em != null && em.isOpen()) { 
				em.close();
			}
		}
	}

	@Override
	public List<Servicio> buscarPorEmpleado(int id) {
		EntityManager em = JPAUtil.getEntityManager();
		try {
			TypedQuery<Servicio> q = em.createQuery(
					"SELECT s FROM Servicio s WHERE s.idEmpleado = :empleadoId", // JPQL
					Servicio.class
					);
			q.setParameter("empleadoId", id);
			return q.getResultList();
		} catch (Exception e) {
			e.printStackTrace();
			return null;
		} finally {
			if (em != null && em.isOpen()) { 
				em.close();
			}
		}
	}

	@Override
	public List<Servicio> buscarPorCliente(int id) {
		EntityManager em = JPAUtil.getEntityManager();
		try {
			TypedQuery<Servicio> q = em.createQuery(
					"SELECT s FROM Servicio s WHERE s.idCliente = :clienteId", // JPQL
					Servicio.class
					);
			q.setParameter("clienteId", id);
			return q.getResultList();
		} catch (Exception e) {
			e.printStackTrace();
			return null;
		} finally {
			if (em != null && em.isOpen()) { 
				em.close();
			}
		}
	}
	
	@Override
    public List<ServicioCountDTO> contarServiciosPorEmpleado() {
		EntityManager em = JPAUtil.getEntityManager();
        // JPQL Query para agrupar y contar, y mapear directamente al DTO
        // El constructor debe coincidir: (id, nombreCompleto, cantidad)
        String jpql = "SELECT NEW com.taller.citas.model.ServicioCountDTO("
                + "s.empleado.idEmpleado, "
                + "CONCAT(s.empleado.nombre, ' ', s.empleado.apellido), "
                + "COUNT(s.idServicio)) "
                + "FROM Servicio s "
                + "GROUP BY s.empleado.idEmpleado, s.empleado.nombre, s.empleado.apellido "
                + "ORDER BY COUNT(s.idServicio) DESC";
        
        TypedQuery<ServicioCountDTO> query = em.createQuery(jpql, ServicioCountDTO.class);
        
        try {
            return query.getResultList();
        } catch (Exception e) {
            System.err.println("Error al contar servicios por empleado: " + e.getMessage());
            return Collections.emptyList(); 
        }
    }

    @Override
    public List<ServicioCountDTO> contarServiciosPorCliente() {
    	EntityManager em = JPAUtil.getEntityManager();
        // JPQL Query para agrupar y contar, y mapear directamente al DTO
        // El constructor debe coincidir: (id, nombreCompleto, cantidad)
        String jpql = "SELECT NEW com.taller.citas.model.ServicioCountDTO("
                + "s.cliente.idCliente, "
                + "CONCAT(s.cliente.nombre, ' ', s.cliente.apellido), "
                + "COUNT(s.idServicio)) "
                + "FROM Servicio s "
                + "GROUP BY s.cliente.idCliente, s.cliente.nombre, s.cliente.apellido "
                + "ORDER BY COUNT(s.idServicio) DESC";

        TypedQuery<ServicioCountDTO> query = em.createQuery(jpql, ServicioCountDTO.class);

        try {
            return query.getResultList();
        } catch (Exception e) {
            System.err.println("Error al contar servicios por cliente: " + e.getMessage());
            return Collections.emptyList(); 
        }
    }
	

}
