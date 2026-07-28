package com.smartattend.backend.service;

import com.smartattend.backend.model.Teacher;
import com.smartattend.backend.repository.TeacherRepository;

import org.springframework.stereotype.Service;

import java.util.List;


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
    // Update Teacher
public Teacher updateTeacher(String id, Teacher updatedTeacher) {

    Teacher existingTeacher = teacherRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Teacher not found"));

    existingTeacher.setTeacherId(updatedTeacher.getTeacherId());
    existingTeacher.setName(updatedTeacher.getName());
    if (!existingTeacher.getEmail().equals(updatedTeacher.getEmail())
        && teacherRepository.existsByEmail(updatedTeacher.getEmail())) {
    throw new RuntimeException("Teacher with this email already exists.");
}
    existingTeacher.setPassword(updatedTeacher.getPassword());
    existingTeacher.setDepartment(updatedTeacher.getDepartment());
    existingTeacher.setRole(updatedTeacher.getRole());

    return teacherRepository.save(existingTeacher);
}

// Delete Teacher
public void deleteTeacher(String id) {

    Teacher teacher = teacherRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Teacher not found"));

    teacherRepository.delete(teacher);
}
}