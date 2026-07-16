package com.smartattend.backend.repository;

import com.smartattend.backend.model.Attendance;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface AttendanceRepository
        extends MongoRepository<Attendance, String> {

    Optional<Attendance>
    findBySessionIdAndUsn(
            String sessionId,
            String usn
    );

    List<Attendance>
    findBySessionId(
            String sessionId
    );
}