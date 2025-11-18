package com.taller.citas.impl;

import java.util.List;
import javax.persistence.EntityManager;
import javax.persistence.Query;

import com.taller.citas.interfaces.IEmpleado;
import com.taller.citas.model.Empleado;
import com.taller.citas.util.JPAUtil;

public class EmpleadoImpl implements IEmpleado {

    @Override
    public void registrar(Empleado empleado) {
        EntityManager em = JPAUtil.getEntityManager();
        try {
            em.getTransaction().begin();
            em.persist(empleado);
            em.getTransaction().commit();
        } catch (Exception e) {
            em.getTransaction().rollback();
            e.printStackTrace();
        } finally {
            em.close();
        }
    }

    @Override
    public void actualizar(Empleado empleado) {
        EntityManager em = JPAUtil.getEntityManager();
        try {
            em.getTransaction().begin();
            em.merge(empleado);
            em.getTransaction().commit();
        } catch (Exception e) {
            em.getTransaction().rollback();
            e.printStackTrace();
        } finally {
            em.close();
        }
    }

    @Override
    public void eliminar(int idEmpleado) {
        EntityManager em = JPAUtil.getEntityManager();
        try {
            Empleado empleado = em.find(Empleado.class, idEmpleado);
            if (empleado != null) {
                em.getTransaction().begin();
                em.remove(empleado);
                em.getTransaction().commit();
            }
        } catch (Exception e) {
            em.getTransaction().rollback();
            e.printStackTrace();
        } finally {
            em.close();
        }
    }

    @Override
    public Empleado buscarPorId(int idEmpleado) {
        EntityManager em = JPAUtil.getEntityManager();
        Empleado empleado = null;
        try {
            empleado = em.find(Empleado.class, idEmpleado);
        } finally {
            em.close();
        }
        return empleado;
    }
    
    
    @Override
    public List<Empleado> buscarPorNombre(String nombre) {
        EntityManager em = JPAUtil.getEntityManager();
        List<Empleado> lista = em.createQuery(
            "SELECT e FROM Empleado e " +
            "WHERE LOWER(e.nombre) LIKE LOWER(:filtro) " +
            "OR LOWER(e.apellido) LIKE LOWER(:filtro)", Empleado.class)
            .setParameter("filtro", "%" + nombre + "%")
            .getResultList();
        em.close();
        return lista;
    }
    

    @SuppressWarnings("unchecked")
	@Override
    public List<Empleado> listar() {
        EntityManager em = JPAUtil.getEntityManager();
        List<Empleado> lista = null;
        try {
            Query query = em.createQuery("SELECT e FROM Empleado e");
            lista = query.getResultList();
        } finally {
            em.close();
        }
        return lista;
    }
}