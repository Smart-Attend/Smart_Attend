package com.smartattend.backend.repository;

import com.smartattend.backend.model.Section;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface SectionRepository
        extends MongoRepository<Section, String> {

    List<Section> findByDepartment(String department);

    List<Section> findByDepartmentAndSemester(
            String department,
            int semester
    );

    Optional<Section> findByDepartmentAndSemesterAndSection(
            String department,
            int semester,
            String section
    );

    List<Section> findByActiveTrue();

    Optional<Section> findByIdAndActiveTrue(String id);
}