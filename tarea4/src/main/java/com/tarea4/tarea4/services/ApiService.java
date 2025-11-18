package com.tarea4.tarea4.services;

import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.tarea4.tarea4.models.Aviso;
import com.tarea4.tarea4.models.AvisoRepository;
import com.tarea4.tarea4.models.Comuna;
import com.tarea4.tarea4.models.ComunaRepository;
import com.tarea4.tarea4.models.NotaRepository;
import com.tarea4.tarea4.models.Nota;

@Service
public class ApiService {
    private final AvisoRepository avisoRepository;
    private final NotaRepository notaRepository;
    private final ComunaRepository comunaRepository;

    public ApiService(AvisoRepository avisoRepository, NotaRepository notaRepository, ComunaRepository comunaRepository) {
        this.avisoRepository = avisoRepository;
        this.notaRepository = notaRepository;
        this.comunaRepository = comunaRepository;
    }

    public List<Map<String, Object>> getAvisosWithNotes() {
        List<Aviso> avisos = avisoRepository.findAll();
        List<Map<String, Object>> out = new ArrayList<>();
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-MM-dd");
        for (Aviso a : avisos) {
            Map<String, Object> row = new HashMap<>();
            row.put("id", a.getId());
            row.put("fecha_publicacion", a.getFechaIngreso() == null ? null : a.getFechaIngreso().format(fmt));
            row.put("sector", a.getSector());
            row.put("cantidad", a.getCantidad());
            row.put("tipo", a.getTipo());
            row.put("edad", a.getEdad());
            row.put("unidad_medida", a.getUnidadMedida());
            // comuna name lookup
            if (a.getComunaId() != null) {
                Comuna c = comunaRepository.findById(a.getComunaId()).orElse(null);
                row.put("comuna", c == null ? null : c.getNombre());
            } else {
                row.put("comuna", null);
            }

            Integer avisoId = a.getId();
            Double avg = notaRepository.avgByAviso(avisoId);
            long count = notaRepository.countByAvisoId(avisoId);
            row.put("avg", avg == null ? null : Math.round(avg * 100.0) / 100.0);
            row.put("count", count);

            out.add(row);
        }
        return out;
    }

    public Map<String, Object> addNota(Integer avisoId, Integer nota) {
        if (nota == null || nota < 1 || nota > 7) {
            throw new IllegalArgumentException("Nota must be integer between 1 and 7");
        }
        Nota n = new Nota(avisoId, nota);
        notaRepository.save(n);
        Double avg = notaRepository.avgByAviso(avisoId);
        long count = notaRepository.countByAvisoId(avisoId);
        Map<String, Object> out = new HashMap<>();
        out.put("avg", avg == null ? null : Math.round(avg * 100.0) / 100.0);
        out.put("count", count);
        return out;
    }
}
