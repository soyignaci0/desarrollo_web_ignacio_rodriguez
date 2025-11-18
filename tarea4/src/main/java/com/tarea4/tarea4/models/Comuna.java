package com.tarea4.tarea4.models;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "comuna")
public class Comuna {
    @Id
    private Integer id;

    @Column(name = "nombre")
    private String nombre;

    public Integer getId() { return id; }
    public String getNombre() { return nombre; }
    public void setId(Integer id) { this.id = id; }
    public void setNombre(String nombre) { this.nombre = nombre; }
}
