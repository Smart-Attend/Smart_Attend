package com.smartattend.backend.dto;

import java.util.List;

public class CombineSectionsRequest {

    private List<String> timetableIds;
    private String roomId;
    private String teacherId;

    public CombineSectionsRequest() {
    }

    public CombineSectionsRequest(List<String> timetableIds, String roomId, String teacherId) {
        this.timetableIds = timetableIds;
        this.roomId = roomId;
        this.teacherId = teacherId;
    }

    public List<String> getTimetableIds() {
        return timetableIds;
    }

    public void setTimetableIds(List<String> timetableIds) {
        this.timetableIds = timetableIds;
    }

    public String getRoomId() {
        return roomId;
    }

    public void setRoomId(String roomId) {
        this.roomId = roomId;
    }

    public String getTeacherId() {
        return teacherId;
    }

    public void setTeacherId(String teacherId) {
        this.teacherId = teacherId;
    }
}
