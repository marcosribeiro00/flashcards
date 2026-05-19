package com.flashcards.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import java.util.List;

// ===== AUTH DTOs =====

public class DTOs {

    public record RegisterRequest(
        @NotBlank @Size(min = 3, max = 50) String username,
        @NotBlank @Size(max = 100) String email,
        @NotBlank @Size(min = 6) String password
    ) {}

    public record LoginRequest(
        @NotBlank String username,
        @NotBlank String password
    ) {}

    public record AuthResponse(
        String token,
        String username,
        String email,
        Long userId
    ) {}

    // ===== DISCIPLINA DTOs =====

    public record DisciplinaRequest(
        @NotBlank @Size(max = 100) String nome,
        String descricao
    ) {}

    public record DisciplinaResponse(
        Long id,
        String nome,
        String descricao,
        int totalTopicos,
        int totalFlashcards,
        LocalDateTime createdAt
    ) {}

    public record DisciplinaDetailResponse(
        Long id,
        String nome,
        String descricao,
        List<TopicoResponse> topicos,
        LocalDateTime createdAt
    ) {}

    // ===== TOPICO DTOs =====

    public record TopicoRequest(
        @NotBlank @Size(max = 100) String nome,
        String descricao,
        @NotNull Long disciplinaId
    ) {}

    public record TopicoResponse(
        Long id,
        String nome,
        String descricao,
        Long disciplinaId,
        String disciplinaNome,
        int totalFlashcards,
        LocalDateTime createdAt
    ) {}

    public record TopicoDetailResponse(
        Long id,
        String nome,
        String descricao,
        Long disciplinaId,
        String disciplinaNome,
        List<FlashcardResponse> flashcards,
        LocalDateTime createdAt
    ) {}

    // ===== FLASHCARD DTOs =====

    public record FlashcardRequest(
        @NotBlank String pergunta,
        @NotBlank String resposta,
        @NotNull Long topicoId
    ) {}

    public record FlashcardResponse(
        Long id,
        String pergunta,
        String resposta,
        Long topicoId,
        String topicoNome,
        LocalDateTime createdAt
    ) {}

    // ===== IMPORT/EXPORT DTOs =====

    public record FlashcardExport(
        String pergunta,
        String resposta
    ) {}

    public record TopicoExport(
        String nome,
        String descricao,
        List<FlashcardExport> flashcards
    ) {}

    public record DisciplinaExport(
        String disciplina,
        String descricao,
        List<TopicoExport> topicos
    ) {}

    public record AllExport(
        List<DisciplinaExport> disciplinas
    ) {}

    public record ImportResult(
        int disciplinasImportadas,
        int topicosImportados,
        int flashcardsImportados,
        List<String> erros
    ) {}

    // ===== BUSCA =====

    public record SearchResult(
        List<DisciplinaResponse> disciplinas,
        List<TopicoResponse> topicos,
        List<FlashcardResponse> flashcards
    ) {}

    // ===== ESTUDO =====

    public record EstudoSession(
        List<FlashcardResponse> flashcards,
        Long disciplinaId,
        Long topicoId,
        String titulo
    ) {}
}
