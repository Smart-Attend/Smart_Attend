package com.smartattend.backend.controller;

import com.smartattend.backend.model.AttendanceSession;
import com.smartattend.backend.service.AttendanceSessionService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sessions")
@CrossOrigin(origins = "http://localhost:5173")
public class AttendanceSessionController {

    private final AttendanceSessionService service;

    public AttendanceSessionController(
            AttendanceSessionService service
    ) {
        this.service = service;
    }

    @PostMapping("/start")
    public AttendanceSession startSession(
            @RequestBody AttendanceSession session
    ) {
        return service.startSession(session);
    }

    @PutMapping("/{id}/stop")
    public AttendanceSession stopSession(
            @PathVariable String id
    ) {
        return service.stopSession(id);
    }

    @GetMapping
    public List<AttendanceSession> getAllSessions() {
        return service.getAllSessions();
    }

    @GetMapping("/{id}")
    public AttendanceSession getSession(
            @PathVariable String id
    ) {
        return service.getSession(id);
    }
    @GetMapping("/active")
    public List<AttendanceSession> getActiveSessions() {

        return service.getActiveSessions();
}
}