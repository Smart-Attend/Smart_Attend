package com.smartattend.backend.service;

import com.smartattend.backend.model.TeacherAssignment;
import com.smartattend.backend.repository.TeacherAssignmentRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TeacherAssignmentService {

    private final TeacherAssignmentRepository repository;

    public TeacherAssignmentService(
            TeacherAssignmentRepository repository
    ) {
        this.repository = repository;
    }

    // Assign teacher to subject
    public TeacherAssignment assignTeacher(
            TeacherAssignment assignment
    ) {

        if (assignment.getTeacherId() == null ||
                assignment.getTeacherId().isBlank()) {

            throw new RuntimeException(
                    "Teacher is required."
            );
        }

        if (assignment.getSubjectCode() == null ||
                assignment.getSubjectCode().isBlank()) {

            throw new RuntimeException(
                    "Subject is required."
            );
        }

        if (assignment.getSectionIds() == null ||
                assignment.getSectionIds().isEmpty()) {

            throw new RuntimeException(
                    "At least one section must be assigned."
            );
        }

        if (assignment.getClassroomIds() == null ||
                assignment.getClassroomIds().isEmpty()) {

            throw new RuntimeException(
                    "At least one classroom must be assigned."
            );
        }

        if (repository.findByTeacherIdAndSubjectCodeAndActiveTrue(
                assignment.getTeacherId(),
                assignment.getSubjectCode()
        ).isPresent()) {

            throw new RuntimeException(
                    "Teacher is already assigned to this subject."
            );
        }

        assignment.setActive(true);

        return repository.save(assignment);
    }

    // Get all assignments
    public List<TeacherAssignment> getAllAssignments() {

        return repository.findAll();
    }

    // Get all active assignments of one teacher
    public List<TeacherAssignment> getAssignmentsByTeacher(
            String teacherId
    ) {

        return repository.findByTeacherIdAndActiveTrue(
                teacherId
        );
    }
}