package com.smartattend.backend.service;

import com.smartattend.backend.model.Attendance;
import com.smartattend.backend.repository.AttendanceRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import com.smartattend.backend.dto.AttendanceReportDTO;
import com.smartattend.backend.model.AttendanceSession;
import com.smartattend.backend.model.Student;
import com.smartattend.backend.repository.AttendanceSessionRepository;
import com.smartattend.backend.repository.StudentRepository;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.Set;

@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final StudentRepository studentRepository;
    private final AttendanceSessionRepository attendanceSessionRepository;

    public AttendanceService(
            AttendanceRepository attendanceRepository,
            StudentRepository studentRepository,
            AttendanceSessionRepository attendanceSessionRepository
    ) {
        this.attendanceRepository = attendanceRepository;
        this.studentRepository = studentRepository;
        this.attendanceSessionRepository = attendanceSessionRepository;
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
    public List<AttendanceReportDTO> getAttendanceReport(
        String sessionId
) {

    AttendanceSession session =
            attendanceSessionRepository
                    .findById(sessionId)
                    .orElseThrow(() ->
                            new RuntimeException("Session not found"));

    String section =
            session.getSectionIds().get(0);

    List<Student> students =
            studentRepository
                    .findBySectionAndActiveTrue(section);

    List<Attendance> attendanceList =
            attendanceRepository
                    .findBySessionId(sessionId);

    Set<String> presentUsns =
            new HashSet<>();

    for (Attendance attendance : attendanceList) {
        presentUsns.add(attendance.getUsn());
    }

    List<AttendanceReportDTO> report =
            new ArrayList<>();

    for (Student student : students) {

        String status =
                presentUsns.contains(student.getUsn())
                        ? "Present"
                        : "Absent";

        report.add(
                new AttendanceReportDTO(
                        student.getUsn(),
                        student.getName(),
                        status
                )
        );
    }

    return report;
}

}