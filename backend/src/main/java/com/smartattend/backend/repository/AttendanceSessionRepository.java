package com.smartattend.backend.repository;

import com.smartattend.backend.model.AttendanceSession;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AttendanceSessionRepository
        extends MongoRepository<AttendanceSession, String> {

    // Get all active sessions
    List<AttendanceSession> findByActiveTrue();

    // Check whether a classroom already has an active session
    Optional<AttendanceSession> findByClassroomIdAndActiveTrue(
            String classroomId
    );

    // Check whether a teacher already has an active session
    Optional<AttendanceSession> findByTeacherIdAndActiveTrue(
            String teacherId
    );

    // Find all sessions by teacher
    List<AttendanceSession> findByTeacherId(String teacherId);

    // Find all sessions by teacher and date
    List<AttendanceSession> findByTeacherIdAndDate(String teacherId, LocalDate date);

    // Find all sessions by date
    List<AttendanceSession> findByDate(LocalDate date);

    // Find sessions for a teacher where date is before a given date and active is true
    List<AttendanceSession> findByTeacherIdAndDateLessThanAndActiveTrue(String teacherId, LocalDate date);
}