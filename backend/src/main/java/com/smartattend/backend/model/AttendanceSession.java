package com.smartattend.backend.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "attendance_sessions")
public class AttendanceSession {

    @Id
    private String id;

    // Single Timetable entry ID (or primary ID)
    private String timetableId;

    // Multiple timetable IDs if sections were combined
    private List<String> timetableIds = new ArrayList<>();

    // Teacher who owns the session
    private String teacherId;

    // Subject
    private String subjectCode;

    // Sections (single or combined)
    private List<String> sectionIds = new ArrayList<>();

    // Classroom selected
    private String classroomId;

    // Scheduled times from timetable
    private String scheduledStartTime;
    private String scheduledEndTime;

    // Original Attendance date
    private LocalDate date;

    // Actual session start time
    private LocalDateTime startTime;

    // Actual session completion time
    private LocalDateTime endTime;

    // Whether attendance session is currently active (occupies room)
    private boolean active = true;

    // Whether AI face recognition / camera is actively running
    private boolean recognitionActive = false;

    // Status: INITIALIZED, IN_PROGRESS, COMPLETED, CANCELLED
    private String status = "INITIALIZED";

    // Whether this session was created by combining multiple sections
    private boolean isCombined = false;

    public AttendanceSession() {
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getTimetableId() {
        return timetableId;
    }

    public void setTimetableId(String timetableId) {
        this.timetableId = timetableId;
    }

    public List<String> getTimetableIds() {
        return timetableIds;
    }

    public void setTimetableIds(List<String> timetableIds) {
        this.timetableIds = timetableIds != null ? timetableIds : new ArrayList<>();
    }

    public String getTeacherId() {
        return teacherId;
    }

    public void setTeacherId(String teacherId) {
        this.teacherId = teacherId;
    }

    public String getSubjectCode() {
        return subjectCode;
    }

    public void setSubjectCode(String subjectCode) {
        this.subjectCode = subjectCode;
    }

    public List<String> getSectionIds() {
        return sectionIds;
    }

    public void setSectionIds(List<String> sectionIds) {
        this.sectionIds = sectionIds != null ? sectionIds : new ArrayList<>();
    }

    public String getClassroomId() {
        return classroomId;
    }

    public void setClassroomId(String classroomId) {
        this.classroomId = classroomId;
    }

    public String getScheduledStartTime() {
        return scheduledStartTime;
    }

    public void setScheduledStartTime(String scheduledStartTime) {
        this.scheduledStartTime = scheduledStartTime;
    }

    public String getScheduledEndTime() {
        return scheduledEndTime;
    }

    public void setScheduledEndTime(String scheduledEndTime) {
        this.scheduledEndTime = scheduledEndTime;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public LocalDateTime getStartTime() {
        return startTime;
    }

    public void setStartTime(LocalDateTime startTime) {
        this.startTime = startTime;
    }

    public LocalDateTime getEndTime() {
        return endTime;
    }

    public void setEndTime(LocalDateTime endTime) {
        this.endTime = endTime;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public boolean isRecognitionActive() {
        return recognitionActive;
    }

    public void setRecognitionActive(boolean recognitionActive) {
        this.recognitionActive = recognitionActive;
    }

    public String getStatus() {
        return status != null ? status : (active ? "IN_PROGRESS" : "COMPLETED");
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public boolean isCombined() {
        return isCombined;
    }

    public void setCombined(boolean combined) {
        isCombined = combined;
    }
}