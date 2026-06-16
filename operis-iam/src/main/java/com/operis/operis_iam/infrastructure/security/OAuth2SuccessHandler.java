package com.operis.operis_iam.infrastructure.security;

import com.operis.operis_common.security.JwtUtil;
import com.operis.operis_iam.domain.model.User;
import com.operis.operis_iam.domain.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import java.io.IOException;

@Slf4j
@Component
@RequiredArgsConstructor
public class OAuth2SuccessHandler implements AuthenticationSuccessHandler {

    private final JwtUtil jwtUtil;
    private final UserRepository userRepository;

    @Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request,
                                        HttpServletResponse response,
                                        Authentication authentication)
            throws IOException {

        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();

        String email = oAuth2User.getAttribute("email");

        if (email == null) {
            log.error("OAuth2: email não retornado pelo provider");
            response.sendRedirect(frontendUrl + "/login?error=oauth_email_missing");
            return;
        }

        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) {
            log.warn("OAuth2: email não cadastrado no sistema: {}", email);
            response.sendRedirect(frontendUrl + "/login?error=email_not_registered");
            return;
        }

        if (!user.isActive()) {
            log.warn("OAuth2: tentativa de login de usuário inativo, email={}", email);
            response.sendRedirect(frontendUrl + "/login?error=user_inactive");
            return;
        }

        String token = jwtUtil.generateToken(
                user.getId().toString(),
                user.getEmail(),
                user.getProfile().name(),
                user.getName()
        );

        log.info("OAuth2 login bem-sucedido: email={}, profile={}",
                email, user.getProfile());

        response.sendRedirect(frontendUrl + "/login-success?token=" + token);
    }
}