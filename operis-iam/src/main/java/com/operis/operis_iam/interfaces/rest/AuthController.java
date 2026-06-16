package com.operis.operis_iam.interfaces.rest;

import com.operis.operis_iam.application.dto.UserDTOs;
import com.operis.operis_iam.application.service.AuthService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<UserDTOs.LoginResponse> login(
            @Valid @RequestBody UserDTOs.LoginRequest request,
            HttpServletRequest httpRequest
    ) {
        String ip = httpRequest.getRemoteAddr();
        String token = authService.login(request.email(), request.password(), ip);

        return ResponseEntity.ok(new UserDTOs.LoginResponse(
                token,
                "Bearer",
                request.email(),
                null  // profile vem no payload do JWT
        ));
    }
}