package com.smartattend.backend.dto;

public class AttendanceReportDTO {

    private String usn;
    private String name;
    private String status;

    public AttendanceReportDTO() {
    }

    public AttendanceReportDTO(String usn,
                               String name,
                               String status) {
        this.usn = usn;
        this.name = name;
        this.status = status;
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

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}