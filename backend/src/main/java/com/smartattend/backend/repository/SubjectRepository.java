package com.smartattend.backend.repository;

import com.smartattend.backend.model.Subject;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface SubjectRepository
        extends MongoRepository<Subject, String> {

    Optional<Subject> findBySubjectCode(
            String subjectCode
    );

    List<Subject> findByDepartmentAndSemester(
            String department,
            int semester
    );

    List<Subject> findByActiveTrue();

    Optional<Subject> findByIdAndActiveTrue(String id);

    Optional<Subject> findBySubjectCodeAndActiveTrue(String subjectCode);
}