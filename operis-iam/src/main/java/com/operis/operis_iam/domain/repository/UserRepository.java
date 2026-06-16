package com.operis.operis_iam.domain.repository;

import com.operis.operis_iam.domain.model.User;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserRepository {

    User save(User user);

    Optional<User> findByEmail(String email);

    Optional<User> findById(UUID id);

    List<User> findAll();

    boolean existsByEmail(String email);
}
