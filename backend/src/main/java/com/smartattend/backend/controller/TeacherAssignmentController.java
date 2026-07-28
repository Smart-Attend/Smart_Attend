package com.smartattend.backend.controller;

import com.smartattend.backend.model.TeacherAssignment;
import com.smartattend.backend.service.TeacherAssignmentService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/teacher-assignments")
@CrossOrigin(origins = "http://localhost:5173")
public class TeacherAssignmentController {
    

    private final TeacherAssignmentService service;

    public TeacherAssignmentController(
            TeacherAssignmentService service
    ) {
        this.service = service;
    }

    // Assign teacher to subject
    @PostMapping
    public TeacherAssignment assignTeacher(
            @RequestBody TeacherAssignment assignment
    ) {
        return service.assignTeacher(assignment);
    }

    // Get all assignments
    @GetMapping
    public List<TeacherAssignment> getAllAssignments() {
        return service.getAllAssignments();
    }

    // Get assignments of one teacher
    @GetMapping("/teacher/{teacherId}")
    public List<TeacherAssignment> getAssignmentsByTeacher(
            @PathVariable String teacherId
    ) {
        return service.getAssignmentsByTeacher(teacherId);
    }
    // Update assignment
    @PutMapping("/{id}")
    public TeacherAssignment updateAssignment(
            @PathVariable String id,
            @RequestBody TeacherAssignment assignment
    ) {
        return service.updateAssignment(id, assignment);
    }
    // Delete assignment
    @DeleteMapping("/{id}")
    public void deleteAssignment(
            @PathVariable String id
    ) {
        service.deleteAssignment(id);
}
}