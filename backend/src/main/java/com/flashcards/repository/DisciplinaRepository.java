package com.flashcards.repository;

import com.flashcards.entity.Disciplina;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface DisciplinaRepository extends JpaRepository<Disciplina, Long> {

    List<Disciplina> findByUserId(Long userId);

    Optional<Disciplina> findByIdAndUserId(Long id, Long userId);

    @Query("SELECT d FROM Disciplina d WHERE d.user.id = :userId AND LOWER(d.nome) LIKE LOWER(CONCAT('%', :termo, '%'))")
    List<Disciplina> searchByNome(@Param("userId") Long userId, @Param("termo") String termo);

    boolean existsByNomeAndUserId(String nome, Long userId);

    @Query("SELECT d FROM Disciplina d LEFT JOIN FETCH d.topicos WHERE d.id = :id")
    Optional<Disciplina> findByIdWithTopicos(@Param("id") Long id);
}
