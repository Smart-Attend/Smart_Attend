package com.smartattend.backend.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "students")
public class Student {

    @Id
    private String id;

    private String usn;
    private String name;
    private String department;
    private int semester;
    private String section;
    private boolean registered;

    public Student() {
    }

    public Student(String usn,
               String name,
               String department,
               int semester,
               String section,
               boolean registered) {

    this.usn = usn;
    this.name = name;
    this.department = department;
    this.semester = semester;
    this.section = section;
    this.registered = registered;
}

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getUsn() {
        return usn;
    }

    public void setUsn(String usn) {
        this.usn = usn;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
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

    public boolean isRegistered() {
        return registered;
    }

    public void setRegistered(boolean registered) {
        this.registered = registered;
    }
    private boolean active;

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }
}