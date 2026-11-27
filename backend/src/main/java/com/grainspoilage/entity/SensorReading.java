package com.grainspoilage.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

/**
 * SensorReading Entity - stores environmental monitoring metrics for a grain batch.
 *
 * Relationships:
 * - Many SensorReadings belong to One GrainBatch (@ManyToOne)
 *
 * JPA Annotations Explained:
 * - @ManyToOne: Maps the child entity back to its parent.
 * - @JoinColumn(name = "batch_id", nullable = false): Specifies the foreign key column in this table.
 * - @JsonBackReference: Paired with @JsonManagedReference on GrainBatch to prevent JSON loop recursion.
 */
@Entity
@Table(name = "sensor_readings")
public class SensorReading {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull(message = "Temperature reading is required")
    @Column(name = "temperature", nullable = false)
    private Double temperature; // In degrees Celsius (°C)

    @NotNull(message = "Humidity reading is required")
    @Column(name = "humidity", nullable = false)
    private Double humidity; // Relative humidity percentage (%)

    @NotNull(message = "Moisture content is required")
    @Column(name = "moisture_content", nullable = false)
    private Double moistureContent; // Grain moisture content percentage (%)

    @Column(name = "storage_duration_days")
    private Integer storageDurationDays; // Days in storage at time of reading

    @Column(name = "recorded_at", nullable = false)
    private LocalDateTime recordedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "grain_batch_id", nullable = false)
    @JsonBackReference(value = "batch-sensors")
    private GrainBatch grainBatch;

    public SensorReading() {
    }

    public SensorReading(Double temperature, Double humidity, Double moistureContent, Integer storageDurationDays, GrainBatch grainBatch) {
        this.temperature = temperature;
        this.humidity = humidity;
        this.moistureContent = moistureContent;
        this.storageDurationDays = storageDurationDays;
        this.grainBatch = grainBatch;
        this.recordedAt = LocalDateTime.now();
    }

    @PrePersist
    protected void onCreate() {
        if (this.recordedAt == null) {
            this.recordedAt = LocalDateTime.now();
        }
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public GrainBatch getGrainBatch() {
        return grainBatch;
    }

    public void setGrainBatch(GrainBatch grainBatch) {
        this.grainBatch = grainBatch;
    }
}
