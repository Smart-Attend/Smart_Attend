package com.smartattend.backend.controller;

import com.smartattend.backend.model.Section;
import com.smartattend.backend.service.SectionService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sections")
@CrossOrigin(origins = "http://localhost:5173")
public class SectionController {

    private final SectionService service;

    public SectionController(
            SectionService service
    ) {
        this.service = service;
    }

    // Add Section
    @PostMapping
    public Section addSection(
            @RequestBody Section section
    ) {
        return service.addSection(section);
    }

    // Get All Sections
    @GetMapping
    public List<Section> getAllSections() {
        return service.getAllSections();
    }

    // Get Sections By Department
    @GetMapping("/department/{department}")
    public List<Section> getSectionsByDepartment(
            @PathVariable String department
    ) {
        return service.getSectionsByDepartment(department);
    }

    // Get Sections By Department And Semester
    @GetMapping("/department/{department}/semester/{semester}")
    public List<Section> getSectionsByDepartmentAndSemester(
            @PathVariable String department,
            @PathVariable int semester
    ) {
        return service.getSectionsByDepartmentAndSemester(
                department,
                semester
        );
    }
    // Update
    @PutMapping("/{id}")
    public Section updateSection(
            @PathVariable String id,
            @RequestBody Section section
    ) {
        return service.updateSection(id, section);
    }

    // Delete
    @DeleteMapping("/{id}")
    public void deleteSection(
            @PathVariable String id
    ) {
        service.deleteSection(id);
    }
}