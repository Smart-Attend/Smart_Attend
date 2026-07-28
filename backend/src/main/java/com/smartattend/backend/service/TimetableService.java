package com.smartattend.backend.service;

import com.smartattend.backend.model.Timetable;
import com.smartattend.backend.repository.TimetableRepository;

import org.springframework.stereotype.Service;
import java.time.DayOfWeek;
import java.time.LocalDate;

import java.util.List;

@Service
public class TimetableService {

    private final TimetableRepository repository;

    public TimetableService(TimetableRepository repository) {
        this.repository = repository;
    }

    // Create Timetable
    public Timetable addTimetable(Timetable timetable) {

        if (timetable.getTeacherId() == null ||
                timetable.getTeacherId().isBlank()) {
            throw new RuntimeException("Teacher is required.");
        }

        if (timetable.getSubjectCode() == null ||
                timetable.getSubjectCode().isBlank()) {
            throw new RuntimeException("Subject is required.");
        }

        if (timetable.getSectionId() == null ||
                timetable.getSectionId().isBlank()) {
            throw new RuntimeException("Section is required.");
        }

        if (timetable.getClassroomId() == null ||
                timetable.getClassroomId().isBlank()) {
            throw new RuntimeException("Classroom is required.");
        }

        if (timetable.getDayOfWeek() == null ||
                timetable.getDayOfWeek().isBlank()) {
            throw new RuntimeException("Day is required.");
        }

        if (timetable.getStartTime() == null ||
                timetable.getStartTime().isBlank()) {
            throw new RuntimeException("Start time is required.");
        }

        if (timetable.getEndTime() == null ||
                timetable.getEndTime().isBlank()) {
            throw new RuntimeException("End time is required.");
        }

        timetable.setActive(true);

        return repository.save(timetable);
    }

    // Get All Timetables
    public List<Timetable> getAllTimetables() {
        return repository.findByActiveTrue();
    }

    // Get Timetable of one Teacher
    public List<Timetable> getTeacherTimetable(String teacherId) {
        return repository.findByTeacherIdAndActiveTrue(teacherId);
    }

    // Update Timetable
    public Timetable updateTimetable(
            String id,
            Timetable timetable
    ) {

        Timetable existing = repository.findByIdAndActiveTrue(id)
                .orElseThrow(() ->
                        new RuntimeException("Timetable not found"));

        existing.setTeacherId(timetable.getTeacherId());
        existing.setSubjectCode(timetable.getSubjectCode());
        existing.setSectionId(timetable.getSectionId());
        existing.setClassroomId(timetable.getClassroomId());
        existing.setDayOfWeek(timetable.getDayOfWeek());
        existing.setStartTime(timetable.getStartTime());
        existing.setEndTime(timetable.getEndTime());

        return repository.save(existing);
    }

    // Soft Delete
    public void deleteTimetable(String id) {

        Timetable existing = repository.findByIdAndActiveTrue(id)
                .orElseThrow(() ->
                        new RuntimeException("Timetable not found"));

        existing.setActive(false);

        repository.save(existing);
    }

    // Get Today's Timetable
    public List<Timetable> getTodayTimetable(String teacherId) {

        DayOfWeek today = LocalDate.now().getDayOfWeek();

        return repository.findByTeacherIdAndDayOfWeekAndActiveTrue(
                teacherId,
                today.name()
        );
    }

}