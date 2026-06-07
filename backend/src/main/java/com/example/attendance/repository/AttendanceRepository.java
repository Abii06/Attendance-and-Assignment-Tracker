package com.example.attendance.repository;

import com.example.attendance.model.Attendance;
import com.example.attendance.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface AttendanceRepository extends JpaRepository<Attendance, String> {
    List<Attendance> findByStudentAndDate(User student, LocalDate date);
    List<Attendance> findByStudent(User student);
    List<Attendance> findByDate(LocalDate date);
    List<Attendance> findByCourseId(String courseId);
    List<Attendance> findByCourseIdAndDate(String courseId, LocalDate date);
}
