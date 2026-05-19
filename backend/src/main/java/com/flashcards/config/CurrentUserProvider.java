package com.flashcards.config;

import com.flashcards.entity.User;
import com.flashcards.exception.BusinessException;
import com.flashcards.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class CurrentUserProvider {

    private final UserRepository userRepository;

    public User getCurrentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
            .orElseThrow(() -> new BusinessException("Usuário não encontrado"));
    }

    public Long getCurrentUserId() {
        return getCurrentUser().getId();
    }
}
