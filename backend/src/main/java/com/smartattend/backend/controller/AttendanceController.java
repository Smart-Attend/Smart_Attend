package com.smartattend.backend.controller;

import com.smartattend.backend.model.Attendance;
import com.smartattend.backend.service.AttendanceService;

import org.springframework.web.bind.annotation.*;
import com.smartattend.backend.dto.AttendanceReportDTO;

import java.util.List;

import com.smartattend.backend.dto.RecognizeFrameRequest;
import com.smartattend.backend.service.PythonService;
import org.springframework.http.ResponseEntity;

@RestController
@RequestMapping("/api/attendance")
@CrossOrigin(origins = "http://localhost:5173")
public class AttendanceController {

    private final AttendanceService attendanceService;
    private final PythonService pythonService;

    public AttendanceController(
            AttendanceService attendanceService,
            PythonService pythonService
    ) {
        this.attendanceService = attendanceService;
        this.pythonService = pythonService;
    }

    // Real-time live frame recognition from browser camera
    @PostMapping("/recognize-frame")
    public ResponseEntity<String> recognizeFrame(@RequestBody RecognizeFrameRequest request) {
        if (request == null || request.getImage() == null) {
            return ResponseEntity.badRequest().body("{\"success\": false, \"error\": \"Missing image frame\"}");
        }
        String result = pythonService.recognizeFrame(request.getSessionId(), request.getImage());
        return ResponseEntity.ok(result);
    }


    // Mark attendance
    // Later Python AI model will call this API
    @PostMapping
    public Attendance markAttendance(
            @RequestBody Attendance attendance
    ) {

        return attendanceService.markAttendance(attendance);
    }


    // Get all attendance records
    @GetMapping
    public List<Attendance> getAllAttendance() {

        return attendanceService.getAllAttendance();
    }


    // Get attendance records for one particular session
    @GetMapping("/session/{sessionId}")
    public List<Attendance> getAttendanceBySession(
            @PathVariable String sessionId
    ) {

        return attendanceService
                .getAttendanceBySession(sessionId);
    }

    // Attendance report (Present + Absent)
    @GetMapping("/report/{sessionId}")
    public List<AttendanceReportDTO> getAttendanceReport(
            @PathVariable String sessionId
    ) {

        return attendanceService.getAttendanceReport(sessionId);
    }
    
}