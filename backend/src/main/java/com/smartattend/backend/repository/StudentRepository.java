package com.smartattend.backend.repository;

import com.smartattend.backend.model.Student;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface StudentRepository extends MongoRepository<Student, String> {

    Optional<Student> findByUsn(String usn);

    void deleteByUsn(String usn);

    boolean existsByUsn(String usn);
}