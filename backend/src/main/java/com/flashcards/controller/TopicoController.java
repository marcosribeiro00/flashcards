package com.flashcards.controller;

import com.flashcards.dto.DTOs.*;
import com.flashcards.service.TopicoService;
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
@RequestMapping("/api/topicos")
@RequiredArgsConstructor
@Tag(name = "Tópicos")
@SecurityRequirement(name = "bearerAuth")
public class TopicoController {

    private final TopicoService topicoService;

    @GetMapping("/disciplina/{disciplinaId}")
    @Operation(summary = "Listar tópicos de uma disciplina")
    public ResponseEntity<List<TopicoResponse>> listarPorDisciplina(@PathVariable Long disciplinaId) {
        return ResponseEntity.ok(topicoService.listarPorDisciplina(disciplinaId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TopicoResponse> buscar(@PathVariable Long id) {
        return ResponseEntity.ok(topicoService.buscarPorId(id));
    }

    @GetMapping("/{id}/detalhes")
    public ResponseEntity<TopicoDetailResponse> buscarDetalhes(@PathVariable Long id) {
        return ResponseEntity.ok(topicoService.buscarDetalhes(id));
    }

    @PostMapping
    public ResponseEntity<TopicoResponse> criar(@Valid @RequestBody TopicoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(topicoService.criar(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TopicoResponse> atualizar(@PathVariable Long id, @Valid @RequestBody TopicoRequest request) {
        return ResponseEntity.ok(topicoService.atualizar(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Long id) {
        topicoService.excluir(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/buscar")
    public ResponseEntity<List<TopicoResponse>> buscar(@RequestParam String termo) {
        return ResponseEntity.ok(topicoService.buscar(termo));
    }
}
