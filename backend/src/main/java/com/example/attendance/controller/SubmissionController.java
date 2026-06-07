package com.example.attendance.controller;

import com.example.attendance.model.Assignment;
import com.example.attendance.model.Submission;
import com.example.attendance.model.User;
import com.example.attendance.model.Grade;
import com.example.attendance.repository.AssignmentRepository;
import com.example.attendance.repository.SubmissionRepository;
import com.example.attendance.repository.UserRepository;
import com.example.attendance.repository.GradeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.io.File;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.HttpStatus;

@RestController
@RequestMapping("/api/submissions")
@CrossOrigin(origins = "*")
public class SubmissionController {

    @Autowired
    private SubmissionRepository submissionRepository;

    @Autowired
    private AssignmentRepository assignmentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private GradeRepository gradeRepository;

    @PostMapping(value = "/submit", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Submission> submitAssignment(
            @RequestParam("assignmentId") String assignmentId,
            @RequestParam("studentId") String studentId,
            @RequestParam(value = "content", required = false) String content,
            @RequestParam(value = "file", required = false) MultipartFile file) {
            
        Assignment assignment = assignmentRepository.findById(assignmentId).orElseThrow();
        User student = userRepository.findById(studentId).orElseThrow();

        Submission submission = Submission.builder()
                .assignment(assignment)
                .student(student)
                .content(content)
                .submissionDate(LocalDateTime.now())
                .build();
                
        if (file != null && !file.isEmpty()) {
            try {
                String uploadDir = "uploads/submissions/";
                File dir = new File(uploadDir);
                if (!dir.exists()) {
                    dir.mkdirs();
                }
                
                String fileName = System.currentTimeMillis() + "_" + file.getOriginalFilename().replaceAll("[^a-zA-Z0-9.-]", "_");
                Path filePath = Paths.get(uploadDir, fileName);
                Files.copy(file.getInputStream(), filePath);
                
                submission.setFileUrl("/api/submissions/download/" + fileName);
                submission.setFileName(file.getOriginalFilename());
            } catch (IOException e) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
            }
        }
        
        return ResponseEntity.ok(submissionRepository.save(submission));
    }

    @GetMapping("/download/{fileName:.+}")
    public ResponseEntity<Resource> downloadFile(@PathVariable String fileName) {
        try {
            Path filePath = Paths.get("uploads/submissions/").resolve(fileName).normalize();
            Resource resource = new UrlResource(filePath.toUri());

            if (resource.exists()) {
                return ResponseEntity.ok()
                        .contentType(MediaType.APPLICATION_OCTET_STREAM)
                        .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + resource.getFilename() + "\"")
                        .body(resource);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception ex) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/assignment/{id}")
    public List<Submission> getSubmissionsForAssignment(@PathVariable String id) {
        Assignment assignment = assignmentRepository.findById(id).orElseThrow();
        return submissionRepository.findByAssignment(assignment);
    }

    @GetMapping("/student/{studentId}")
    public List<Submission> getSubmissionsForStudent(@PathVariable String studentId) {
        User student = userRepository.findById(studentId).orElseThrow();
        return submissionRepository.findByStudent(student);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> cancelSubmission(@PathVariable String id) {
        Submission submission = submissionRepository.findById(id).orElseThrow();
        if (submission.getFileName() != null) {
            try {
                Path filePath = Paths.get("uploads/submissions/").resolve(submission.getFileName()).normalize();
                Files.deleteIfExists(filePath);
            } catch (IOException e) {
                // ignore
            }
        }
        submissionRepository.delete(submission);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/grade/{submissionId}")
    public ResponseEntity<Submission> gradeSubmission(@PathVariable String submissionId, @RequestParam String grade) {
        Submission submission = submissionRepository.findById(submissionId).orElseThrow();
        submission.setGrade(grade);
        return ResponseEntity.ok(submissionRepository.save(submission));
    }

    public static class SubmissionRequest {
        private String assignmentId;
        private String studentId;
        private String content;

        public String getAssignmentId() { return assignmentId; }
        public void setAssignmentId(String assignmentId) { this.assignmentId = assignmentId; }
        public String getStudentId() { return studentId; }
        public void setStudentId(String studentId) { this.studentId = studentId; }
        public String getContent() { return content; }
        public void setContent(String content) { this.content = content; }
    }
}
