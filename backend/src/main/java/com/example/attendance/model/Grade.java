package com.example.attendance.model;

import lombok.*;
import jakarta.persistence.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "grades")
public class Grade {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @OneToOne
    @JoinColumn(name = "submission_id")
    private Submission submission;

    private Double marks;

    @Column(columnDefinition = "TEXT")
    private String feedback;
}
