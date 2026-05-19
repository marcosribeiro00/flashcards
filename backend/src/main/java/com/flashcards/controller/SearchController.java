package com.flashcards.controller;

import com.flashcards.dto.DTOs.*;
import com.flashcards.service.DisciplinaService;
import com.flashcards.service.FlashcardService;
import com.flashcards.service.TopicoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/buscar")
@RequiredArgsConstructor
@Tag(name = "Busca Global")
@SecurityRequirement(name = "bearerAuth")
public class SearchController {

    private final DisciplinaService disciplinaService;
    private final TopicoService topicoService;
    private final FlashcardService flashcardService;

    @GetMapping
    @Operation(summary = "Busca global em disciplinas, tópicos e flashcards")
    public ResponseEntity<SearchResult> buscar(@RequestParam String termo) {
        return ResponseEntity.ok(new SearchResult(
            disciplinaService.buscar(termo),
            topicoService.buscar(termo),
            flashcardService.buscar(termo)
        ));
    }
}
