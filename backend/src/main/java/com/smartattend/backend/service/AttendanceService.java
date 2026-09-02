package com.smartattend.backend.service;

import com.smartattend.backend.dto.AttendanceReportDTO;
import com.smartattend.backend.model.Attendance;
import com.smartattend.backend.model.AttendanceSession;
import com.smartattend.backend.model.Student;
import com.smartattend.backend.repository.AttendanceRepository;
import com.smartattend.backend.repository.AttendanceSessionRepository;
import com.smartattend.backend.repository.StudentRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.*;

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

    // Mark single attendance (e.g. from Python AI recognize.py)
    public Attendance markAttendance(Attendance attendance) {
        if (attendance.getSessionId() == null) {
            throw new RuntimeException("Session ID is required");
        }
        if (attendance.getUsn() == null) {
            throw new RuntimeException("USN is required");
        }

        // Check if this student is already marked in this session
        var existingAttendance =
                attendanceRepository.findBySessionIdAndUsn(
                        attendance.getSessionId(),
                        attendance.getUsn()
                );

        if (existingAttendance.isPresent()) {
            return existingAttendance.get();
        }

        AttendanceSession session = attendanceSessionRepository
                .findById(attendance.getSessionId())
                .orElse(null);

        LocalDate sessionDate = (session != null && session.getDate() != null)
                ? session.getDate()
                : LocalDate.now();

        attendance.setDate(sessionDate);
        attendance.setTime(LocalTime.now());

        return attendanceRepository.save(attendance);
    }

    // Mark ALL students in the session's section(s) as Present (Manual Complete)
    public int markAllStudentsPresent(AttendanceSession session) {
        if (session == null || session.getSectionIds() == null || session.getSectionIds().isEmpty()) {
            return 0;
        }

        List<Student> allStudents = getStudentsForSession(session);
        LocalDate sessionDate = session.getDate() != null ? session.getDate() : LocalDate.now();
        LocalTime now = LocalTime.now();

        int markedCount = 0;
        for (Student student : allStudents) {
            Optional<Attendance> existing =
                    attendanceRepository.findBySessionIdAndUsn(session.getId(), student.getUsn());

            if (existing.isEmpty()) {
                Attendance att = new Attendance();
                att.setSessionId(session.getId());
                att.setUsn(student.getUsn());
                att.setStudentName(student.getName());
                att.setConfidence(1.0);
                att.setLivenessVerified(true);
                att.setStatus("Present");
                att.setDate(sessionDate);
                att.setTime(now);

                attendanceRepository.save(att);
                markedCount++;
            }
        }

        return markedCount;
    }

    // Helper: Collect unique students across all sectionIds in the session
    public List<Student> getStudentsForSession(AttendanceSession session) {
        if (session == null || session.getSectionIds() == null) {
            return Collections.emptyList();
        }

        Map<String, Student> uniqueStudents = new LinkedHashMap<>();
        for (String sectionId : session.getSectionIds()) {
            if (sectionId == null || sectionId.isBlank()) continue;

            // Find by section name or id
            List<Student> students = studentRepository.findBySectionAndActiveTrue(sectionId.trim());
            for (Student s : students) {
                if (s.getUsn() != null && !uniqueStudents.containsKey(s.getUsn())) {
                    uniqueStudents.put(s.getUsn(), s);
                }
            }
        }

        return new ArrayList<>(uniqueStudents.values());
    }

    // Get all attendance records
    public List<Attendance> getAllAttendance() {
        return attendanceRepository.findAll();
    }

    // Get attendance for one particular session
    public List<Attendance> getAttendanceBySession(String sessionId) {
        return attendanceRepository.findBySessionId(sessionId);
    }

    // Generate Attendance Report for a Session
    public List<AttendanceReportDTO> getAttendanceReport(String sessionId) {
        AttendanceSession session = attendanceSessionRepository
                .findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found"));

        List<Student> students = getStudentsForSession(session);
        List<Attendance> attendanceList = attendanceRepository.findBySessionId(sessionId);

        Set<String> presentUsns = new HashSet<>();
        for (Attendance attendance : attendanceList) {
            presentUsns.add(attendance.getUsn());
        }

        List<AttendanceReportDTO> report = new ArrayList<>();
        for (Student student : students) {
            String status = presentUsns.contains(student.getUsn()) ? "Present" : "Absent";
            report.add(new AttendanceReportDTO(
                    student.getUsn(),
                    student.getName(),
                    status
            ));
        }

        return report;
    }
}