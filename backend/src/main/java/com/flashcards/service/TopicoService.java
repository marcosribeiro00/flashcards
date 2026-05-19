package com.flashcards.service;

import com.flashcards.config.CurrentUserProvider;
import com.flashcards.dto.DTOs.*;
import com.flashcards.entity.Topico;
import com.flashcards.exception.ResourceNotFoundException;
import com.flashcards.repository.FlashcardRepository;
import com.flashcards.repository.TopicoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TopicoService {

    private final TopicoRepository topicoRepository;
    private final FlashcardRepository flashcardRepository;
    private final DisciplinaService disciplinaService;
    private final CurrentUserProvider currentUserProvider;

    public List<TopicoResponse> listarPorDisciplina(Long disciplinaId) {
        disciplinaService.getDisciplina(disciplinaId); // validação de acesso
        return topicoRepository.findByDisciplinaId(disciplinaId).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    public TopicoResponse buscarPorId(Long id) {
        return toResponse(getTopico(id));
    }

    public TopicoDetailResponse buscarDetalhes(Long id) {
        Topico t = getTopico(id);
        List<FlashcardResponse> flashcards = t.getFlashcards().stream()
            .map(f -> new FlashcardResponse(f.getId(), f.getPergunta(), f.getResposta(),
                t.getId(), t.getNome(), f.getCreatedAt()))
            .collect(Collectors.toList());
        return new TopicoDetailResponse(t.getId(), t.getNome(), t.getDescricao(),
            t.getDisciplina().getId(), t.getDisciplina().getNome(), flashcards, t.getCreatedAt());
    }

    @Transactional
    public TopicoResponse criar(TopicoRequest request) {
        var disciplina = disciplinaService.getDisciplina(request.disciplinaId());
        Topico t = Topico.builder()
            .nome(request.nome())
            .descricao(request.descricao())
            .disciplina(disciplina)
            .build();
        return toResponse(topicoRepository.save(t));
    }

    @Transactional
    public TopicoResponse atualizar(Long id, TopicoRequest request) {
        Topico t = getTopico(id);
        t.setNome(request.nome());
        t.setDescricao(request.descricao());
        return toResponse(topicoRepository.save(t));
    }

    @Transactional
    public void excluir(Long id) {
        getTopico(id);
        topicoRepository.deleteById(id);
    }

    public List<TopicoResponse> buscar(String termo) {
        Long userId = currentUserProvider.getCurrentUserId();
        return topicoRepository.searchByNome(userId, termo).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    public Topico getTopico(Long id) {
        Long userId = currentUserProvider.getCurrentUserId();
        return topicoRepository.findByIdWithFlashcards(id)
            .filter(t -> t.getDisciplina().getUser().getId().equals(userId))
            .orElseThrow(() -> new ResourceNotFoundException("Tópico", id));
    }

    private TopicoResponse toResponse(Topico t) {
        int total = flashcardRepository.countByTopicoId(t.getId());
        return new TopicoResponse(t.getId(), t.getNome(), t.getDescricao(),
            t.getDisciplina().getId(), t.getDisciplina().getNome(), total, t.getCreatedAt());
    }
}
