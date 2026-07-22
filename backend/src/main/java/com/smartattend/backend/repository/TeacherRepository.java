package com.smartattend.backend.repository;

import com.smartattend.backend.model.Teacher;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface TeacherRepository extends MongoRepository<Teacher, String> {

    Optional<Teacher> findByEmail(String email);
    
    Optional<Teacher> findByTeacherId(String teacherId);
    boolean existsByEmail(String email);

}