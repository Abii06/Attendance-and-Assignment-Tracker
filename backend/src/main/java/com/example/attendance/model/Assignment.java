package com.example.attendance.model;

import lombok.*;
import jakarta.persistence.*;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "assignments")
public class Assignment {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String course;

    private String courseId;

    private LocalDate deadline;

    @ManyToOne
    @JoinColumn(name = "teacher_id")
    private User teacher;
}
