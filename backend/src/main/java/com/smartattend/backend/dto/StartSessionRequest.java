package com.smartattend.backend.dto;

public class StartSessionRequest {

    private String roomId;

    public StartSessionRequest() {
    }

    public StartSessionRequest(String roomId) {
        this.roomId = roomId;
    }

    public String getRoomId() {
        return roomId;
    }

    public void setRoomId(String roomId) {
        this.roomId = roomId;
    }
}
