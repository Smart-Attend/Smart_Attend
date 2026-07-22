package com.smartattend.backend.service;

import com.smartattend.backend.model.Teacher;
import com.smartattend.backend.repository.TeacherRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import org.springframework.data.mongodb.core.index.Indexed;

@Service
public class TeacherService {

    private final TeacherRepository teacherRepository;

    public TeacherService(
            TeacherRepository teacherRepository
    ) {
        this.teacherRepository = teacherRepository;
    }

    // Register Teacher
    public Teacher addTeacher(
            Teacher teacher
    ) {

        // Check if email already exists
        if (teacherRepository.existsByEmail(teacher.getEmail())) {
            throw new RuntimeException("Teacher with this email already exists.");
        }

        return teacherRepository.save(teacher);
    }

    // Get All Teachers
    public List<Teacher> getAllTeachers() {

        return teacherRepository.findAll();
    }

    // Find Teacher by Email
    public Teacher getTeacherByEmail(
            String email
    ) {

        return teacherRepository
                .findByEmail(email)
                .orElse(null);
    }
}