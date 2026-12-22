
package com.ocms.repository;

import com.ocms.entity.Complaint;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ComplaintRepository extends JpaRepository<Complaint, Long> {

    List<Complaint> findByStudentStudentId(Long studentId);

    List<Complaint> findByStatus(String status);

    List<Complaint> findByStudentStudentIdAndStatus(
            Long studentId, String status);
}
