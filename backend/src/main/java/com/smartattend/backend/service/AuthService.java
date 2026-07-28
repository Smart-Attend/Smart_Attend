package com.smartattend.backend.service;

import com.smartattend.backend.dto.LoginRequest;
import com.smartattend.backend.dto.LoginResponse;
import com.smartattend.backend.model.Teacher;
import com.smartattend.backend.repository.TeacherRepository;

import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class AuthService {

    private final TeacherRepository teacherRepository;

    public AuthService(TeacherRepository teacherRepository) {
        this.teacherRepository = teacherRepository;
    }

    // Admin Login
    public LoginResponse adminLogin(LoginRequest request) {

        if ("admin@bmsce.edu.in".equals(request.getEmail())
                && "admin123".equals(request.getPassword())) {

            return new LoginResponse(
                    true,
                    "Admin Login Successful",
                    "ADMIN",
                    null,
                    "Administrator"
            );
        }

        return new LoginResponse(
                false,
                "Invalid Admin Credentials",
                null,
                null,
                null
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

        if (!teacher.getPassword().equals(request.getPassword())) {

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
}