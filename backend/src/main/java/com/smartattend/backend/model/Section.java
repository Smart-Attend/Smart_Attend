package com.smartattend.backend.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.List;
@Document(collection = "sections")
public class Section {

    @Id
    private String id;

    private String department;

    private int semester;

    private String section;

    private boolean active;
    private List<String> subjectCodes;

    public Section() {
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public int getSemester() {
        return semester;
    }

    public void setSemester(int semester) {
        this.semester = semester;
    }

    public String getSection() {
        return section;
    }

    public void setSection(String section) {
        this.section = section;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }
    public List<String> getSubjectCodes() {
    return subjectCodes;
}

public void setSubjectCodes(List<String> subjectCodes) {
    this.subjectCodes = subjectCodes;
}
}