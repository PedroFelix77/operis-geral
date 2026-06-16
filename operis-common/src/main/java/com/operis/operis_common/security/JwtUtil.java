package com.operis.operis_common.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.Objects;
import java.util.UUID;

@Slf4j
@Component
public class JwtUtil {

    private final SecretKey secretKey;
    private final long expiration;

    public JwtUtil(
            @Value("${jwt.secret}") String secret,
            @Value("${jwt.expiration:86400000}") long expiration){
        if(secret == null || secret.length() < 32){
            throw new IllegalArgumentException(
                    "jwt.secret tem mais que 32 caracteres"
            );
        }
        this.secretKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expiration = expiration;
    }

    public String generateToken(String userId, String email,
                                String profile, String name){
        Objects.requireNonNull(userId, "userId nao pode ser nulo");
        Objects.requireNonNull(email, "email nao pode ser nulo");
        Objects.requireNonNull(profile, "perfil nao pode ser nulo");

        try{
            return Jwts.builder()
                    .subject(email)
                    .claim("userId", userId)
                    .claim("profile", profile)
                    .claim("name", name)
                    .issuedAt(new Date())
                    .expiration(new Date(System.currentTimeMillis() + expiration))
                    .signWith(secretKey)
                    .compact();
        }catch(Exception e){
            log.error("Error generating token for userId={}: {}", userId, e.getMessage());
            throw new RuntimeException("Error generating JWT token", e);
        }
    }

    public String extractEmail(String token){
        return getClaims(token).getSubject();
    }

    public String extractProfile(String token){
        return getClaims(token).get("profile", String.class);
    }

    public UUID extractUserId(String token){
        String userId = getClaims(token).get("userId", String.class);
        return UUID.fromString(userId);
    }

    public String extractUsername(String token){
        return getClaims(token).get("name", String.class);
    }

    public boolean isValid(String token){
        if(token == null || token.isBlank()){
            return false;
        }
        try{
            Claims claims = getClaims(token);
            return claims.getExpiration().after(new Date());
        } catch (JwtException | IllegalArgumentException e){
            log.debug("Token invalido: {}", e.getMessage());
            return false;
        }
    }

    public long getExpiration(){
        return expiration;
    }

    private Claims getClaims(String token){
        return Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
