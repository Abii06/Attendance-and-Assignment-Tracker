package com.example.attendance.repository;

import com.example.attendance.model.Announcement;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AnnouncementRepository extends JpaRepository<Announcement, String> {
    List<Announcement> findByCourseIdOrderByCreatedAtDesc(String courseId);
}
