package com.example.attendance;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import com.example.attendance.model.User;
import com.example.attendance.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.example.attendance.model.Course;
import com.example.attendance.repository.CourseRepository;
import java.util.UUID;

@SpringBootApplication
public class AttendanceApplication {
    public static void main(String[] args) {
        SpringApplication.run(AttendanceApplication.class, args);
    }

    @Bean
    public CommandLineRunner initData(UserRepository userRepository, CourseRepository courseRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            if (userRepository.findByUsername("admin").isEmpty()) {
                User admin = User.builder()
                        .username("admin")
                        .password(passwordEncoder.encode("Admin123"))
                        .email("admin@classmatrix.com")
                        .fullName("System Administrator")
                        .role(User.Role.ADMIN)
                        .build();
                userRepository.save(admin);
            }

            // Ensure all courses have join codes
            courseRepository.findAll().forEach(course -> {
                if (course.getJoinCode() == null) {
                    course.setJoinCode(UUID.randomUUID().toString().substring(0, 6).toUpperCase());
                    courseRepository.save(course);
                }
            });
        };
    }
}
