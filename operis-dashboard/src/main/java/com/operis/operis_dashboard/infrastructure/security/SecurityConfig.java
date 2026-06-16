package com.operis.operis_dashboard.infrastructure.security;

import com.operis.operis_common.security.BaseSecurityConfig;
import com.operis.operis_common.security.JwtUtil;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AuthorizeHttpRequestsConfigurer;

@Configuration
@EnableMethodSecurity
public class SecurityConfig extends BaseSecurityConfig {

    public SecurityConfig(JwtUtil jwtUtil) {
        super(jwtUtil);
    }

    @Override
    protected void configurePublicRoutes(
            AuthorizeHttpRequestsConfigurer<HttpSecurity>
                    .AuthorizationManagerRequestMatcherRegistry auth
    ) {
        auth.requestMatchers(
                "/actuator/health/**",
                "/swagger-ui/**",
                "/swagger-ui.html",
                "/v3/api-docs/**"
        ).permitAll();
    }
}
