package com.smartattend.backend.controller;

import com.smartattend.backend.model.Subject;
import com.smartattend.backend.service.SubjectService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/subjects")
@CrossOrigin(origins = "http://localhost:5173")
public class SubjectController {

    private final SubjectService subjectService;

    public SubjectController(
            SubjectService subjectService
    ) {
        this.subjectService = subjectService;
    }

    // Add Subject
    @PostMapping
    public Subject addSubject(
            @RequestBody Subject subject
    ) {

        return subjectService.addSubject(subject);
    }

    // Get All Subjects
    @GetMapping
    public List<Subject> getAllSubjects() {

        return subjectService.getAllSubjects();
    }

    // Get Active Subjects
    @GetMapping("/active")
    public List<Subject> getActiveSubjects() {

        return subjectService.getActiveSubjects();
    }

    // Get Subjects by Department and Semester
    @GetMapping("/{department}/{semester}")
    public List<Subject> getSubjectsByDepartmentAndSemester(
            @PathVariable String department,
            @PathVariable int semester
    ) {

        return subjectService.getSubjectsByDepartmentAndSemester(
                department,
                semester
        );
    }

    // Update Subject
    @PutMapping("/{id}")
    public Subject updateSubject(
            @PathVariable String id,
            @RequestBody Subject subject
    ) {

        return subjectService.updateSubject(id, subject);
    }

    // Delete Subject
    @DeleteMapping("/{id}")
    public void deleteSubject(
            @PathVariable String id
    ) {

        subjectService.deleteSubject(id);
    }
}