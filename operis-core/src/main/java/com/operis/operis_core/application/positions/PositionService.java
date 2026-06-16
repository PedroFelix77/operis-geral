package com.operis.operis_core.application.positions;

import com.operis.operis_core.domain.positions.Position;
import com.operis.operis_core.domain.positions.PositionRepository;
import com.operis.operis_core.domain.positions.RiskLevel;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class PositionService {

    private final PositionRepository positionRepository;

    @Transactional
    public Position create(String positionName, String description, RiskLevel riskLevel) {
        if (positionRepository.existsByPositionName(positionName.trim())) {
            throw new IllegalArgumentException("Position already exists: " + positionName);
        }
        Position saved = positionRepository.save(new Position(positionName, description, riskLevel));
        log.info("Position created: {}", saved.getId());
        return saved;
    }

    @Transactional
    public Position update(UUID id, String positionName, String description, RiskLevel riskLevel) {
        Position position = findById(id);
        requireUniqueName(positionName, id);
        position.update(positionName, description, riskLevel);
        return positionRepository.save(position);
    }

    @Transactional
    public Position deactivate(UUID id) {
        Position position = findById(id);
        position.deactivate();
        return positionRepository.save(position);
    }

    @Transactional
    public Position reactivate(UUID id) {
        Position position = findById(id);
        position.reactivate();
        return positionRepository.save(position);
    }

    @Transactional(readOnly = true)
    public List<Position> findAll() {
        return positionRepository.findAllActive();
    }

    @Transactional(readOnly = true)
    public Position findById(UUID id) {
        return positionRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Position not found: " + id));
    }

    private void requireUniqueName(String positionName, UUID id) {
        positionRepository.findByPositionName(positionName.trim())
                .ifPresent(existing -> {
                    if (!existing.getId().equals(id)) {
                        throw new IllegalArgumentException("Position already exists: " + positionName);
                    }
                });
    }
}
