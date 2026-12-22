
package com.ocms.controller;

import com.ocms.entity.Complaint;
import com.ocms.service.ComplaintService;
import com.ocms.service.StudentService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.RequestParam;

import jakarta.validation.Valid;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/complaints")
@CrossOrigin(origins = "http://127.0.0.1:5500")
public class ComplaintController {

    private final ComplaintService complaintService;
    private final StudentService studentService;

    // Constructor
    public ComplaintController(
            ComplaintService complaintService,
            StudentService studentService) {

        this.complaintService = complaintService;
        this.studentService = studentService;
    }

    // Submit new complaint
    @PostMapping
    public ResponseEntity<?> submitComplaint(
            @Valid @RequestBody Complaint complaint,
            @RequestParam String studentEmail) {

        try {
            Complaint savedComplaint =
                    complaintService.submitComplaint(
                            complaint, studentEmail
                    );

            return ResponseEntity.ok(
                    Map.of(
                            "message", "Complaint submitted successfully",
                            "complaintId", savedComplaint.getComplaintId()
                    )
            );

        } catch (RuntimeException ex) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", ex.getMessage())
            );
        }
    }

    // Get all complaints
    @GetMapping
    public List<Complaint> getAllComplaints() {
        return complaintService.getAllComplaints();
    }

    // Get complaints by student email
    @GetMapping("/student")
    public List<Complaint> getStudentComplaints(
            @RequestParam String email) {

        var student = studentService.getStudentByEmail(email);

        return complaintService.getStudentComplaints(
                student.getStudentId()
        );
    }

    // Update complaint status
    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateComplaintStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        try {
            Complaint updated = complaintService.updateComplaintStatus(
                    id,
                    request.get("status"),
                    request.get("remarks")
            );

            return ResponseEntity.ok(
                    Map.of(
                            "message", "Complaint updated successfully",
                            "complaintId", updated.getComplaintId(),
                            "status", updated.getStatus()
                    )
            );

        } catch (RuntimeException ex) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", ex.getMessage())
            );
        }
    }
}