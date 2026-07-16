package com.smartattend.backend.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;
import java.time.LocalTime;

@Document(collection = "attendance")
public class Attendance {

    @Id
    private String id;

    // Unique attendance session
    private String sessionId;

    private String studentName;

    private String usn;

    private double confidence;

    private boolean livenessVerified;

    private String status;

    private LocalDate date;

    private LocalTime time;


    // Empty constructor required by Spring/MongoDB
    public Attendance() {
    }


    public Attendance(
            String sessionId,
            String studentName,
            String usn,
            double confidence,
            boolean livenessVerified,
            String status
    ) {

        this.sessionId = sessionId;
        this.studentName = studentName;
        this.usn = usn;
        this.confidence = confidence;
        this.livenessVerified = livenessVerified;
        this.status = status;
    }


    // ID
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }


    // Session ID
    public String getSessionId() {
        return sessionId;
    }

    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }


    // Student Name
    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }


    // USN
    public String getUsn() {
        return usn;
    }

    public void setUsn(String usn) {
        this.usn = usn;
    }


    // Confidence
    public double getConfidence() {
        return confidence;
    }

    public void setConfidence(double confidence) {
        this.confidence = confidence;
    }


    // Liveness
    public boolean isLivenessVerified() {
        return livenessVerified;
    }

    public void setLivenessVerified(boolean livenessVerified) {
        this.livenessVerified = livenessVerified;
    }


    // Status
    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }


    // Date
    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }


    // Time
    public LocalTime getTime() {
        return time;
    }

    public void setTime(LocalTime time) {
        this.time = time;
    }
}