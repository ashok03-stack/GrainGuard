package com.grainspoilage.dto;

import java.time.LocalDateTime;

public class SensorReadingResponseDTO {

    private Long id;
    private Long grainBatchId;
    private String batchCode;
    private Double temperature;
    private Double humidity;
    private Double moistureContent;
    private Integer storageDurationDays;
    private LocalDateTime recordedAt;

    public SensorReadingResponseDTO() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getGrainBatchId() {
        return grainBatchId;
    }

    public void setGrainBatchId(Long grainBatchId) {
        this.grainBatchId = grainBatchId;
    }

    public String getBatchCode() {
        return batchCode;
    }

    public void setBatchCode(String batchCode) {
        this.batchCode = batchCode;
    }

    public Double getTemperature() {
        return temperature;
    }

    public void setTemperature(Double temperature) {
        this.temperature = temperature;
    }

    public Double getHumidity() {
        return humidity;
    }

    public void setHumidity(Double humidity) {
        this.humidity = humidity;
    }

    public Double getMoistureContent() {
        return moistureContent;
    }

    public void setMoistureContent(Double moistureContent) {
        this.moistureContent = moistureContent;
    }

    public Integer getStorageDurationDays() {
        return storageDurationDays;
    }

    public void setStorageDurationDays(Integer storageDurationDays) {
        this.storageDurationDays = storageDurationDays;
    }

    public LocalDateTime getRecordedAt() {
        return recordedAt;
    }

    public void setRecordedAt(LocalDateTime recordedAt) {
        this.recordedAt = recordedAt;
    }
}
