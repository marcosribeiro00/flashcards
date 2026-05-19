package com.flashcards.controller;

import com.flashcards.dto.DTOs.*;
import com.flashcards.service.FlashcardService;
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
@RequestMapping("/api/flashcards")
@RequiredArgsConstructor
@Tag(name = "Flashcards")
@SecurityRequirement(name = "bearerAuth")
public class FlashcardController {

    private final FlashcardService flashcardService;

    @GetMapping("/topico/{topicoId}")
    @Operation(summary = "Listar flashcards de um tópico")
    public ResponseEntity<List<FlashcardResponse>> listarPorTopico(@PathVariable Long topicoId) {
        return ResponseEntity.ok(flashcardService.listarPorTopico(topicoId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<FlashcardResponse> buscar(@PathVariable Long id) {
        return ResponseEntity.ok(flashcardService.buscarPorId(id));
    }

    @PostMapping
    public ResponseEntity<FlashcardResponse> criar(@Valid @RequestBody FlashcardRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(flashcardService.criar(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<FlashcardResponse> atualizar(@PathVariable Long id, @Valid @RequestBody FlashcardRequest request) {
        return ResponseEntity.ok(flashcardService.atualizar(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Long id) {
        flashcardService.excluir(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/buscar")
    public ResponseEntity<List<FlashcardResponse>> buscar(@RequestParam String termo) {
        return ResponseEntity.ok(flashcardService.buscar(termo));
    }

    @GetMapping("/estudo/disciplina/{disciplinaId}")
    @Operation(summary = "Iniciar sessão de estudo por disciplina")
    public ResponseEntity<EstudoSession> estudarPorDisciplina(@PathVariable Long disciplinaId) {
        return ResponseEntity.ok(flashcardService.iniciarEstudoPorDisciplina(disciplinaId));
    }

    @GetMapping("/estudo/topico/{topicoId}")
    @Operation(summary = "Iniciar sessão de estudo por tópico")
    public ResponseEntity<EstudoSession> estudarPorTopico(@PathVariable Long topicoId) {
        return ResponseEntity.ok(flashcardService.iniciarEstudoPorTopico(topicoId));
    }
}
