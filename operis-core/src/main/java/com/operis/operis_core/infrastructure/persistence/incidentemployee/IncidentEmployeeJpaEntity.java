package com.operis.operis_core.infrastructure.persistence.incidentemployee;

import com.operis.operis_core.domain.incidentemployee.IncidentRole;
import com.operis.operis_core.infrastructure.persistence.employee.EmployeeJpaEntity;
import com.operis.operis_core.infrastructure.persistence.incident.IncidentJpaEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "incident_employees")
@Getter
@Setter
public class IncidentEmployeeJpaEntity {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "incident_id", nullable = false)
    private IncidentJpaEntity incident;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "employee_id", nullable = false)
    private EmployeeJpaEntity employee;

    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false, length = 30)
    private IncidentRole role;

    @Column(name = "had_injury", nullable = false)
    private boolean hadInjury = false;

    @Column(name = "injury_description", columnDefinition = "TEXT")
    private String injuryDescription;

    @Column(name = "affected_body_part", length = 100)
    private String affectedBodyPart;

    @Column(name = "had_leave", nullable = false)
    private boolean hadLeave = false;

    @Column(name = "leave_days")
    private Integer leaveDays;

    @Column(name = "expected_return_date")
    private LocalDate expectedReturnDate;

    @Column(name = "observations", columnDefinition = "TEXT")
    private String observations;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
