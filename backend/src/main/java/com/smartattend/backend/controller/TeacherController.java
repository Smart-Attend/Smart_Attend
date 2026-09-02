package com.smartattend.backend.controller;

import com.smartattend.backend.model.Teacher;
import com.smartattend.backend.service.TeacherService;

import org.springframework.web.bind.annotation.*;
import com.smartattend.backend.dto.ChangePasswordRequest;
import java.util.List;

@RestController
@RequestMapping("/api/teachers")
@CrossOrigin(origins = "http://localhost:5173")
public class TeacherController {

    private final TeacherService teacherService;

    public TeacherController(
            TeacherService teacherService
    ) {
        this.teacherService = teacherService;
    }

    // Register Teacher
    @PostMapping
    public Teacher addTeacher(
            @RequestBody Teacher teacher
    ) {

        return teacherService.addTeacher(teacher);
    }

    // Get All Teachers
    @GetMapping
    public List<Teacher> getAllTeachers() {

        return teacherService.getAllTeachers();
    }

    // Get Teacher by Email
    @GetMapping("/email/{email}")
    public Teacher getTeacherByEmail(
            @PathVariable String email
    ) {

        return teacherService.getTeacherByEmail(email);
    }
    // Update Teacher
    @PutMapping("/{id}")
    public Teacher updateTeacher(
            @PathVariable String id,
            @RequestBody Teacher teacher
    ) {
        return teacherService.updateTeacher(id, teacher);
    }

    // Delete Teacher
    @DeleteMapping("/{id}")
    public void deleteTeacher(
            @PathVariable String id
    ) {
        teacherService.deleteTeacher(id);
    }
    @PostMapping("/change-password")
public String changePassword(
@RequestBody ChangePasswordRequest request
) {
return teacherService.changePassword(request);
}

}