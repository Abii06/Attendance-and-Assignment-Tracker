package com.example.attendance.controller;

import com.example.attendance.model.Course;
import com.example.attendance.model.User;
import com.example.attendance.repository.CourseRepository;
import com.example.attendance.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping
    public List<Course> getAllCourses() {
        return courseRepository.findAll();
    }

    @GetMapping("/user/{userId}")
    public List<Course> getUserCourses(@PathVariable String userId) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (User.Role.ADMIN.equals(user.getRole())) {
                return courseRepository.findAll();
            } else if (User.Role.TEACHER.equals(user.getRole())) {
                return courseRepository.findByTeacher(user);
            } else {
                return courseRepository.findByStudentsContaining(user);
            }
        }
        return new ArrayList<>();
    }

    @PostMapping("/create")
    public ResponseEntity<?> createCourse(@RequestBody Course course, @RequestParam String teacherId) {
        Optional<User> teacherOpt = userRepository.findById(teacherId);
        if (teacherOpt.isPresent()) {
            course.setTeacher(teacherOpt.get());
            if (course.getBannerColor() == null) {
                course.setBannerColor("#3b82f6"); // Default blue
            }
            if (course.getJoinCode() == null) {
                course.setJoinCode(java.util.UUID.randomUUID().toString().substring(0, 6).toUpperCase());
            }
            return ResponseEntity.ok(courseRepository.save(course));
        }
        return ResponseEntity.badRequest().body("Teacher not found");
    }

    @PostMapping("/join-by-code")
    public ResponseEntity<?> joinCourseByCode(@RequestParam String joinCode, @RequestParam String studentId) {
        Optional<Course> courseOpt = courseRepository.findAll().stream()
                .filter(c -> joinCode.equalsIgnoreCase(c.getJoinCode()))
                .findFirst();
        Optional<User> studentOpt = userRepository.findById(studentId);

        if (courseOpt.isPresent() && studentOpt.isPresent()) {
            Course course = courseOpt.get();
            User student = studentOpt.get();

            if (course.getStudents() == null) {
                course.setStudents(new ArrayList<>());
            }

            if (!course.getStudents().contains(student)) {
                course.getStudents().add(student);
                courseRepository.save(course);
            }
            return ResponseEntity.ok(course);
        }
        return ResponseEntity.badRequest().body("Course not found or invalid join code");
    }

    @PostMapping("/{courseId}/join")
    public ResponseEntity<?> joinCourse(@PathVariable String courseId, @RequestParam String studentId) {
        Optional<Course> courseOpt = courseRepository.findById(courseId);
        Optional<User> studentOpt = userRepository.findById(studentId);

        if (courseOpt.isPresent() && studentOpt.isPresent()) {
            Course course = courseOpt.get();
            User student = studentOpt.get();

            if (course.getStudents() == null) {
                course.setStudents(new ArrayList<>());
            }

            if (!course.getStudents().contains(student)) {
                course.getStudents().add(student);
                courseRepository.save(course);
            }
            return ResponseEntity.ok(course);
        }
        return ResponseEntity.badRequest().body("Course or Student not found");
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getCourseById(@PathVariable String id) {
        return courseRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
