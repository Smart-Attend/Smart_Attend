package com.smartattend.backend.repository;

import com.smartattend.backend.model.TeacherAssignment;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface TeacherAssignmentRepository
        extends MongoRepository<TeacherAssignment, String> {

    // All active assignments of one teacher
    List<TeacherAssignment> findByTeacherIdAndActiveTrue(
            String teacherId
    );

    // All active teachers handling one subject
    List<TeacherAssignment> findBySubjectCodeAndActiveTrue(
            String subjectCode
    );

    // Check duplicate active assignment
    Optional<TeacherAssignment>
    findByTeacherIdAndSubjectCodeAndActiveTrue(
            String teacherId,
            String subjectCode
    );

    Optional<TeacherAssignment> findByIdAndActiveTrue(String id);
    List<TeacherAssignment> findByActiveTrue();
}