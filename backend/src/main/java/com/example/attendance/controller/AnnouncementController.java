package com.example.attendance.controller;

import com.example.attendance.model.Announcement;
import com.example.attendance.model.User;
import com.example.attendance.repository.AnnouncementRepository;
import com.example.attendance.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/announcements")
public class AnnouncementController {

    @Autowired
    private AnnouncementRepository announcementRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/course/{courseId}")
    public List<Announcement> getCourseAnnouncements(@PathVariable String courseId) {
        return announcementRepository.findByCourseIdOrderByCreatedAtDesc(courseId);
    }

    @PostMapping("/create")
    public ResponseEntity<?> createAnnouncement(@RequestBody Announcement announcement, @RequestParam String authorId) {
        return userRepository.findById(authorId)
                .map(author -> {
                    announcement.setAuthor(author);
                    announcement.setCreatedAt(LocalDateTime.now());
                    return ResponseEntity.ok(announcementRepository.save(announcement));
                })
                .orElse(ResponseEntity.badRequest().build());
    }
}
