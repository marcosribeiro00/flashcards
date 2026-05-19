package com.flashcards.controller;

import com.flashcards.dto.DTOs.*;
import com.flashcards.service.ImportExportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.fasterxml.jackson.databind.ObjectMapper;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "Importação e Exportação")
@SecurityRequirement(name = "bearerAuth")
public class ImportExportController {

    private final ImportExportService importExportService;
    private final ObjectMapper objectMapper;

    @GetMapping("/export/disciplina/{id}")
    @Operation(summary = "Exportar disciplina específica como JSON")
    public ResponseEntity<byte[]> exportarDisciplina(@PathVariable Long id) throws Exception {
        DisciplinaExport export = importExportService.exportarDisciplina(id);
        byte[] json = objectMapper.writerWithDefaultPrettyPrinter().writeValueAsBytes(export);
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"disciplina-" + id + ".json\"")
            .contentType(MediaType.APPLICATION_JSON)
            .body(json);
    }

    @GetMapping("/export/all")
    @Operation(summary = "Exportar todas as disciplinas como JSON")
    public ResponseEntity<byte[]> exportarTudo() throws Exception {
        AllExport export = importExportService.exportarTudo();
        byte[] json = objectMapper.writerWithDefaultPrettyPrinter().writeValueAsBytes(export);
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"flashcards-backup.json\"")
            .contentType(MediaType.APPLICATION_JSON)
            .body(json);
    }

    @PostMapping(value = "/import", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Importar flashcards de arquivo JSON")
    public ResponseEntity<ImportResult> importar(
        @RequestParam("file") MultipartFile file,
        @RequestParam(value = "sobrescrever", defaultValue = "false") boolean sobrescrever
    ) {
        return ResponseEntity.ok(importExportService.importar(file, sobrescrever));
    }
}
