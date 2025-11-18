package com.taller.citas.impl;

import java.util.List;
import javax.persistence.EntityManager;
import javax.persistence.TypedQuery;

import com.taller.citas.interfaces.ICliente;
import com.taller.citas.model.Cliente;
import com.taller.citas.util.JPAUtil;

public class ClienteImpl implements ICliente {

    @Override
    public void registrar(Cliente c) {
        EntityManager em = JPAUtil.getEntityManager();
        try {
            em.getTransaction().begin();
            em.persist(c);
            em.getTransaction().commit();
        } catch (Exception e) {
            em.getTransaction().rollback();
            e.printStackTrace();
        } finally { em.close(); }
    }

    @Override
    public void actualizar(Cliente c) {
        EntityManager em = JPAUtil.getEntityManager();
        try {
            em.getTransaction().begin();
            em.merge(c);
            em.getTransaction().commit();
        } catch (Exception e) {
            em.getTransaction().rollback();
            e.printStackTrace();
        } finally { em.close(); }
    }

    @Override
    public void eliminar(int idCliente) {
        EntityManager em = JPAUtil.getEntityManager();
        try {
            Cliente c = em.find(Cliente.class, idCliente);
            if (c != null) {
                em.getTransaction().begin();
                em.remove(c);
                em.getTransaction().commit();
            }
        } catch (Exception e) {
            em.getTransaction().rollback();
            e.printStackTrace();
        } finally { em.close(); }
    }

    @Override
    public Cliente buscarPorId(int idCliente) {
        EntityManager em = JPAUtil.getEntityManager();
        try { return em.find(Cliente.class, idCliente); }
        finally { em.close(); }
    }

    @Override
    public List<Cliente> listar() {
        EntityManager em = JPAUtil.getEntityManager();
        try {
            TypedQuery<Cliente> q = em.createQuery("SELECT c FROM Cliente c", Cliente.class);
            return q.getResultList();
        } finally { em.close(); }
    }

    @Override
    public List<Cliente> buscarPorNombre(String texto) {
        EntityManager em = JPAUtil.getEntityManager();
        try {
            TypedQuery<Cliente> q = em.createQuery(
               "SELECT c FROM Cliente c " +
               "WHERE LOWER(c.nombre) LIKE LOWER(:f) OR LOWER(c.apellido) LIKE LOWER(:f)",
               Cliente.class);
            q.setParameter("f", "%" + texto + "%");
            return q.getResultList();
        } finally { em.close(); }
    }
}
