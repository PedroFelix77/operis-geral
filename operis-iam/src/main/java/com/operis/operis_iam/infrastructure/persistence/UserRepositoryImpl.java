package com.operis.operis_iam.infrastructure.persistence;

import com.operis.operis_iam.domain.model.User;
import com.operis.operis_iam.domain.repository.UserRepository;
import com.operis.operis_iam.infrastructure.persistence.UserJpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public class UserRepositoryImpl implements UserRepository {

    private final UserJpaRepository jpaRepository;

    public UserRepositoryImpl(UserJpaRepository jpaRepository) {
        this.jpaRepository = jpaRepository;
    }

    @Override
    public Optional<User> findByEmail(String email) {
        return jpaRepository.findByEmail(email)
                .map(this::toDomain);
    }

    @Override
    public boolean existsByEmail(String email) {
        return jpaRepository.existsByEmail(email);
    }

    @Override
    public User save(User user) {
        UserJpaEntity entity = toEntity(user);
        UserJpaEntity saved = jpaRepository.save(entity);
        return toDomain(saved);
    }

    @Override
    public Optional<User> findById(UUID id) {
        return jpaRepository.findById(id)
                .map(this::toDomain);
    }

    @Override
    public List<User> findAll() {
        return jpaRepository.findAll().stream()
                .map(this::toDomain)
                .toList();
    }

    private User toDomain(UserJpaEntity e) {
        return new User(
                e.getId(),
                e.getName(),
                e.getEmail(),
                e.getPasswordHash(),
                e.getProfile(),
                e.isActive(),
                e.getCreatedBy()
        );
    }

    private UserJpaEntity toEntity(User u) {
        UserJpaEntity entity = new UserJpaEntity();
        entity.setId(u.getId());
        entity.setName(u.getName());
        entity.setEmail(u.getEmail());
        entity.setPasswordHash(u.getPasswordHash());
        entity.setProfile(u.getProfile());
        entity.setActive(u.isActive());
        entity.setCreatedBy(u.getCreatedBy());
        // createdAt e updatedAt — gerados automaticamente pelo Hibernate
        return entity;
    }
}