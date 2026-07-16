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

    public AttendanceSession startSession(
            AttendanceSession session
    ) {

        session.setDate(LocalDate.now());
        session.setStartTime(LocalDateTime.now());
        session.setEndTime(null);
        session.setActive(true);

        return repository.save(session);
    }

    public AttendanceSession stopSession(String id) {

        AttendanceSession session =
                repository.findById(id)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "Attendance session not found"
                                )
                        );

        session.setActive(false);
        session.setEndTime(LocalDateTime.now());

        return repository.save(session);
    }

    public List<AttendanceSession> getAllSessions() {
        return repository.findAll();
    }

    public AttendanceSession getSession(String id) {
        return repository.findById(id)
                .orElseThrow(
                        () -> new RuntimeException(
                                "Attendance session not found"
                        )
                );
                
    }
    public List<AttendanceSession> getActiveSessions() {

    return repository.findByActiveTrue();
}
}