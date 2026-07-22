package com.smartattend.backend.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;

@Document(collection = "teacher_assignments")
public class TeacherAssignment {

    @Id
    private String id;

    // Teacher assigned to this subject
    private String teacherId;

    // Subject assigned
    private String subjectCode;

    // Sections handled by the teacher
    private List<String> sectionIds;

    // Classrooms allowed for this subject
    private List<String> classroomIds;

    // Whether this assignment is currently active
    private boolean active = true;

    public TeacherAssignment() {
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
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
        this.sectionIds = sectionIds;
    }

    public List<String> getClassroomIds() {
        return classroomIds;
    }

    public void setClassroomIds(List<String> classroomIds) {
        this.classroomIds = classroomIds;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }
}