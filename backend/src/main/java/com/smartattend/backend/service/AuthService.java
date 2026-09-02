package com.smartattend.backend.service;

import com.smartattend.backend.dto.LoginRequest;
import com.smartattend.backend.dto.LoginResponse;
import com.smartattend.backend.model.Admin;
import com.smartattend.backend.model.Teacher;
import com.smartattend.backend.repository.AdminRepository;
import com.smartattend.backend.repository.TeacherRepository;
import com.smartattend.backend.dto.ChangePasswordRequest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class AuthService {

    private final TeacherRepository teacherRepository;
    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(
            TeacherRepository teacherRepository,
            AdminRepository adminRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.teacherRepository = teacherRepository;
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Admin Login
    public LoginResponse adminLogin(LoginRequest request) {

        Optional<Admin> adminOptional =
                adminRepository.findByEmail(request.getEmail());

        if (adminOptional.isEmpty()) {

            return new LoginResponse(
                    false,
                    "Invalid Admin Credentials",
                    null,
                    null,
                    null
            );
        }

        Admin admin = adminOptional.get();

        if (!passwordEncoder.matches(
                request.getPassword(),
                admin.getPassword()
        )) {

            return new LoginResponse(
                    false,
                    "Invalid Admin Credentials",
                    null,
                    null,
                    null
            );
        }

        return new LoginResponse(
                true,
                "Admin Login Successful",
                admin.getRole(),
                null,
                admin.getName()
        );
    }

    // Teacher Login
    public LoginResponse teacherLogin(LoginRequest request) {

        Optional<Teacher> teacherOptional =
                teacherRepository.findByEmail(request.getEmail());

        if (teacherOptional.isEmpty()) {

            return new LoginResponse(
                    false,
                    "Teacher not found",
                    null,
                    null,
                    null
            );
        }

        Teacher teacher = teacherOptional.get();

        if (!passwordEncoder.matches(
                request.getPassword(),
                teacher.getPassword()
        )) {

            return new LoginResponse(
                    false,
                    "Invalid Password",
                    null,
                    null,
                    null
            );
        }

        return new LoginResponse(
                true,
                "Login Successful",
                teacher.getRole(),
                teacher.getTeacherId(),
                teacher.getName()
        );
    }
    
// Admin Change Password
public String changeAdminPassword(ChangePasswordRequest request) {

    Optional<Admin> adminOptional =
            adminRepository.findByEmail(request.getEmail());

    // Check whether admin exists
    if (adminOptional.isEmpty()) {
        return "Admin not found";
    }

    Admin admin = adminOptional.get();

    // Check current password
    if (!passwordEncoder.matches(
            request.getCurrentPassword(),
            admin.getPassword()
    )) {
        return "Current password is incorrect";
    }

    // Basic password validation
    if (request.getNewPassword() == null ||
            request.getNewPassword().length() < 6) {
        return "New password must be at least 6 characters";
    }

    // Prevent using the same password
    if (passwordEncoder.matches(
            request.getNewPassword(),
            admin.getPassword()
    )) {
        return "New password must be different from current password";
    }

    // Encrypt the new password before saving
    admin.setPassword(
            passwordEncoder.encode(request.getNewPassword())
    );

    // Save updated admin to MongoDB
    adminRepository.save(admin);

    return "Password changed successfully";
}



}