package com.smartattend.backend.dto;

public class LoginResponse {

    private boolean success;
    private String message;
    private String role;
    private String teacherId;
    private String name;

    public LoginResponse() {
    }

    public LoginResponse(
            boolean success,
            String message,
            String role,
            String teacherId,
            String name) {

        this.success = success;
        this.message = message;
        this.role = role;
        this.teacherId = teacherId;
        this.name = name;
    }

    public boolean isSuccess() {
        return success;
    }

    public void setSuccess(boolean success) {
        this.success = success;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getTeacherId() {
        return teacherId;
    }

    public void setTeacherId(String teacherId) {
        this.teacherId = teacherId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }
}