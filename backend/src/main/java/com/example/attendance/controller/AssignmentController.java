package com.example.attendance.controller;

import com.example.attendance.model.Assignment;
import com.example.attendance.model.User;
import com.example.attendance.repository.AssignmentRepository;
import com.example.attendance.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/assignments")
public class AssignmentController {

    @Autowired
    private AssignmentRepository assignmentRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping
    public List<Assignment> getAllAssignments() {
        return assignmentRepository.findAll();
    }

    @PostMapping("/create")
    public ResponseEntity<Assignment> createAssignment(@RequestBody AssignmentRequest request, @RequestParam String teacherId) {
        User teacher = userRepository.findById(teacherId).orElseThrow();
        Assignment assignment = Assignment.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .course(request.getCourse())
                .courseId(request.getCourseId())
                .deadline(request.getDeadline() != null ? LocalDate.parse(request.getDeadline()) : null)
                .teacher(teacher)
                .build();
        return ResponseEntity.ok(assignmentRepository.save(assignment));
    }

    @GetMapping("/course/{courseId}")
    public List<Assignment> getCourseAssignments(@PathVariable String courseId) {
        return assignmentRepository.findByCourseId(courseId);
    }

    @GetMapping("/teacher/{id}")
    public List<Assignment> getTeacherAssignments(@PathVariable String id) {
        User teacher = userRepository.findById(id).orElseThrow();
        return assignmentRepository.findByTeacher(teacher);
    }

    public static class AssignmentRequest {
        private String title;
        private String description;
        private String course;
        private String courseId;
        private String deadline;

        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getCourse() { return course; }
        public void setCourse(String course) { this.course = course; }
        public String getCourseId() { return courseId; }
        public void setCourseId(String courseId) { this.courseId = courseId; }
        public String getDeadline() { return deadline; }
        public void setDeadline(String deadline) { this.deadline = deadline; }
    }
}
