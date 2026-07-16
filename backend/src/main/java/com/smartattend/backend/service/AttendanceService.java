package com.smartattend.backend.service;

import com.smartattend.backend.model.Attendance;
import com.smartattend.backend.repository.AttendanceRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;

    public AttendanceService(
            AttendanceRepository attendanceRepository
    ) {
        this.attendanceRepository = attendanceRepository;
    }


    // Mark attendance
    public Attendance markAttendance(
            Attendance attendance
    ) {

        // Session ID must be provided
        if (attendance.getSessionId() == null) {
            throw new RuntimeException(
                    "Session ID is required"
            );
        }

        // USN must be provided
        if (attendance.getUsn() == null) {
            throw new RuntimeException(
                    "USN is required"
            );
        }


        // Check if this student is already marked
        // in this particular attendance session
        var existingAttendance =
                attendanceRepository
                        .findBySessionIdAndUsn(
                                attendance.getSessionId(),
                                attendance.getUsn()
                        );


        // Already marked in this session
        if (existingAttendance.isPresent()) {

            return existingAttendance.get();
        }


        // New attendance
        attendance.setDate(LocalDate.now());
        attendance.setTime(LocalTime.now());

        return attendanceRepository.save(attendance);
    }


    // Get all attendance records
    public List<Attendance> getAllAttendance() {

        return attendanceRepository.findAll();
    }


    // Get attendance for one particular session
    public List<Attendance> getAttendanceBySession(
            String sessionId
    ) {

        return attendanceRepository
                .findBySessionId(sessionId);
    }
}