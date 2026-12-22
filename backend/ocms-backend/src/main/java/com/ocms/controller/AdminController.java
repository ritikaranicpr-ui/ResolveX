
package com.ocms.controller;

import com.ocms.entity.Admin;
import com.ocms.service.AdminService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admins")
@CrossOrigin(origins = "http://127.0.0.1:5500")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @PostMapping("/setup")
    public ResponseEntity<?> setupAdmin(
            @RequestBody Admin admin) {

        try {
            Admin savedAdmin = adminService.registerAdmin(admin);

            return ResponseEntity.status(HttpStatus.CREATED).body(
                    Map.of(
                            "message", "Admin created successfully",
                            "adminId", savedAdmin.getAdminId()
                    )
            );

        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", ex.getMessage())
            );
        }
    }
}
