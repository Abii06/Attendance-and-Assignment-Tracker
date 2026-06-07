package com.example.attendance.controller;

import com.example.attendance.model.User;
import com.example.attendance.repository.AssignmentRepository;
import com.example.attendance.repository.SubmissionRepository;
import com.example.attendance.repository.UserRepository;
import com.example.attendance.repository.AttendanceRepository;
import com.example.attendance.model.Attendance;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.HashMap;
import java.util.Map;
import java.util.List;

@RestController
@RequestMapping("/api/users")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AssignmentRepository assignmentRepository;

    @Autowired
    private SubmissionRepository submissionRepository;

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboardData() {
        Map<String, Object> data = new HashMap<>();
        
        List<User> students = userRepository.findByRole(User.Role.STUDENT);
        List<User> teachers = userRepository.findByRole(User.Role.TEACHER);
        long assignments = assignmentRepository.count();
        long submissions = submissionRepository.count();
        
        List<Attendance> allAttendance = attendanceRepository.findAll();
        long presentCount = allAttendance.stream().filter(a -> a.getStatus() == Attendance.Status.PRESENT).count();
        long totalAttendance = allAttendance.size();
        long attendancePercent = totalAttendance == 0 ? 0 : (presentCount * 100) / totalAttendance;
        
        // Strip passwords
        students.forEach(s -> s.setPassword(null));
        teachers.forEach(t -> t.setPassword(null));

        data.put("totalStudents", students.size());
        data.put("totalTeachers", teachers.size());
        data.put("studentsList", students);
        data.put("teachersList", teachers);
        data.put("attendancePercent", attendancePercent);
        data.put("totalAssignments", assignments);
        data.put("totalSubmissions", submissions);
        
        return ResponseEntity.ok(data);
    }

    @PostMapping("/add-user")
    public ResponseEntity<?> addUser(@RequestBody User user) {
        if (userRepository.findByUsername(user.getUsername()).isPresent()) {
            return ResponseEntity.badRequest().body("Username already exists");
        }
        
        if (user.getRole() == User.Role.TEACHER) {
            user.setPassword(passwordEncoder.encode("Teacher123"));
        } else if (user.getRole() == User.Role.STUDENT) {
            user.setPassword(passwordEncoder.encode("Student123"));
        } else {
            user.setPassword(passwordEncoder.encode("Admin123"));
        }
        
        return ResponseEntity.ok(userRepository.save(user));
    }
}
