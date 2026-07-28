package com.smartattend.backend.controller;

import com.smartattend.backend.model.Attendance;
import com.smartattend.backend.service.AttendanceService;

import org.springframework.web.bind.annotation.*;
import com.smartattend.backend.dto.AttendanceReportDTO;

import java.util.List;

@RestController
@RequestMapping("/api/attendance")
@CrossOrigin(origins = "http://localhost:5173")
public class AttendanceController {

    private final AttendanceService attendanceService;

    public AttendanceController(
            AttendanceService attendanceService
    ) {
        this.attendanceService = attendanceService;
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