package com.flashcards.service;

import com.flashcards.config.CurrentUserProvider;
import com.flashcards.dto.DTOs.*;
import com.flashcards.entity.Flashcard;
import com.flashcards.exception.ResourceNotFoundException;
import com.flashcards.repository.FlashcardRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FlashcardService {

    private final FlashcardRepository flashcardRepository;
    private final TopicoService topicoService;
    private final DisciplinaService disciplinaService;
    private final CurrentUserProvider currentUserProvider;

    public List<FlashcardResponse> listarPorTopico(Long topicoId) {
        topicoService.getTopico(topicoId);
        return flashcardRepository.findByTopicoId(topicoId).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    public FlashcardResponse buscarPorId(Long id) {
        return toResponse(getFlashcard(id));
    }

    @Transactional
    public FlashcardResponse criar(FlashcardRequest request) {
        var topico = topicoService.getTopico(request.topicoId());
        Flashcard f = Flashcard.builder()
            .pergunta(request.pergunta())
            .resposta(request.resposta())
            .topico(topico)
            .build();
        return toResponse(flashcardRepository.save(f));
    }

    @Transactional
    public FlashcardResponse atualizar(Long id, FlashcardRequest request) {
        Flashcard f = getFlashcard(id);
        f.setPergunta(request.pergunta());
        f.setResposta(request.resposta());
        return toResponse(flashcardRepository.save(f));
    }

    @Transactional
    public void excluir(Long id) {
        getFlashcard(id);
        flashcardRepository.deleteById(id);
    }

    public EstudoSession iniciarEstudoPorDisciplina(Long disciplinaId) {
        disciplinaService.getDisciplina(disciplinaId);
        List<FlashcardResponse> cards = flashcardRepository.findByDisciplinaId(disciplinaId)
            .stream().map(this::toResponse).collect(Collectors.toList());
        Collections.shuffle(cards);
        var d = disciplinaService.buscarPorId(disciplinaId);
        return new EstudoSession(cards, disciplinaId, null, "Disciplina: " + d.nome());
    }

    public EstudoSession iniciarEstudoPorTopico(Long topicoId) {
        topicoService.getTopico(topicoId);
        List<FlashcardResponse> cards = flashcardRepository.findByTopicoId(topicoId)
            .stream().map(this::toResponse).collect(Collectors.toList());
        Collections.shuffle(cards);
        var t = topicoService.buscarPorId(topicoId);
        return new EstudoSession(cards, null, topicoId, "Tópico: " + t.nome());
    }

    public List<FlashcardResponse> buscar(String termo) {
        Long userId = currentUserProvider.getCurrentUserId();
        return flashcardRepository.searchByTermoAndUserId(userId, termo).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    public Flashcard getFlashcard(Long id) {
        Long userId = currentUserProvider.getCurrentUserId();
        return flashcardRepository.findById(id)
            .filter(f -> f.getTopico().getDisciplina().getUser().getId().equals(userId))
            .orElseThrow(() -> new ResourceNotFoundException("Flashcard", id));
    }

    private FlashcardResponse toResponse(Flashcard f) {
        return new FlashcardResponse(f.getId(), f.getPergunta(), f.getResposta(),
            f.getTopico().getId(), f.getTopico().getNome(), f.getCreatedAt());
    }
}
