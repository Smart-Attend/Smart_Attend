package com.smartattend.backend.service;

import com.smartattend.backend.model.AttendanceSession;
import com.smartattend.backend.repository.AttendanceSessionRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class AttendanceSessionService {

    private final AttendanceSessionRepository repository;

    public AttendanceSessionService(
            AttendanceSessionRepository repository
    ) {
        this.repository = repository;
    }

    // Start Attendance Session
    public AttendanceSession startSession(
            AttendanceSession session
    ) {

        // Teacher validation
        if (session.getTeacherId() == null ||
                session.getTeacherId().isBlank()) {

            throw new RuntimeException(
                    "Teacher is required."
            );
        }

        // Subject validation
        if (session.getSubjectCode() == null ||
                session.getSubjectCode().isBlank()) {

            throw new RuntimeException(
                    "Subject is required."
            );
        }

        // Section validation
        if (session.getSectionIds() == null ||
                session.getSectionIds().isEmpty()) {

            throw new RuntimeException(
                    "At least one section must be selected."
            );
        }

        // Classroom validation
        if (session.getClassroomId() == null ||
                session.getClassroomId().isBlank()) {

            throw new RuntimeException(
                    "Classroom is required."
            );
        }

        // Check teacher already has an active session
        if (repository.findByTeacherIdAndActiveTrue(
                session.getTeacherId()
        ).isPresent()) {

            throw new RuntimeException(
                    "Teacher already has an active attendance session."
            );
        }

        // Check classroom already has an active session
        if (repository.findByClassroomIdAndActiveTrue(
                session.getClassroomId()
        ).isPresent()) {

            throw new RuntimeException(
                    "Attendance is already running in this classroom."
            );
        }

        session.setDate(LocalDate.now());
        session.setStartTime(LocalDateTime.now());
        session.setEndTime(null);
        session.setActive(true);

        return repository.save(session);
    }

    // Stop Attendance Session
    public AttendanceSession stopSession(
            String id
    ) {

        AttendanceSession session =
                repository.findById(id)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "Attendance session not found."
                                )
                        );

        session.setActive(false);
        session.setEndTime(LocalDateTime.now());

        return repository.save(session);
    }

    // Get All Sessions
    public List<AttendanceSession> getAllSessions() {

        return repository.findAll();
    }

    // Get One Session
    public AttendanceSession getSession(
            String id
    ) {

        return repository.findById(id)
                .orElseThrow(
                        () -> new RuntimeException(
                                "Attendance session not found."
                        )
                );
    }

    // Get Active Sessions
    public List<AttendanceSession> getActiveSessions() {

        return repository.findByActiveTrue();
    }
}