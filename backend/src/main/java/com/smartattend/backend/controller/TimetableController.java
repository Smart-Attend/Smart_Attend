package com.smartattend.backend.controller;

import com.smartattend.backend.model.Timetable;
import com.smartattend.backend.service.TimetableService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/timetable")
@CrossOrigin(origins = "http://localhost:5173")
public class TimetableController {

    private final TimetableService service;

    public TimetableController(TimetableService service) {
        this.service = service;
    }

    // Create
    @PostMapping
    public Timetable addTimetable(
            @RequestBody Timetable timetable
    ) {
        return service.addTimetable(timetable);
    }

    // Get All
    @GetMapping
    public List<Timetable> getAllTimetables() {
        return service.getAllTimetables();
    }

    // Get One Teacher Timetable
    @GetMapping("/teacher/{teacherId}")
    public List<Timetable> getTeacherTimetable(
            @PathVariable String teacherId
    ) {
        return service.getTeacherTimetable(teacherId);
    }

    // Update
    @PutMapping("/{id}")
    public Timetable updateTimetable(
            @PathVariable String id,
            @RequestBody Timetable timetable
    ) {
        return service.updateTimetable(id, timetable);
    }

    // Soft Delete
    @DeleteMapping("/{id}")
    public void deleteTimetable(
            @PathVariable String id
    ) {
        service.deleteTimetable(id);
    }

    @GetMapping("/teacher/{teacherId}/today")
    public List<Timetable> getTodayTimetable(
            @PathVariable String teacherId
    ) {
        return service.getTodayTimetable(teacherId);
    }

}