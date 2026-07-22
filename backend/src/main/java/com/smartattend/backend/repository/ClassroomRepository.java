package com.smartattend.backend.repository;

import com.smartattend.backend.model.Classroom;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface ClassroomRepository
        extends MongoRepository<Classroom, String> {

    Optional<Classroom> findByRoomNumber(String roomNumber);
}