package com.flashcards.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.flashcards.config.CurrentUserProvider;
import com.flashcards.dto.DTOs.*;
import com.flashcards.entity.Disciplina;
import com.flashcards.entity.Flashcard;
import com.flashcards.entity.Topico;
import com.flashcards.exception.BusinessException;
import com.flashcards.repository.DisciplinaRepository;
import com.flashcards.repository.FlashcardRepository;
import com.flashcards.repository.TopicoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ImportExportService {

    private final DisciplinaRepository disciplinaRepository;
    private final TopicoRepository topicoRepository;
    private final FlashcardRepository flashcardRepository;
    private final CurrentUserProvider currentUserProvider;
    private final ObjectMapper objectMapper;

    public DisciplinaExport exportarDisciplina(Long disciplinaId) {
        Long userId = currentUserProvider.getCurrentUserId();
        Disciplina d = disciplinaRepository.findByIdAndUserId(disciplinaId, userId)
            .orElseThrow(() -> new BusinessException("Disciplina não encontrada"));

        List<TopicoExport> topicos = topicoRepository.findByDisciplinaId(d.getId()).stream()
            .map(t -> {
                List<FlashcardExport> flashcards = flashcardRepository.findByTopicoId(t.getId()).stream()
                    .map(f -> new FlashcardExport(f.getPergunta(), f.getResposta()))
                    .collect(Collectors.toList());
                return new TopicoExport(t.getNome(), t.getDescricao(), flashcards);
            })
            .collect(Collectors.toList());

        return new DisciplinaExport(d.getNome(), d.getDescricao(), topicos);
    }

    public AllExport exportarTudo() {
        Long userId = currentUserProvider.getCurrentUserId();
        List<DisciplinaExport> disciplinas = disciplinaRepository.findByUserId(userId).stream()
            .map(d -> exportarDisciplina(d.getId()))
            .collect(Collectors.toList());
        return new AllExport(disciplinas);
    }

    @Transactional
    public ImportResult importar(MultipartFile file, boolean sobrescrever) {
        List<String> erros = new ArrayList<>();
        int disciplinasImportadas = 0, topicosImportados = 0, flashcardsImportados = 0;

        try {
            byte[] bytes = file.getBytes();
            String content = new String(bytes);
            Long userId = currentUserProvider.getCurrentUserId();

            // Tenta importar como array de disciplinas primeiro, depois como objeto único
            List<DisciplinaExport> lista;
            try {
                AllExport all = objectMapper.readValue(content, AllExport.class);
                lista = all.disciplinas();
            } catch (Exception e) {
                try {
                    DisciplinaExport single = objectMapper.readValue(content, DisciplinaExport.class);
                    lista = List.of(single);
                } catch (Exception e2) {
                    throw new BusinessException("Formato de arquivo inválido. Verifique a estrutura JSON.");
                }
            }

            for (DisciplinaExport de : lista) {
                if (de.disciplina() == null || de.disciplina().isBlank()) {
                    erros.add("Disciplina sem nome encontrada, ignorada.");
                    continue;
                }

                Disciplina disciplina;
                var existing = disciplinaRepository.findByUserId(userId).stream()
                    .filter(d -> d.getNome().equalsIgnoreCase(de.disciplina()))
                    .findFirst();

                if (existing.isPresent()) {
                    if (!sobrescrever) {
                        erros.add("Disciplina '" + de.disciplina() + "' já existe. Use sobrescrever=true para atualizar.");
                        continue;
                    }
                    disciplina = existing.get();
                    disciplina.setDescricao(de.descricao());
                    disciplina = disciplinaRepository.save(disciplina);
                } else {
                    disciplina = disciplinaRepository.save(
                        Disciplina.builder().nome(de.disciplina()).descricao(de.descricao())
                            .user(currentUserProvider.getCurrentUser()).build()
                    );
                    disciplinasImportadas++;
                }

                if (de.topicos() != null) {
                    for (TopicoExport te : de.topicos()) {
                        if (te.nome() == null || te.nome().isBlank()) continue;

                        final Long discId = disciplina.getId();
                        var existingTopico = topicoRepository.findByDisciplinaId(discId).stream()
                            .filter(t -> t.getNome().equalsIgnoreCase(te.nome()))
                            .findFirst();

                        Topico topico;
                        if (existingTopico.isPresent()) {
                            topico = existingTopico.get();
                        } else {
                            topico = topicoRepository.save(
                                Topico.builder().nome(te.nome()).descricao(te.descricao())
                                    .disciplina(disciplina).build()
                            );
                            topicosImportados++;
                        }

                        if (te.flashcards() != null) {
                            for (FlashcardExport fe : te.flashcards()) {
                                if (fe.pergunta() == null || fe.resposta() == null) continue;
                                boolean exists = flashcardRepository.findByTopicoId(topico.getId())
                                    .stream().anyMatch(f -> f.getPergunta().equalsIgnoreCase(fe.pergunta()));
                                if (!exists) {
                                    flashcardRepository.save(
                                        Flashcard.builder().pergunta(fe.pergunta()).resposta(fe.resposta())
                                            .topico(topico).build()
                                    );
                                    flashcardsImportados++;
                                }
                            }
                        }
                    }
                }
            }
        } catch (IOException e) {
            throw new BusinessException("Erro ao processar arquivo: " + e.getMessage());
        }

        return new ImportResult(disciplinasImportadas, topicosImportados, flashcardsImportados, erros);
    }
}
