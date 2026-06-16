package com.operis.operis_dashboard.repository;

import com.operis.operis_dashboard.domain.EmployeeCompliance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EmployeeComplianceRepository extends JpaRepository<EmployeeCompliance, UUID> {

    Optional<EmployeeCompliance> findFirstByEmployeeIdOrderByCalculatedAtDesc(UUID employeeId);

    @Query("""
            SELECT e FROM EmployeeCompliance e
            WHERE e.calculatedAt = (
                SELECT MAX(e2.calculatedAt) FROM EmployeeCompliance e2 WHERE e2.employeeId = e.employeeId
            )
            """)
    List<EmployeeCompliance> findAllLatest();
}
