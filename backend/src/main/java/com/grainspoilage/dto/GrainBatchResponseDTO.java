package com.grainspoilage.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class GrainBatchResponseDTO {

    private Long id;
    private String batchId;
    private String grainType;
    private String storageLocation;
    private LocalDate storageDate;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private int sensorReadingCount;
    private int imageCount;
    private int predictionCount;
    private String latestRiskLevel;

    public GrainBatchResponseDTO() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getBatchId() {
        return batchId;
    }

    public void setBatchId(String batchId) {
        this.batchId = batchId;
    }

    public String getGrainType() {
        return grainType;
    }

    public void setGrainType(String grainType) {
        this.grainType = grainType;
    }

    public String getStorageLocation() {
        return storageLocation;
    }

    public void setStorageLocation(String storageLocation) {
        this.storageLocation = storageLocation;
    }

    public LocalDate getStorageDate() {
        return storageDate;
    }

    public void setStorageDate(LocalDate storageDate) {
        this.storageDate = storageDate;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public int getSensorReadingCount() {
        return sensorReadingCount;
    }

    public void setSensorReadingCount(int sensorReadingCount) {
        this.sensorReadingCount = sensorReadingCount;
    }

    public int getImageCount() {
        return imageCount;
    }

    public void setImageCount(int imageCount) {
        this.imageCount = imageCount;
    }

    public int getPredictionCount() {
        return predictionCount;
    }

    public void setPredictionCount(int predictionCount) {
        this.predictionCount = predictionCount;
    }

    public String getLatestRiskLevel() {
        return latestRiskLevel;
    }

    public void setLatestRiskLevel(String latestRiskLevel) {
        this.latestRiskLevel = latestRiskLevel;
    }
}
