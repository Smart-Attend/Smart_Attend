package com.smartattend.backend.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.ArrayList;
import java.util.List;

@Document(collection = "subjects")
public class Subject {

    @Id
    private String id;

    @Indexed(unique = true)
    private String subjectCode;

    private String subjectName;

    private String department;

    private List<String> departments = new ArrayList<>();

    private int semester;

    private boolean active = true;

    public Subject() {
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getSubjectCode() {
        return subjectCode;
    }

    public void setSubjectCode(String subjectCode) {
        this.subjectCode = subjectCode;
    }

    public String getSubjectName() {
        return subjectName;
    }

    public void setSubjectName(String subjectName) {
        this.subjectName = subjectName;
    }

    public String getDepartment() {
        if (department != null && !department.isBlank()) {
            return department;
        }
        if (departments != null && !departments.isEmpty()) {
            return String.join(", ", departments);
        }
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
        if (department != null && !department.isBlank() && (departments == null || departments.isEmpty())) {
            this.departments = new ArrayList<>();
            for (String d : department.split(",")) {
                if (!d.trim().isEmpty()) {
                    this.departments.add(d.trim());
                }
            }
        }
    }

    public List<String> getDepartments() {
        if ((departments == null || departments.isEmpty()) && department != null && !department.isBlank()) {
            List<String> list = new ArrayList<>();
            for (String d : department.split(",")) {
                if (!d.trim().isEmpty()) {
                    list.add(d.trim());
                }
            }
            return list;
        }
        return departments != null ? departments : new ArrayList<>();
    }

    public void setDepartments(List<String> departments) {
        this.departments = departments != null ? departments : new ArrayList<>();
        if (!this.departments.isEmpty()) {
            this.department = String.join(", ", this.departments);
        }
    }

    public int getSemester() {
        return semester;
    }

    public void setSemester(int semester) {
        this.semester = semester;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }
}