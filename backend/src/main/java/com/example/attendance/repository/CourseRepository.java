package com.example.attendance.repository;

import com.example.attendance.model.Course;
import com.example.attendance.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CourseRepository extends JpaRepository<Course, String> {
    List<Course> findByTeacher(User teacher);
    List<Course> findByStudentsContaining(User student);
}
