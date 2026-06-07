package com.example.attendance.repository;

import com.example.attendance.model.Grade;
import com.example.attendance.model.Submission;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface GradeRepository extends JpaRepository<Grade, String> {
    Optional<Grade> findBySubmission(Submission submission);
}
