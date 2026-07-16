package com.smartattend.backend.repository;

import com.smartattend.backend.model.Student;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface StudentRepository
        extends MongoRepository<Student, String> {
}