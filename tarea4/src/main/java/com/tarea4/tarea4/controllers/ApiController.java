package com.tarea4.tarea4.controllers;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.tarea4.tarea4.services.ApiService;

@RestController
@RequestMapping("/api")
public class ApiController {
    private final ApiService apiService;

    public ApiController(ApiService apiService) {
        this.apiService = apiService;
    }

    @GetMapping("/avisos")
    public List<Map<String, Object>> getAvisos() {
        return apiService.getAvisosWithNotes();
    }

    @PostMapping("/avisos/{id}/nota")
    public ResponseEntity<?> postNota(@PathVariable("id") Integer id, @RequestBody Map<String, Object> body) {
        try {
            Object notaObj = body.get("nota");
            if (notaObj == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", "'nota' field is required"));
            }
            Integer nota = null;
            if (notaObj instanceof Number) {
                double d = ((Number)notaObj).doubleValue();
                int i = (int) Math.floor(d);
                if (d != i) {
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", "'nota' must be an integer"));
                }
                nota = i;
            } else if (notaObj instanceof String) {
                String s = (String) notaObj;
                if (s.contains(".") || s.contains(",")) {
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", "'nota' must be an integer"));
                }
                try {
                    nota = Integer.parseInt(s);
                } catch (NumberFormatException ex) {
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", "'nota' must be an integer"));
                }
            } else {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", "'nota' must be a number"));
            }
            Map<String, Object> out = apiService.addNota(id, nota);
            return ResponseEntity.ok(out);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", e.getMessage()));
        }
    }
}
