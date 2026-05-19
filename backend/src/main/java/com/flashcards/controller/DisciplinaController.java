package com.flashcards.controller;

import com.flashcards.dto.DTOs.*;
import com.flashcards.service.DisciplinaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/disciplinas")
@RequiredArgsConstructor
@Tag(name = "Disciplinas")
@SecurityRequirement(name = "bearerAuth")
public class DisciplinaController {

    private final DisciplinaService disciplinaService;

    @GetMapping
    @Operation(summary = "Listar todas as disciplinas")
    public ResponseEntity<List<DisciplinaResponse>> listar() {
        return ResponseEntity.ok(disciplinaService.listarTodas());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar disciplina por ID")
    public ResponseEntity<DisciplinaResponse> buscar(@PathVariable Long id) {
        return ResponseEntity.ok(disciplinaService.buscarPorId(id));
    }

    @GetMapping("/{id}/detalhes")
    @Operation(summary = "Buscar disciplina com tópicos")
    public ResponseEntity<DisciplinaDetailResponse> buscarDetalhes(@PathVariable Long id) {
        return ResponseEntity.ok(disciplinaService.buscarDetalhes(id));
    }

    @PostMapping
    @Operation(summary = "Criar disciplina")
    public ResponseEntity<DisciplinaResponse> criar(@Valid @RequestBody DisciplinaRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(disciplinaService.criar(request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualizar disciplina")
    public ResponseEntity<DisciplinaResponse> atualizar(@PathVariable Long id, @Valid @RequestBody DisciplinaRequest request) {
        return ResponseEntity.ok(disciplinaService.atualizar(id, request));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Excluir disciplina")
    public ResponseEntity<Void> excluir(@PathVariable Long id) {
        disciplinaService.excluir(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/buscar")
    @Operation(summary = "Buscar disciplinas por termo")
    public ResponseEntity<List<DisciplinaResponse>> buscar(@RequestParam String termo) {
        return ResponseEntity.ok(disciplinaService.buscar(termo));
    }
}
