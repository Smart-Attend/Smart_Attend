package com.smartattend.backend.dto;

import java.util.List;

public class RegisterFaceImagesRequest {
    private List<String> images;

    public RegisterFaceImagesRequest() {}

    public RegisterFaceImagesRequest(List<String> images) {
        this.images = images;
    }

    public List<String> getImages() {
        return images;
    }

    public void setImages(List<String> images) {
        this.images = images;
    }
}
