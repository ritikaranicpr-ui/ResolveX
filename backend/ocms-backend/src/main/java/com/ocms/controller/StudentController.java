
package com.ocms.controller;

import com.ocms.entity.Student;
import com.ocms.service.StudentService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.Map;

@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = {
        "http://127.0.0.1:5500",
        "http://localhost:5500"
})
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    // STUDENT REGISTRATION
    @PostMapping("/register")
    public ResponseEntity<?> registerStudent(
            @Valid @RequestBody Student student) {

        try {
            Student savedStudent =
                    studentService.registerStudent(student);

            return ResponseEntity.status(HttpStatus.CREATED).body(
                    Map.of(
                            "message", "Student registered successfully",
                            "studentId", savedStudent.getStudentId()
                    )
            );

        } catch (IllegalArgumentException ex) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", ex.getMessage())
            );
        }
    }

    // STUDENT LOGIN
    @PostMapping("/login")
    public ResponseEntity<?> loginStudent(
            @RequestBody Map<String, String> loginData) {

        try {
            String email = loginData.get("email");
            String password = loginData.get("password");

            if (email == null || email.isBlank()
                    || password == null || password.isBlank()) {

                return ResponseEntity.badRequest().body(
                        Map.of("message",
                                "Email and password are required")
                );
            }

            Student student =
                    studentService.loginStudent(
                            email.trim(), password
                    );

            // Never return the password to the frontend.
            return ResponseEntity.ok(
                    Map.of(
                            "message", "Login successful",
                            "studentId", student.getStudentId(),
                            "fullName", student.getFullName(),
                            "email", student.getEmail(),
                            "role", "STUDENT"
                    )
            );

        } catch (IllegalArgumentException ex) {

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                    Map.of("message", ex.getMessage())
            );
        }
    }
}