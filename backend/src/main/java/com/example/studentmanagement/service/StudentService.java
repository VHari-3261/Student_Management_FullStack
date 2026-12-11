package com.example.studentmanagement.service;

import com.example.studentmanagement.entity.Student;
import com.example.studentmanagement.repository.StudentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service
public class StudentService {
    private final StudentRepository repository;
    public StudentService(StudentRepository repository) { this.repository = repository; }

    public List<Student> findAll() { return repository.findAll(); }

    public Student findById(Long id) {
        return repository.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found"));
    }

    public Student create(Student student) {
        if (repository.existsByEmailIgnoreCase(student.getEmail()))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already exists");
        student.setId(null);
        return repository.save(student);
    }

    public Student update(Long id, Student input) {
        Student current = findById(id);
        if (repository.existsByEmailIgnoreCaseAndIdNot(input.getEmail(), id))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already exists");
        current.setName(input.getName());
        current.setEmail(input.getEmail());
        current.setCourse(input.getCourse());
        current.setYearLevel(input.getYearLevel());
        current.setStatus(input.getStatus());
        current.setEnrollmentDate(input.getEnrollmentDate());
        return repository.save(current);
    }

    public void delete(Long id) { repository.delete(findById(id)); }
}
