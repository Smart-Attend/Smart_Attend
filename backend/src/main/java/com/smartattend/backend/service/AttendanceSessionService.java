package com.smartattend.backend.service;

import com.smartattend.backend.model.AttendanceSession;
import com.smartattend.backend.repository.AttendanceSessionRepository;
import com.smartattend.backend.model.Timetable;
import com.smartattend.backend.repository.TimetableRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class AttendanceSessionService {

    private final AttendanceSessionRepository repository;

    private final TimetableRepository timetableRepository;

    private final PythonService pythonService;

    public AttendanceSessionService(
        AttendanceSessionRepository repository,
        TimetableRepository timetableRepository,
        PythonService pythonService
) {
    this.repository = repository;
    this.timetableRepository = timetableRepository;
    this.pythonService = pythonService;
}

    // Start Attendance Session
    public AttendanceSession startSession(String timetableId) {

    Timetable timetable = timetableRepository
            .findByIdAndActiveTrue(timetableId)
            .orElseThrow(() ->
                    new RuntimeException("Timetable not found."));

        // Teacher validation
        AttendanceSession session = new AttendanceSession();

        session.setTeacherId(timetable.getTeacherId());
        session.setSubjectCode(timetable.getSubjectCode());
        session.setSectionIds(
                List.of(timetable.getSectionId())
        );
        session.setClassroomId(
                timetable.getClassroomId()
        );
        
        // Check teacher already has an active session
        var activeSession =
                repository.findByTeacherIdAndActiveTrue(
                        session.getTeacherId()
                );

        System.out.println("Teacher: " + session.getTeacherId());

        if (activeSession.isPresent()) {

        AttendanceSession s = activeSession.get();

        System.out.println("===== ACTIVE SESSION =====");
        System.out.println("ID        : " + s.getId());
        System.out.println("Teacher   : " + s.getTeacherId());
        System.out.println("Classroom : " + s.getClassroomId());
        System.out.println("Subject   : " + s.getSubjectCode());
        System.out.println("Active    : " + s.isActive());
        System.out.println("StartTime : " + s.getStartTime());
        System.out.println("==========================");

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

        AttendanceSession savedSession = repository.save(session);

        pythonService.startRecognition();

        return savedSession;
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

        AttendanceSession saved = repository.save(session);

        pythonService.stopRecognition();

        return saved;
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