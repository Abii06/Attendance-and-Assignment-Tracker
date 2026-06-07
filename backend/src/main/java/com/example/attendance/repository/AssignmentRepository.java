package com.example.attendance.repository;

import com.example.attendance.model.Assignment;
import com.example.attendance.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AssignmentRepository extends JpaRepository<Assignment, String> {
    List<Assignment> findByTeacher(User teacher);
    List<Assignment> findByCourseId(String courseId);
}
