
package com.ocms.service;

import com.ocms.entity.Complaint;
import com.ocms.entity.Student;
import com.ocms.repository.ComplaintRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final StudentService studentService;

    public ComplaintService(
            ComplaintRepository complaintRepository,
            StudentService studentService) {
        this.complaintRepository = complaintRepository;
        this.studentService = studentService;
    }

    public Complaint submitComplaint(
            Complaint complaint, String studentEmail) {

        Student student =
                studentService.getStudentByEmail(studentEmail);

        complaint.setStudent(student);
        complaint.setStatus("Pending");

        return complaintRepository.save(complaint);
    }

    public List<Complaint> getAllComplaints() {
        return complaintRepository.findAll();
    }

    public List<Complaint> getStudentComplaints(Long studentId) {
        return complaintRepository
                .findByStudentStudentId(studentId);
    }

    public Complaint updateComplaintStatus(
            Long complaintId,
            String status,
            String remarks) {

        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() ->
                        new RuntimeException("Complaint not found"));

        if (!List.of(
                "Pending",
                "In Progress",
                "Resolved",
                "Rejected"
        ).contains(status)) {
            throw new IllegalArgumentException("Invalid complaint status");
        }

        complaint.setStatus(status);
        complaint.setAdminRemarks(remarks);

        return complaintRepository.save(complaint);
    }
}
