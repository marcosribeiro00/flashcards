package com.flashcards.service;

import com.flashcards.config.CurrentUserProvider;
import com.flashcards.dto.DTOs.*;
import com.flashcards.entity.Disciplina;
import com.flashcards.exception.BusinessException;
import com.flashcards.exception.ResourceNotFoundException;
import com.flashcards.repository.DisciplinaRepository;
import com.flashcards.repository.FlashcardRepository;
import com.flashcards.repository.TopicoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DisciplinaService {

    private final DisciplinaRepository disciplinaRepository;
    private final TopicoRepository topicoRepository;
    private final FlashcardRepository flashcardRepository;
    private final CurrentUserProvider currentUserProvider;

    public List<DisciplinaResponse> listarTodas() {
        Long userId = currentUserProvider.getCurrentUserId();
        return disciplinaRepository.findByUserId(userId).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    public DisciplinaResponse buscarPorId(Long id) {
        return toResponse(getDisciplina(id));
    }

    public DisciplinaDetailResponse buscarDetalhes(Long id) {
        Disciplina d = getDisciplina(id);
        List<TopicoResponse> topicos = d.getTopicos().stream()
            .map(t -> new TopicoResponse(
                t.getId(), t.getNome(), t.getDescricao(),
                d.getId(), d.getNome(),
                flashcardRepository.countByTopicoId(t.getId()),
                t.getCreatedAt()
            ))
            .collect(Collectors.toList());
        return new DisciplinaDetailResponse(d.getId(), d.getNome(), d.getDescricao(), topicos, d.getCreatedAt());
    }

    @Transactional
    public DisciplinaResponse criar(DisciplinaRequest request) {
        Long userId = currentUserProvider.getCurrentUserId();
        if (disciplinaRepository.existsByNomeAndUserId(request.nome(), userId)) {
            throw new BusinessException("Já existe uma disciplina com o nome: " + request.nome());
        }
        Disciplina d = Disciplina.builder()
            .nome(request.nome())
            .descricao(request.descricao())
            .user(currentUserProvider.getCurrentUser())
            .build();
        return toResponse(disciplinaRepository.save(d));
    }

    @Transactional
    public DisciplinaResponse atualizar(Long id, DisciplinaRequest request) {
        Disciplina d = getDisciplina(id);
        d.setNome(request.nome());
        d.setDescricao(request.descricao());
        return toResponse(disciplinaRepository.save(d));
    }

    @Transactional
    public void excluir(Long id) {
        getDisciplina(id);
        disciplinaRepository.deleteById(id);
    }

    public List<DisciplinaResponse> buscar(String termo) {
        Long userId = currentUserProvider.getCurrentUserId();
        return disciplinaRepository.searchByNome(userId, termo).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    public Disciplina getDisciplina(Long id) {
        Long userId = currentUserProvider.getCurrentUserId();
        return disciplinaRepository.findByIdWithTopicos(id)
            .filter(d -> d.getUser().getId().equals(userId))
            .orElseThrow(() -> new ResourceNotFoundException("Disciplina", id));
    }

    private DisciplinaResponse toResponse(Disciplina d) {
        int totalTopicos = topicoRepository.countByDisciplinaId(d.getId());
        int totalFlashcards = flashcardRepository.countByDisciplinaId(d.getId());
        return new DisciplinaResponse(d.getId(), d.getNome(), d.getDescricao(), totalTopicos, totalFlashcards, d.getCreatedAt());
    }
}
