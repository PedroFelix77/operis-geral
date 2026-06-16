package com.operis.operis_iam.application.service;

import com.operis.operis_common.security.JwtUtil;
import com.operis.operis_iam.domain.events.IamUserEvent;
import com.operis.operis_iam.domain.model.User;
import com.operis.operis_iam.domain.repository.UserRepository;
import com.operis.operis_iam.infrastructure.messaging.IamEventPublisher;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final IamEventPublisher publisher;

    public String login(String email, String password, String ipAddress) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(()-> {
                    publisher.publish("iam.user.login-failed", new IamUserEvent(
                            "LOGIN_FAILED", null, email, null, ipAddress, Instant.now()
                    ));
                    return new BadCredentialsException("Login ou senha incorreto");
                });

        if(!user.isActive()){
            publisher.publish("iam.user.login-failed", new IamUserEvent(
                    "LOGIN_FAILED_INACTIVE", user.getId(), email, user.getProfile().name(), ipAddress, Instant.now()
            ));
            throw new DisabledException("Usuário inativo");
        }

        if(!passwordEncoder.matches(password, user.getPasswordHash())){
            publisher.publish("iam.user.login-failed", new IamUserEvent(
                    "LOGIN_FAILED_WRONG_PASSWORD", user.getId(), email, user.getProfile().name(), ipAddress, Instant.now()
            ));
            throw new BadCredentialsException("Senha incorreta");
        }

        publisher.publish("iam.user.login", new IamUserEvent(
                "LOGIN", user.getId(), email,
                user.getProfile().name(), ipAddress, Instant.now()
        ));

        log.info("Login bem-sucedido: email={}, profile={}", email, user.getProfile());
        return jwtUtil.generateToken(
                user.getId().toString(),
                user.getEmail(),
                user.getProfile().name(),
                user.getName()
        );
    }
}
