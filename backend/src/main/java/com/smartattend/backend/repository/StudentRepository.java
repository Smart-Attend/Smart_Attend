package com.smartattend.backend.repository;

import com.smartattend.backend.model.Student;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface StudentRepository extends MongoRepository<Student, String> {

    Optional<Student> findByUsn(String usn);

    Optional<Student> findByUsnAndActiveTrue(String usn);

    List<Student> findByActiveTrue();

    Optional<Student> findByIdAndActiveTrue(String id);

    boolean existsByUsn(String usn);

    List<Student> findByActiveFalse();

    List<Student> findBySectionAndActiveTrue(String section);
}