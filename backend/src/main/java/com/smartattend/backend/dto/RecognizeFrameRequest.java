package com.smartattend.backend.dto;

public class RecognizeFrameRequest {
    private String sessionId;
    private String image;

    public RecognizeFrameRequest() {}

    public RecognizeFrameRequest(String sessionId, String image) {
        this.sessionId = sessionId;
        this.image = image;
    }

    public String getSessionId() {
        return sessionId;
    }

    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }

    public String getImage() {
        return image;
    }

    public void setImage(String image) {
        this.image = image;
    }
}
