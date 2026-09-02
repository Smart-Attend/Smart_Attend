package com.smartattend.backend.controller;

import com.smartattend.backend.dto.CombineSectionsRequest;
import com.smartattend.backend.dto.StartSessionRequest;
import com.smartattend.backend.model.AttendanceSession;
import com.smartattend.backend.service.AttendanceSessionService;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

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

    // Step 1A: Initialize Single Session (reserves room, camera stays OFF)
    @PostMapping("/start/{timetableId}")
    public AttendanceSession startSession(
            @PathVariable String timetableId,
            @RequestHeader(value = "X-Teacher-Id", required = false) String teacherId,
            @RequestBody(required = false) StartSessionRequest request
    ) {
        String roomId = (request != null) ? request.getRoomId() : null;
        return service.initiateSession(timetableId, teacherId, roomId);
    }

    // Step 1B: Combine Multiple Sections into a Single Session
    @PostMapping("/combine")
    public AttendanceSession combineSections(
            @RequestHeader(value = "X-Teacher-Id", required = false) String teacherId,
            @RequestBody CombineSectionsRequest request
    ) {
        return service.combineSections(request, teacherId);
    }

    // Step 2: Start AI Attendance / Face Recognition (Camera ON)
    @PostMapping("/{sessionId}/start-attendance")
    public AttendanceSession startAttendance(
            @PathVariable String sessionId,
            @RequestHeader(value = "X-Teacher-Id", required = false) String teacherId
    ) {
        return service.startAttendance(sessionId, teacherId);
    }

    // Complete Session Manually (Marks all students in session as Present, releases room)
    @PostMapping("/{sessionId}/complete-manual")
    public AttendanceSession completeSessionManually(
            @PathVariable String sessionId,
            @RequestHeader(value = "X-Teacher-Id", required = false) String teacherId
    ) {
        return service.completeSessionManually(sessionId, teacherId);
    }

    // Cancel / Mark Session Not Conducted
    @PostMapping("/{sessionId}/cancel")
    public AttendanceSession cancelSession(
            @PathVariable String sessionId,
            @RequestHeader(value = "X-Teacher-Id", required = false) String teacherId
    ) {
        return service.cancelSession(sessionId, teacherId);
    }

    // Step 3: Change Room during active session
    @PutMapping("/{sessionId}/change-room")
    public AttendanceSession changeRoom(
            @PathVariable String sessionId,
            @RequestHeader(value = "X-Teacher-Id", required = false) String teacherId,
            @RequestBody StartSessionRequest request
    ) {
        String roomId = (request != null) ? request.getRoomId() : null;
        return service.changeRoom(sessionId, roomId, teacherId);
    }

    // Stop Attendance Session (releases room & stops camera)
    @PutMapping("/{id}/stop")
    public AttendanceSession stopSession(
            @PathVariable String id,
            @RequestHeader(value = "X-Teacher-Id", required = false) String teacherId
    ) {
        return service.stopSession(id, teacherId);
    }

    // Get Completed Timetable IDs for Teacher Today
    @GetMapping("/completed-timetables/teacher/{teacherId}")
    public Set<String> getCompletedTimetableIdsToday(
            @PathVariable String teacherId
    ) {
        return service.getCompletedTimetableIdsToday(teacherId);
    }

    // Get Pending / Uncompleted Sessions for a Teacher
    @GetMapping("/pending/teacher/{teacherId}")
    public List<AttendanceSession> getPendingSessions(
            @PathVariable String teacherId
    ) {
        return service.getPendingSessions(teacherId);
    }

    // Get Sessions for a Teacher on a specific Date
    @GetMapping("/teacher/{teacherId}/date/{date}")
    public List<AttendanceSession> getSessionsByDate(
            @PathVariable String teacherId,
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return service.getSessionsByDate(teacherId, date);
    }

    @GetMapping
    public List<AttendanceSession> getAllSessions() {
        return service.getAllSessions();
    }

    @GetMapping("/{id}")
    public AttendanceSession getSession(
            @PathVariable String id,
            @RequestHeader(value = "X-Teacher-Id", required = false) String teacherId
    ) {
        return service.getSession(id, teacherId);
    }

    @GetMapping("/active")
    public List<AttendanceSession> getActiveSessions() {
        return service.getActiveSessions();
    }

    @GetMapping("/active/teacher/{teacherId}")
    public AttendanceSession getActiveSessionByTeacher(
            @PathVariable String teacherId
    ) {
        return service.getActiveSessionByTeacher(teacherId);
    }

    @GetMapping("/occupied-rooms")
    public List<String> getOccupiedRooms() {
        return service.getOccupiedRooms();
    }
}