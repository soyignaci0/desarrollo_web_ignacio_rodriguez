package com.tarea4.tarea4.models;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "aviso_adopcion")
public class Aviso {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "fecha_ingreso")
    private LocalDateTime fechaIngreso;

    private String sector;
    private Integer cantidad;
    private String tipo;
    private Integer edad;

    @Column(name = "unidad_medida")
    private String unidadMedida;

    @Column(name = "comuna_id")
    private Integer comunaId;

    public Integer getId() { return id; }
    public LocalDateTime getFechaIngreso() { return fechaIngreso; }
    public String getSector() { return sector; }
    public Integer getCantidad() { return cantidad; }
    public String getTipo() { return tipo; }
    public Integer getEdad() { return edad; }
    public String getUnidadMedida() { return unidadMedida; }
    public Integer getComunaId() { return comunaId; }

    public void setId(Integer id) { this.id = id; }
    public void setFechaIngreso(LocalDateTime fechaIngreso) { this.fechaIngreso = fechaIngreso; }
    public void setSector(String sector) { this.sector = sector; }
    public void setCantidad(Integer cantidad) { this.cantidad = cantidad; }
    public void setTipo(String tipo) { this.tipo = tipo; }
    public void setEdad(Integer edad) { this.edad = edad; }
    public void setUnidadMedida(String unidadMedida) { this.unidadMedida = unidadMedida; }
    public void setComunaId(Integer comunaId) { this.comunaId = comunaId; }
}
