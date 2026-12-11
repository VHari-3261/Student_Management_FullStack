package com.example.studentmanagement.config;

import com.example.studentmanagement.entity.Student;
import com.example.studentmanagement.repository.StudentRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import java.time.LocalDate;

@Configuration
public class DataSeeder {
    @Bean
    CommandLineRunner seedStudents(StudentRepository repository) {
        return args -> {
            if (repository.count() == 0) {
                repository.save(make("Aarav Sharma", "aarav@example.com", "Computer Science", "3rd Year", "ACTIVE", 2024));
                repository.save(make("Diya Reddy", "diya@example.com", "Data Science", "2nd Year", "ACTIVE", 2025));
                repository.save(make("Rohan Kumar", "rohan@example.com", "Electronics", "4th Year", "GRADUATED", 2022));
                repository.save(make("Meera Patel", "meera@example.com", "Computer Science", "1st Year", "INACTIVE", 2026));
                repository.save(make("Arjun Nair", "arjun@example.com", "Mechanical", "3rd Year", "ACTIVE", 2024));
            }
        };
    }
    private Student make(String name, String email, String course, String year, String status, int enrolled) {
        Student s = new Student();
        s.setName(name); s.setEmail(email); s.setCourse(course); s.setYearLevel(year);
        s.setStatus(status); s.setEnrollmentDate(LocalDate.of(enrolled, 6, 15));
        return s;
    }
}
