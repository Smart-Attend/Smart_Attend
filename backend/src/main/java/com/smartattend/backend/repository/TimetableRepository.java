package com.smartattend.backend.repository;

import com.smartattend.backend.model.Timetable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface TimetableRepository
        extends MongoRepository<Timetable, String> {

    // All active timetable entries
    List<Timetable> findByActiveTrue();

    // Timetable of one teacher
    List<Timetable> findByTeacherIdAndActiveTrue(
            String teacherId
    );

    // Timetable of one teacher for one day
    List<Timetable> findByTeacherIdAndDayOfWeekAndActiveTrue(
            String teacherId,
            String dayOfWeek
    );

    // Find active timetable by id
    Optional<Timetable> findByIdAndActiveTrue(
            String id
    );
}