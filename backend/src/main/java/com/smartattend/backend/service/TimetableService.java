package com.smartattend.backend.service;

import com.smartattend.backend.model.Timetable;
import com.smartattend.backend.repository.TimetableRepository;

import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeParseException;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

@Service
public class TimetableService {

    private static final List<String> VALID_DAYS = Arrays.asList(
            "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"
    );

    private final TimetableRepository repository;

    public TimetableService(TimetableRepository repository) {
        this.repository = repository;
    }

    // Add Timetable Entry with full validation and conflict checks
    public Timetable addTimetable(Timetable timetable) {
        validateTimetableFields(timetable);
        normalizeTimetable(timetable);
        validateTimeAndConflicts(null, timetable);

        timetable.setActive(true);
        return repository.save(timetable);
    }

    // Update Timetable Entry
    public Timetable updateTimetable(String id, Timetable timetable) {
        Timetable existing = repository.findByIdAndActiveTrue(id)
                .orElseThrow(() -> new RuntimeException("Timetable entry not found with ID: " + id));

        validateTimetableFields(timetable);
        normalizeTimetable(timetable);
        validateTimeAndConflicts(id, timetable);

        existing.setTeacherId(timetable.getTeacherId());
        existing.setSubjectCode(timetable.getSubjectCode());
        existing.setSectionId(timetable.getSectionId());
        existing.setClassroomId(timetable.getClassroomId());
        existing.setDayOfWeek(timetable.getDayOfWeek());
        existing.setStartTime(timetable.getStartTime());
        existing.setEndTime(timetable.getEndTime());

        return repository.save(existing);
    }

    // Get All Timetables (sorted by Day of Week and Start Time)
    public List<Timetable> getAllTimetables() {
        List<Timetable> timetables = repository.findByActiveTrue();
        timetables.sort(getTimetableComparator());
        return timetables;
    }

    // Get Timetable of one Teacher
    public List<Timetable> getTeacherTimetable(String teacherId) {
        List<Timetable> timetables = repository.findByTeacherIdAndActiveTrue(teacherId);
        timetables.sort(getTimetableComparator());
        return timetables;
    }

    // Get Today's Timetable for a specific Teacher
    public List<Timetable> getTodayTimetable(String teacherId) {
        DayOfWeek today = LocalDate.now().getDayOfWeek();
        List<Timetable> timetables = repository.findByTeacherIdAndDayOfWeekAndActiveTrue(
                teacherId,
                today.name()
        );
        timetables.sort(Comparator.comparing(t -> parseTime(t.getStartTime())));
        return timetables;
    }

    // Get Timetables for a specific Day of Week
    public List<Timetable> getTimetablesByDay(String dayOfWeek) {
        String normalizedDay = dayOfWeek != null ? dayOfWeek.trim().toUpperCase(Locale.ROOT) : "";
        List<Timetable> timetables = repository.findByDayOfWeekAndActiveTrue(normalizedDay);
        timetables.sort(Comparator.comparing(t -> parseTime(t.getStartTime())));
        return timetables;
    }

    // Soft Delete Timetable
    public void deleteTimetable(String id) {
        Timetable existing = repository.findByIdAndActiveTrue(id)
                .orElseThrow(() -> new RuntimeException("Timetable entry not found with ID: " + id));

        existing.setActive(false);
        repository.save(existing);
    }

    // -------------------------------------------------------------
    // Helper Validations & Conflict Prevention Logic
    // -------------------------------------------------------------

    private void validateTimetableFields(Timetable timetable) {
        if (timetable == null) {
            throw new IllegalArgumentException("Timetable data is required.");
        }
        if (timetable.getTeacherId() == null || timetable.getTeacherId().isBlank()) {
            throw new IllegalArgumentException("Teacher is required.");
        }
        if (timetable.getSubjectCode() == null || timetable.getSubjectCode().isBlank()) {
            throw new IllegalArgumentException("Subject is required.");
        }
        if (timetable.getSectionId() == null || timetable.getSectionId().isBlank()) {
            throw new IllegalArgumentException("Section is required.");
        }
        if (timetable.getClassroomId() == null || timetable.getClassroomId().isBlank()) {
            throw new IllegalArgumentException("Classroom / Room Number is required.");
        }
        if (timetable.getDayOfWeek() == null || timetable.getDayOfWeek().isBlank()) {
            throw new IllegalArgumentException("Day of the week is required.");
        }
        if (timetable.getStartTime() == null || timetable.getStartTime().isBlank()) {
            throw new IllegalArgumentException("Start time is required.");
        }
        if (timetable.getEndTime() == null || timetable.getEndTime().isBlank()) {
            throw new IllegalArgumentException("End time is required.");
        }
    }

