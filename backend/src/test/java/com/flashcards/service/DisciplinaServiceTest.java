package com.flashcards.service;

import com.flashcards.config.CurrentUserProvider;
import com.flashcards.dto.DTOs.*;
import com.flashcards.entity.Disciplina;
import com.flashcards.entity.User;
import com.flashcards.exception.BusinessException;
import com.flashcards.exception.ResourceNotFoundException;
import com.flashcards.repository.DisciplinaRepository;
import com.flashcards.repository.FlashcardRepository;
import com.flashcards.repository.TopicoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DisciplinaServiceTest {

    @Mock DisciplinaRepository disciplinaRepository;
    @Mock TopicoRepository topicoRepository;
    @Mock FlashcardRepository flashcardRepository;
    @Mock CurrentUserProvider currentUserProvider;
    @InjectMocks DisciplinaService service;

    User user;
    Disciplina disciplina;

    @BeforeEach
    void setUp() {
        user = User.builder().id(1L).username("test").email("test@test.com").build();
        disciplina = Disciplina.builder().id(1L).nome("Matemática").user(user).build();
    }

    @Test
    void deveCriarDisciplinaComSucesso() {
        when(currentUserProvider.getCurrentUserId()).thenReturn(1L);
        when(currentUserProvider.getCurrentUser()).thenReturn(user);
        when(disciplinaRepository.existsByNomeAndUserId("Matemática", 1L)).thenReturn(false);
        when(disciplinaRepository.save(any())).thenReturn(disciplina);
        when(topicoRepository.countByDisciplinaId(any())).thenReturn(0);
        when(flashcardRepository.countByDisciplinaId(any())).thenReturn(0);

        var result = service.criar(new DisciplinaRequest("Matemática", null));

        assertThat(result).isNotNull();
        assertThat(result.nome()).isEqualTo("Matemática");
        verify(disciplinaRepository).save(any());
    }

    @Test
    void deveLancarExcecaoQuandoDisciplinaJaExiste() {
        when(currentUserProvider.getCurrentUserId()).thenReturn(1L);
        when(disciplinaRepository.existsByNomeAndUserId("Matemática", 1L)).thenReturn(true);

        assertThatThrownBy(() -> service.criar(new DisciplinaRequest("Matemática", null)))
            .isInstanceOf(BusinessException.class)
            .hasMessageContaining("Já existe");
    }

    @Test
    void deveListarDisciplinasDoUsuario() {
        when(currentUserProvider.getCurrentUserId()).thenReturn(1L);
        when(disciplinaRepository.findByUserId(1L)).thenReturn(List.of(disciplina));
        when(topicoRepository.countByDisciplinaId(any())).thenReturn(2);
        when(flashcardRepository.countByDisciplinaId(any())).thenReturn(10);

        var result = service.listarTodas();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).nome()).isEqualTo("Matemática");
        assertThat(result.get(0).totalTopicos()).isEqualTo(2);
        assertThat(result.get(0).totalFlashcards()).isEqualTo(10);
    }

    @Test
    void deveLancarExcecaoQuandoDisciplinaNaoEncontrada() {
        when(currentUserProvider.getCurrentUserId()).thenReturn(1L);
        when(disciplinaRepository.findByIdWithTopicos(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.getDisciplina(99L))
            .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void deveExcluirDisciplina() {
        when(currentUserProvider.getCurrentUserId()).thenReturn(1L);
        when(disciplinaRepository.findByIdWithTopicos(1L)).thenReturn(Optional.of(disciplina));

        service.excluir(1L);

        verify(disciplinaRepository).deleteById(1L);
    }
}
