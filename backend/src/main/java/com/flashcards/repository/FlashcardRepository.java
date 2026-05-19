package com.flashcards.repository;

import com.flashcards.entity.Flashcard;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface FlashcardRepository extends JpaRepository<Flashcard, Long> {

    List<Flashcard> findByTopicoId(Long topicoId);

    @Query("SELECT f FROM Flashcard f WHERE f.topico.disciplina.id = :disciplinaId")
    List<Flashcard> findByDisciplinaId(@Param("disciplinaId") Long disciplinaId);

    @Query("SELECT f FROM Flashcard f WHERE f.topico.disciplina.user.id = :userId AND " +
           "(LOWER(f.pergunta) LIKE LOWER(CONCAT('%', :termo, '%')) OR LOWER(f.resposta) LIKE LOWER(CONCAT('%', :termo, '%')))")
    List<Flashcard> searchByTermoAndUserId(@Param("userId") Long userId, @Param("termo") String termo);

    @Query("SELECT COUNT(f) FROM Flashcard f WHERE f.topico.disciplina.id = :disciplinaId")
    int countByDisciplinaId(@Param("disciplinaId") Long disciplinaId);

    @Query("SELECT COUNT(f) FROM Flashcard f WHERE f.topico.id = :topicoId")
    int countByTopicoId(@Param("topicoId") Long topicoId);
}
