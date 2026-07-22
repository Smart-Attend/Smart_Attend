package com.smartattend.backend.repository;

import com.smartattend.backend.model.AttendanceSession;
import org.springframework.data.mongodb.repository.MongoRepository;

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
}