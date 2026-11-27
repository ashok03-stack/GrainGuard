package com.grainspoilage.entity;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * GrainBatch Entity - represents a stored grain batch being monitored for spoilage.
 *
 * Relationships:
 * - One GrainBatch has Many SensorReadings (@OneToMany)
 * - One GrainBatch has Many GrainImages (@OneToMany)
 * - One GrainBatch has Many SpoilagePredictions (@OneToMany)
 *
 * JPA Annotations Explained:
 * - @OneToMany(mappedBy = "grainBatch", cascade = CascadeType.ALL, orphanRemoval = true):
 *   - "mappedBy" specifies the field in the child entity that owns the foreign key.
 *   - "cascade = CascadeType.ALL" means saving/deleting a batch will also save/delete its children.
 *   - "orphanRemoval = true" removes child entities if they are removed from the collection.
 * - @JsonManagedReference: Prevents infinite recursion when serializing bidirectional relationships to JSON.
 */
@Entity
@Table(name = "grain_batches")
public class GrainBatch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Batch identifier is required")
    @Column(name = "batch_id", nullable = false, unique = true, length = 50)
    private String batchId; // e.g. "BATCH-WHT-2026-001"

    @NotBlank(message = "Grain type is required")
    @Column(name = "grain_type", nullable = false, length = 50)
    private String grainType; // e.g. "Wheat", "Corn", "Rice", "Barley", "Soybeans"

    @NotBlank(message = "Storage location is required")
    @Column(name = "storage_location", nullable = false, length = 100)
    private String storageLocation; // e.g. "Silo A-4", "Warehouse 2"

    @NotNull(message = "Storage date is required")
    @Column(name = "storage_date", nullable = false)
    private LocalDate storageDate;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // Relationships
    @OneToMany(mappedBy = "grainBatch", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @JsonManagedReference(value = "batch-sensors")
    private List<SensorReading> sensorReadings = new ArrayList<>();

    @OneToMany(mappedBy = "grainBatch", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @JsonManagedReference(value = "batch-images")
    private List<GrainImage> grainImages = new ArrayList<>();

    @OneToMany(mappedBy = "grainBatch", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @JsonManagedReference(value = "batch-predictions")
    private List<SpoilagePrediction> spoilagePredictions = new ArrayList<>();

    public GrainBatch() {
    }

    public GrainBatch(String batchId, String grainType, String storageLocation, LocalDate storageDate) {
        this.batchId = batchId;
        this.grainType = grainType;
        this.storageLocation = storageLocation;
        this.storageDate = storageDate;
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    // Helper methods for bidirectional relationships
    public void addSensorReading(SensorReading reading) {
        sensorReadings.add(reading);
        reading.setGrainBatch(this);
    }

    public void removeSensorReading(SensorReading reading) {
        sensorReadings.remove(reading);
        reading.setGrainBatch(null);
    }

    public void addGrainImage(GrainImage image) {
        grainImages.add(image);
        image.setGrainBatch(this);
    }

    public void removeGrainImage(GrainImage image) {
        grainImages.remove(image);
        image.setGrainBatch(null);
    }

    public void addSpoilagePrediction(SpoilagePrediction prediction) {
        spoilagePredictions.add(prediction);
        prediction.setGrainBatch(this);
    }

    public void removeSpoilagePrediction(SpoilagePrediction prediction) {
        spoilagePredictions.remove(prediction);
        prediction.setGrainBatch(null);
    }

    // Getters and Setters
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

    public List<SensorReading> getSensorReadings() {
        return sensorReadings;
    }

    public void setSensorReadings(List<SensorReading> sensorReadings) {
        this.sensorReadings = sensorReadings;
    }

    public List<GrainImage> getGrainImages() {
        return grainImages;
    }

    public void setGrainImages(List<GrainImage> grainImages) {
        this.grainImages = grainImages;
    }

    public List<SpoilagePrediction> getSpoilagePredictions() {
        return spoilagePredictions;
    }

    public void setSpoilagePredictions(List<SpoilagePrediction> spoilagePredictions) {
        this.spoilagePredictions = spoilagePredictions;
    }
}
