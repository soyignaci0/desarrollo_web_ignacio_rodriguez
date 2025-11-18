package com.tarea4.tarea4.models;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface NotaRepository extends JpaRepository<Nota, Integer> {
    List<Nota> findByAvisoId(Integer avisoId);

    @Query("SELECT AVG(n.valor) FROM Nota n WHERE n.avisoId = :avisoId")
    Double avgByAviso(@Param("avisoId") Integer avisoId);

    long countByAvisoId(Integer avisoId);
}
