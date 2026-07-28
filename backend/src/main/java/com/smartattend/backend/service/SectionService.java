package com.smartattend.backend.service;

import com.smartattend.backend.model.Section;
import com.smartattend.backend.repository.SectionRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SectionService {

    private final SectionRepository repository;

    public SectionService(SectionRepository repository) {
        this.repository = repository;
    }

    // Add
    public Section addSection(Section section) {

        if (repository.findByDepartmentAndSemesterAndSection(
                section.getDepartment(),
                section.getSemester(),
                section.getSection()
        ).isPresent()) {

            throw new RuntimeException("Section already exists.");
        }

        section.setActive(true);

        return repository.save(section);
    }

    // Get All
    public List<Section> getAllSections() {
        return repository.findByActiveTrue();
    }

    // Department
    public List<Section> getSectionsByDepartment(
            String department
    ) {
        return repository.findByDepartment(department);
    }

    // Department + Semester
    public List<Section> getSectionsByDepartmentAndSemester(
            String department,
            int semester
    ) {
        return repository.findByDepartmentAndSemester(
                department,
                semester
        );
    }

    // Update
    public Section updateSection(
            String id,
            Section updatedSection
    ) {

        Section section = repository.findByIdAndActiveTrue(id)
                .orElseThrow(() ->
                        new RuntimeException("Section not found"));

        section.setDepartment(updatedSection.getDepartment());
        section.setSemester(updatedSection.getSemester());
        section.setSection(updatedSection.getSection());

        return repository.save(section);
    }

    // Delete
    public void deleteSection(String id) {

        Section section = repository.findByIdAndActiveTrue(id)
                .orElseThrow(() ->
                        new RuntimeException("Section not found"));

        section.setActive(false);

        repository.save(section);
    }
}