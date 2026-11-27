package com.grainspoilage.dto;

import jakarta.validation.constraints.NotBlank;

public class GrainImageRequestDTO {

    private Long batchId;
    private String batchCode;

    @NotBlank(message = "Image path or URL is required")
    private String imagePath;

    private String originalFilename;
    private String contentType;
    private Long fileSizeBytes;

    public GrainImageRequestDTO() {
    }

    public GrainImageRequestDTO(Long batchId, String batchCode, String imagePath, String originalFilename, String contentType, Long fileSizeBytes) {
        this.batchId = batchId;
        this.batchCode = batchCode;
        this.imagePath = imagePath;
        this.originalFilename = originalFilename;
        this.contentType = contentType;
        this.fileSizeBytes = fileSizeBytes;
    }

    public Long getBatchId() {
        return batchId;
    }

    public void setBatchId(Long batchId) {
        this.batchId = batchId;
    }

    public String getBatchCode() {
        return batchCode;
    }

    public void setBatchCode(String batchCode) {
        this.batchCode = batchCode;
    }

    public String getImagePath() {
        return imagePath;
    }

    public void setImagePath(String imagePath) {
        this.imagePath = imagePath;
    }

    public String getOriginalFilename() {
        return originalFilename;
    }

    public void setOriginalFilename(String originalFilename) {
        this.originalFilename = originalFilename;
    }

    public String getContentType() {
        return contentType;
    }

    public void setContentType(String contentType) {
        this.contentType = contentType;
    }

    public Long getFileSizeBytes() {
        return fileSizeBytes;
    }

    public void setFileSizeBytes(Long fileSizeBytes) {
        this.fileSizeBytes = fileSizeBytes;
    }
}
