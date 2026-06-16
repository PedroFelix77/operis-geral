package com.operis.operis_iam.application.service;

import com.operis.operis_iam.domain.events.IamUserEvent;
import com.operis.operis_iam.domain.model.ProfileUser;
import com.operis.operis_iam.domain.model.User;
import com.operis.operis_iam.domain.repository.UserRepository;
import com.operis.operis_iam.infrastructure.messaging.IamEventPublisher;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final IamEventPublisher eventPublisher;

    public User create(String name, String email,
                       String password, ProfileUser profile,
                       UUID createdBy){

        if(userRepository.existsByEmail(email)){
            throw new IllegalArgumentException("Email já registrado: " + email);
        }

        User user = new User(
            null,
            name,
            email,
            passwordEncoder.encode(password),
            profile,
            true,
            createdBy
        );
        User saved =  userRepository.save(user);
        eventPublisher.publish("iam.user.created", new IamUserEvent(
                "USER_CREATED", saved.getId(), saved.getEmail(),
                saved.getProfile().name(), null, Instant.now()
        ));
        log.info("Usuário criado: id={}, email={}", saved.getId(), saved.getEmail());
        return saved;
    }

    public List<User> findAll() {
        return userRepository.findAll();
    }

    public User update(UUID id, String name, String email, ProfileUser profile) {
        User user = findById(id);

        if (!user.getEmail().equalsIgnoreCase(email) && userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email já registrado: " + email);
        }

        User updated = new User(
                user.getId(),
                name,
                email,
                user.getPasswordHash(),
                profile,
                user.isActive(),
                user.getCreatedBy()
        );

        User saved = userRepository.save(updated);
        eventPublisher.publish("iam.user.updated", new IamUserEvent(
                "USER_UPDATED", saved.getId(), saved.getEmail(),
                saved.getProfile().name(), null, Instant.now()
        ));
        log.info("Usuário atualizado: id={}, email={}", saved.getId(), saved.getEmail());
        return saved;
    }

    public User deactivate(UUID id) {
        User user = findById(id);
        user.desativar();
        User saved = userRepository.save(user);
        eventPublisher.publish("iam.user.deactivated", new IamUserEvent(
                "USER_DEACTIVATED", saved.getId(), saved.getEmail(),
                saved.getProfile().name(), null, Instant.now()
        ));
        return saved;
    }

    public User reactivate(UUID id) {
        User user = findById(id);
        user.reativar();
        User saved = userRepository.save(user);
        eventPublisher.publish("iam.user.reactivated", new IamUserEvent(
                "USER_REACTIVATED", saved.getId(), saved.getEmail(),
                saved.getProfile().name(), null, Instant.now()
        ));
        return saved;
    }

    public void changePassword(UUID id, String currentPassword, String newPassword){
        User user = findById(id);

        if(!new BCryptPasswordEncoder().matches(currentPassword, user.getPasswordHash())) {
            throw new IllegalArgumentException("Senha atual está incorreta");
        }

        User updated = new User(
                user.getId(),
                user.getName(),
                user.getEmail(),
                new BCryptPasswordEncoder().encode(newPassword),
                user.getProfile(),
                user.isActive(),
                user.getCreatedBy()
        );

        userRepository.save(updated);
        eventPublisher.publish("iam.user.password-changed", new IamUserEvent(
                "PASSWORD_CHANGED", user.getId(), user.getEmail(),
                user.getProfile().name(), null, Instant.now()
        ));
    }

    private User findById(UUID id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + id));
    }
}
