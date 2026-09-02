
package com.smartattend.backend.repository;

import com.smartattend.backend.model.Classroom;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ClassroomRepository
        extends MongoRepository<Classroom, String> {

    Optional<Classroom> findByRoomNumberAndActiveTrue(String roomNumber);

    List<Classroom> findByActiveTrue();

    Optional<Classroom> findByIdAndActiveTrue(String id);
}

