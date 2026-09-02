package com.smartattend.backend.controller;

import com.smartattend.backend.model.Student;
import com.smartattend.backend.service.StudentService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = "http://localhost:5173")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @PostMapping
    public Student addStudent(@RequestBody Student student) {
        return studentService.addStudent(student);
    }

    @GetMapping
    public List<Student> getAllStudents() {
        return studentService.getAllStudents();
    }

    @PutMapping("/{id}")
    public Student updateStudent(
            @PathVariable String id,
            @RequestBody Student student
    ) {
        return studentService.updateStudent(id, student);
    }

    @DeleteMapping("/{id}")
    public void deleteStudent(
            @PathVariable String id
    ) {
        studentService.deleteStudent(id);
    }
    @PostMapping("/{id}/register-face")
    public ResponseEntity<?> registerFace(@PathVariable String id) {

        boolean success = studentService.registerFace(id);

        if (success) {
            return ResponseEntity.ok("Face Registered Successfully");
        }

        return ResponseEntity.badRequest().body("Registration Failed");
    }

    @PostMapping("/{id}/register-face-images")
    public ResponseEntity<?> registerFaceWithImages(
            @PathVariable String id,
            @RequestBody com.smartattend.backend.dto.RegisterFaceImagesRequest request
    ) {
        if (request == null || request.getImages() == null || request.getImages().isEmpty()) {
            return ResponseEntity.badRequest().body("No face photos received for registration.");
        }

        boolean success = studentService.registerFaceWithImages(id, request.getImages());

        if (success) {
            return ResponseEntity.ok("Face Registered Successfully with Multi-Angle Photos");
        }

        return ResponseEntity.badRequest().body("Face registration failed during embedding generation.");
    }

    @DeleteMapping("/{id}/permanent")
    public ResponseEntity<?> permanentDeleteStudent(
            @PathVariable String id
    ) {

        studentService.permanentDeleteStudent(id);

        return ResponseEntity.ok("Student Permanently Deleted");
    }

    @GetMapping("/deleted")
    public List<Student> getDeletedStudents() {
        return studentService.getDeletedStudents();
    }

    @PutMapping("/{id}/restore")
    public ResponseEntity<?> restoreStudent(@PathVariable String id) {

        studentService.restoreStudent(id);

        return ResponseEntity.ok("Student Restored");
}
    
}