package com.example.attendance.controller;

import com.example.attendance.model.Attendance;
import com.example.attendance.model.User;
import com.example.attendance.repository.AttendanceRepository;
import com.example.attendance.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/student/{id}")
    public List<Attendance> getStudentAttendance(@PathVariable String id) {
        User student = userRepository.findById(id).orElseThrow();
        return attendanceRepository.findByStudent(student);
    }

    @GetMapping("/course/{courseId}")
    public List<Attendance> getCourseAttendance(@PathVariable String courseId, @RequestParam(required = false) String date) {
        if (date != null) {
            return attendanceRepository.findByCourseIdAndDate(courseId, LocalDate.parse(date));
        }
        return attendanceRepository.findByCourseId(courseId);
    }

    @PostMapping("/mark")
    public ResponseEntity<String> markAttendance(@RequestBody AttendanceRequest request) {
        User student = userRepository.findById(request.getStudentId()).orElseThrow();
        Attendance.Status status = Attendance.Status.valueOf(request.getStatus().toUpperCase());
        Attendance attendance = Attendance.builder()
                .student(student)
                .date(LocalDate.parse(request.getDate()))
                .courseId(request.getCourseId())
                .status(status)
                .build();
        attendanceRepository.save(attendance);
        return ResponseEntity.ok("Attendance marked successfully");
    }

    @PostMapping("/mark-all")
    public ResponseEntity<String> markAttendanceBatch(@RequestBody List<AttendanceRequest> requests) {
        List<Attendance> records = requests.stream().map(request -> {
            User student = userRepository.findById(request.getStudentId()).orElseThrow();
            Attendance.Status status = Attendance.Status.valueOf(request.getStatus().toUpperCase());
            return Attendance.builder()
                    .student(student)
                    .date(LocalDate.parse(request.getDate()))
                    .courseId(request.getCourseId())
                    .status(status)
                    .build();
        }).toList();

        attendanceRepository.saveAll(records);
        return ResponseEntity.ok("Attendance saved successfully");
    }

    public static class AttendanceRequest {
        private String studentId;
        private String courseId;
        private String date;
        private String status;

        public String getStudentId() { return studentId; }
        public void setStudentId(String studentId) { this.studentId = studentId; }
        public String getCourseId() { return courseId; }
        public void setCourseId(String courseId) { this.courseId = courseId; }
        public String getDate() { return date; }
        public void setDate(String date) { this.date = date; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }
}
