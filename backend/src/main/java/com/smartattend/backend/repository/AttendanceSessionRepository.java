package com.smartattend.backend.repository;

import com.smartattend.backend.model.AttendanceSession;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface AttendanceSessionRepository
        extends MongoRepository<AttendanceSession, String> {

    List<AttendanceSession> findByActiveTrue();
}