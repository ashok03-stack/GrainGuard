package com.grainspoilage.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public class GrainBatchRequestDTO {

    @NotBlank(message = "Batch identifier is required")
    private String batchId;

    @NotBlank(message = "Grain type is required")
    private String grainType;

    @NotBlank(message = "Storage location is required")
    private String storageLocation;

    @NotNull(message = "Storage date is required")
    private LocalDate storageDate;

    public GrainBatchRequestDTO() {
    }

    public GrainBatchRequestDTO(String batchId, String grainType, String storageLocation, LocalDate storageDate) {
        this.batchId = batchId;
        this.grainType = grainType;
        this.storageLocation = storageLocation;
        this.storageDate = storageDate;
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
}
