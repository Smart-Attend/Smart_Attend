package com.smartattend.backend.controller;

import com.smartattend.backend.dto.LoginRequest;
import com.smartattend.backend.dto.LoginResponse;
import com.smartattend.backend.service.AuthService;
import com.smartattend.backend.dto.ChangePasswordRequest;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    // Admin Login
    @PostMapping("/admin/login")
    public LoginResponse adminLogin(
            @RequestBody LoginRequest request
    ) {
        return authService.adminLogin(request);
    }

    // Teacher Login
    @PostMapping("/teacher/login")
    public LoginResponse teacherLogin(
            @RequestBody LoginRequest request
    ) {
        return authService.teacherLogin(request);
    }
    
// Admin Change Password
@PostMapping("/admin/change-password")
public String changeAdminPassword(
        @RequestBody ChangePasswordRequest request
) {
    return authService.changeAdminPassword(request);
}


}