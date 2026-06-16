package com.operis.operis_core.domain.occupationalexam;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface OccupationalExamRepository {
    OccupationalExam save(OccupationalExam occupationalExam);
    Optional<OccupationalExam> findById(UUID id);
    List<OccupationalExam> findAllActive();
    List<OccupationalExam> findByEmployeeId(UUID employeeId);
}
