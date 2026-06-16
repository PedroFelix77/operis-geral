package com.operis.operis_core.infrastructure.persistence.occupationalexam;

import com.operis.operis_core.domain.occupationalexam.OccupationalExamResult;
import com.operis.operis_core.domain.occupationalexam.OccupationalExamType;
import com.operis.operis_core.infrastructure.persistence.employee.EmployeeJpaEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "occupational_exams")
@Getter
@Setter
public class OccupationalExamJpaEntity {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "employee_id", nullable = false)
    private EmployeeJpaEntity employee;

    @Column(name = "registered_by", nullable = false, updatable = false)
    private UUID registeredBy;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false, length = 20)
    private OccupationalExamType type;

    @Column(name = "completion_date", nullable = false)
    private LocalDate completionDate;

    @Column(name = "expiration_date", nullable = false)
    private LocalDate expirationDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "result", nullable = false, length = 30)
    private OccupationalExamResult result;

    @Column(name = "doctor_name", length = 150)
    private String doctorName;

    @Column(name = "doctor_crm", length = 20)
    private String doctorCrm;

    @Column(name = "observations", columnDefinition = "TEXT")
    private String observations;

    @Column(name = "active", nullable = false)
    private boolean active = true;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
