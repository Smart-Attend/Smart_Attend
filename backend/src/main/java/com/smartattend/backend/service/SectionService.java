package com.smartattend.backend.service;

import com.smartattend.backend.model.Section;
import com.smartattend.backend.repository.SectionRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SectionService {

    private final SectionRepository repository;

    public SectionService(
            SectionRepository repository
    ) {
        this.repository = repository;
    }

    // Add Section
    public Section addSection(
            Section section
    ) {

        // Prevent duplicate section
        if (repository.findByDepartmentAndSemesterAndSection(
                section.getDepartment(),
                section.getSemester(),
                section.getSection()
        ).isPresent()) {

            throw new RuntimeException(
                    "Section already exists."
            );
        }

        return repository.save(section);
    }

    // Get all sections
    public List<Section> getAllSections() {

        return repository.findAll();
    }

    // Get sections by department
    public List<Section> getSectionsByDepartment(
            String department
    ) {

        return repository.findByDepartment(
                department
        );
    }

    // Get sections by department and semester
    public List<Section> getSectionsByDepartmentAndSemester(
            String department,
            int semester
    ) {

        return repository.findByDepartmentAndSemester(
                department,
                semester
        );
    }
}