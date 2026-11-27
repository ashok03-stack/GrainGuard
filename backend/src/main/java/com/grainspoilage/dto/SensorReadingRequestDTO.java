package com.grainspoilage.dto;

import jakarta.validation.constraints.NotNull;

public class SensorReadingRequestDTO {

    private Long batchId; // Optional numeric ID if batchCode is provided
    private String batchCode; // e.g. "BATCH-WHT-2026-001"

    @NotNull(message = "Temperature reading is required")
    private Double temperature;

    @NotNull(message = "Humidity reading is required")
    private Double humidity;

    @NotNull(message = "Moisture content is required")
    private Double moistureContent;

    private Integer storageDurationDays;

    public SensorReadingRequestDTO() {
    }

    public SensorReadingRequestDTO(Long batchId, String batchCode, Double temperature, Double humidity, Double moistureContent, Integer storageDurationDays) {
        this.batchId = batchId;
        this.batchCode = batchCode;
        this.temperature = temperature;
        this.humidity = humidity;
        this.moistureContent = moistureContent;
        this.storageDurationDays = storageDurationDays;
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
}