    private void normalizeTimetable(Timetable timetable) {
        timetable.setTeacherId(timetable.getTeacherId().trim());
        timetable.setSubjectCode(timetable.getSubjectCode().trim().toUpperCase(Locale.ROOT));
        timetable.setSectionId(timetable.getSectionId().trim().toUpperCase(Locale.ROOT));
        timetable.setClassroomId(timetable.getClassroomId().trim());

        String normalizedDay = timetable.getDayOfWeek().trim().toUpperCase(Locale.ROOT);
        if (!VALID_DAYS.contains(normalizedDay)) {
            throw new IllegalArgumentException("Invalid day of week: " + timetable.getDayOfWeek()
                    + ". Must be one of: " + String.join(", ", VALID_DAYS));
        }
        timetable.setDayOfWeek(normalizedDay);

        LocalTime start = parseTime(timetable.getStartTime());
        LocalTime end = parseTime(timetable.getEndTime());
        timetable.setStartTime(formatTime(start));
        timetable.setEndTime(formatTime(end));
    }

    private void validateTimeAndConflicts(String excludeId, Timetable timetable) {
        LocalTime start = parseTime(timetable.getStartTime());
        LocalTime end = parseTime(timetable.getEndTime());

        if (!start.isBefore(end)) {
            throw new IllegalArgumentException("Start time (" + timetable.getStartTime()
                    + ") must be strictly before end time (" + timetable.getEndTime() + ").");
        }

        // Fetch all active timetable entries for the same day
        List<Timetable> dayEntries = repository.findByDayOfWeekAndActiveTrue(timetable.getDayOfWeek());

        for (Timetable existing : dayEntries) {
            // If editing, skip comparing with itself
            if (excludeId != null && existing.getId().equals(excludeId)) {
                continue;
            }

            LocalTime eStart = parseTime(existing.getStartTime());
            LocalTime eEnd = parseTime(existing.getEndTime());

            // Check if time slots overlap: (StartA < EndB) and (EndA > StartB)
            boolean isOverlapping = start.isBefore(eEnd) && end.isAfter(eStart);

            if (isOverlapping) {
                // 1. Teacher Conflict
                if (existing.getTeacherId().equalsIgnoreCase(timetable.getTeacherId())) {
                    throw new RuntimeException("Teacher Conflict: Teacher " + timetable.getTeacherId()
                            + " already has a class scheduled (" + existing.getSubjectCode()
                            + ", Section " + existing.getSectionId()
                            + ", Room " + existing.getClassroomId() + ") from "
                            + existing.getStartTime() + " to " + existing.getEndTime()
                            + " on " + timetable.getDayOfWeek() + ".");
                }

                // 2. Section Conflict
                if (existing.getSectionId().equalsIgnoreCase(timetable.getSectionId())) {
                    throw new RuntimeException("Section Conflict: Section " + timetable.getSectionId()
                            + " already has a class scheduled (" + existing.getSubjectCode()
                            + " with Teacher " + existing.getTeacherId()
                            + ", Room " + existing.getClassroomId() + ") from "
                            + existing.getStartTime() + " to " + existing.getEndTime()
                            + " on " + timetable.getDayOfWeek() + ".");
                }

                // 3. Room Conflict
                if (existing.getClassroomId().equalsIgnoreCase(timetable.getClassroomId())) {
                    throw new RuntimeException("Room Conflict: Room " + timetable.getClassroomId()
                            + " is already booked for " + existing.getSubjectCode()
                            + " (Teacher " + existing.getTeacherId()
                            + ", Section " + existing.getSectionId() + ") from "
                            + existing.getStartTime() + " to " + existing.getEndTime()
                            + " on " + timetable.getDayOfWeek() + ".");
                }
            }
        }
    }

    private LocalTime parseTime(String timeStr) {
        try {
            if (timeStr == null || timeStr.isBlank()) {
                throw new IllegalArgumentException("Time string cannot be empty.");
            }
            timeStr = timeStr.trim();
            if (timeStr.length() == 4 && timeStr.charAt(1) == ':') {
                timeStr = "0" + timeStr;
            }
            return LocalTime.parse(timeStr);
        } catch (DateTimeParseException e) {
            throw new IllegalArgumentException("Invalid time format: '" + timeStr + "'. Expected format HH:mm (e.g., 09:00).");
        }
    }

    private String formatTime(LocalTime time) {
        return String.format("%02d:%02d", time.getHour(), time.getMinute());
    }

    private Comparator<Timetable> getTimetableComparator() {
        return (t1, t2) -> {
            int day1 = VALID_DAYS.indexOf(t1.getDayOfWeek() != null ? t1.getDayOfWeek().toUpperCase(Locale.ROOT) : "");
            int day2 = VALID_DAYS.indexOf(t2.getDayOfWeek() != null ? t2.getDayOfWeek().toUpperCase(Locale.ROOT) : "");
            if (day1 != day2) {
                return Integer.compare(day1, day2);
            }
            return parseTime(t1.getStartTime()).compareTo(parseTime(t2.getStartTime()));
        };
    }
}