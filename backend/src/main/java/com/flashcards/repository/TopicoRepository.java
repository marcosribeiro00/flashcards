package com.flashcards.repository;

import com.flashcards.entity.Topico;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface TopicoRepository extends JpaRepository<Topico, Long> {

    List<Topico> findByDisciplinaId(Long disciplinaId);

    Optional<Topico> findByIdAndDisciplinaId(Long id, Long disciplinaId);

    @Query("SELECT t FROM Topico t WHERE t.disciplina.user.id = :userId AND LOWER(t.nome) LIKE LOWER(CONCAT('%', :termo, '%'))")
    List<Topico> searchByNome(@Param("userId") Long userId, @Param("termo") String termo);

    @Query("SELECT t FROM Topico t LEFT JOIN FETCH t.flashcards WHERE t.id = :id")
    Optional<Topico> findByIdWithFlashcards(@Param("id") Long id);

    @Query("SELECT COUNT(t) FROM Topico t WHERE t.disciplina.id = :disciplinaId")
    int countByDisciplinaId(@Param("disciplinaId") Long disciplinaId);
}
