package com.smartattend.backend.controller;

import com.smartattend.backend.model.Classroom;
import com.smartattend.backend.service.ClassroomService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/classrooms")
@CrossOrigin(origins = "http://localhost:5173")
public class ClassroomController {

    private final ClassroomService classroomService;

    public ClassroomController(
            ClassroomService classroomService
    ) {
        this.classroomService = classroomService;
    }

    // Add Classroom
    @PostMapping
    public Classroom addClassroom(
            @RequestBody Classroom classroom
    ) {
        return classroomService.addClassroom(classroom);
    }

    // Get All Classrooms
    @GetMapping
    public List<Classroom> getAllClassrooms() {

        return classroomService.getAllClassrooms();
    }

    // Get Classroom By Room Number
    @GetMapping("/{roomNumber}")
    public Classroom getRoom(
            @PathVariable String roomNumber
    ) {
        return classroomService.getRoom(roomNumber);
    }

    // Get Classroom By MongoDB Id
    @GetMapping("/id/{id}")
    public Classroom getClassroomById(
            @PathVariable String id
    ) {
        return classroomService.getClassroomById(id);
    }
    // Update
    @PutMapping("/{id}")
    public Classroom updateClassroom(
            @PathVariable String id,
            @RequestBody Classroom classroom
    ) {
        return classroomService.updateClassroom(id, classroom);
    }

    // Delete
    @DeleteMapping("/{id}")
    public void deleteClassroom(
            @PathVariable String id
    ) {
        classroomService.deleteClassroom(id);
    }
}