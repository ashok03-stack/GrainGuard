package com.grainspoilage.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;

/**
 * GrainImage Entity - stores metadata and file references for uploaded grain images.
 *
 * Relationships:
 * - Many GrainImages belong to One GrainBatch (@ManyToOne)
 */
@Entity
@Table(name = "grain_images")
public class GrainImage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Image path is required")
    @Column(name = "image_path", nullable = false, length = 255)
    private String imagePath; // Local or remote file path to the stored grain image

    @Column(name = "original_filename", length = 150)
    private String originalFilename;

    @Column(name = "content_type", length = 50)
    private String contentType; // e.g. "image/jpeg", "image/png"

    @Column(name = "file_size_bytes")
    private Long fileSizeBytes;

    @Column(name = "uploaded_at", nullable = false)
    private LocalDateTime uploadedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "grain_batch_id", nullable = false)
    @JsonBackReference(value = "batch-images")
    private GrainBatch grainBatch;

    public GrainImage() {
    }

    public GrainImage(String imagePath, String originalFilename, String contentType, Long fileSizeBytes, GrainBatch grainBatch) {
        this.imagePath = imagePath;
        this.originalFilename = originalFilename;
        this.contentType = contentType;
        this.fileSizeBytes = fileSizeBytes;
        this.grainBatch = grainBatch;
        this.uploadedAt = LocalDateTime.now();
    }

    @PrePersist
    protected void onCreate() {
        if (this.uploadedAt == null) {
            this.uploadedAt = LocalDateTime.now();
        }
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public LocalDateTime getUploadedAt() {
        return uploadedAt;
    }

    public void setUploadedAt(LocalDateTime uploadedAt) {
        this.uploadedAt = uploadedAt;
    }

    public GrainBatch getGrainBatch() {
        return grainBatch;
    }

    public void setGrainBatch(GrainBatch grainBatch) {
        this.grainBatch = grainBatch;
    }
}
