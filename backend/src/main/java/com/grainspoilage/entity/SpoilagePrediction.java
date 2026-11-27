package com.grainspoilage.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

/**
 * SpoilagePrediction Entity - stores multimodal AI inference outputs, confidence scores,
 * uncertainty bounds, risk levels, and explainability factors.
 *
 * Relationships:
 * - Many SpoilagePredictions belong to One GrainBatch (@ManyToOne)
 */
@Entity
@Table(name = "spoilage_predictions")
public class SpoilagePrediction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull(message = "Spoilage probability is required")
    @Column(name = "spoilage_probability", nullable = false)
    private Double spoilageProbability; // 0.0 to 1.0 (0% to 100%)

    @Column(name = "condition_label", length = 30)
    private String conditionLabel; // "Healthy", "At-Risk", "Spoiled"

    @NotNull(message = "Risk level is required")
    @Column(name = "risk_level", nullable = false, length = 30)
    private String riskLevel; // "LOW", "MEDIUM", "HIGH", "CRITICAL"

    @NotNull(message = "Uncertainty score is required")
    @Column(name = "uncertainty_score", nullable = false)
    private Double uncertaintyScore; // e.g. 0.0 to 1.0 Monte Carlo dropout variance / entropy

    @Column(name = "confidence_score")
    private Double confidenceScore;

    @Column(name = "contributing_factors", columnDefinition = "TEXT")
    private String contributingFactors; // JSON string of SHAP factor importance

    @Column(name = "gradcam_image_path", length = 255)
    private String gradcamImagePath; // Path to Grad-CAM heatmap visualization

    @Column(name = "recommended_actions", columnDefinition = "TEXT")
    private String recommendedActions;

    @Column(name = "pipeline_version", length = 50)
    private String pipelineVersion; // e.g. "multimodal-cnn-tabular-v1" or "demonstration-v1"

    @Column(name = "predicted_at", nullable = false)
    private LocalDateTime predictedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "grain_batch_id", nullable = false)
    @JsonBackReference(value = "batch-predictions")
    private GrainBatch grainBatch;

    public SpoilagePrediction() {
    }

    public SpoilagePrediction(Double spoilageProbability, String conditionLabel, String riskLevel,
                              Double uncertaintyScore, Double confidenceScore,
                              String contributingFactors, String recommendedActions,
                              String pipelineVersion, GrainBatch grainBatch) {
        this.spoilageProbability = spoilageProbability;
        this.conditionLabel = conditionLabel;
        this.riskLevel = riskLevel;
        this.uncertaintyScore = uncertaintyScore;
        this.confidenceScore = confidenceScore;
        this.contributingFactors = contributingFactors;
        this.recommendedActions = recommendedActions;
        this.pipelineVersion = pipelineVersion;
        this.grainBatch = grainBatch;
        this.predictedAt = LocalDateTime.now();
    }

    @PrePersist
    protected void onCreate() {
        if (this.predictedAt == null) {
            this.predictedAt = LocalDateTime.now();
        }
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Double getSpoilageProbability() {
        return spoilageProbability;
    }

    public void setSpoilageProbability(Double spoilageProbability) {
        this.spoilageProbability = spoilageProbability;
    }

    public String getConditionLabel() {
        return conditionLabel;
    }

    public void setConditionLabel(String conditionLabel) {
        this.conditionLabel = conditionLabel;
    }

    public String getRiskLevel() {
        return riskLevel;
    }

    public void setRiskLevel(String riskLevel) {
        this.riskLevel = riskLevel;
    }

    public Double getUncertaintyScore() {
        return uncertaintyScore;
    }

    public void setUncertaintyScore(Double uncertaintyScore) {
        this.uncertaintyScore = uncertaintyScore;
    }

    public Double getConfidenceScore() {
        return confidenceScore;
    }

    public void setConfidenceScore(Double confidenceScore) {
        this.confidenceScore = confidenceScore;
    }

    public String getContributingFactors() {
        return contributingFactors;
    }

    public void setContributingFactors(String contributingFactors) {
        this.contributingFactors = contributingFactors;
    }

    public String getGradcamImagePath() {
        return gradcamImagePath;
    }

    public void setGradcamImagePath(String gradcamImagePath) {
        this.gradcamImagePath = gradcamImagePath;
    }

    public String getRecommendedActions() {
        return recommendedActions;
    }

    public void setRecommendedActions(String recommendedActions) {
        this.recommendedActions = recommendedActions;
    }

    public String getPipelineVersion() {
        return pipelineVersion;
    }

    public void setPipelineVersion(String pipelineVersion) {
        this.pipelineVersion = pipelineVersion;
    }

    public LocalDateTime getPredictedAt() {
        return predictedAt;
    }

    public void setPredictedAt(LocalDateTime predictedAt) {
        this.predictedAt = predictedAt;
    }

    public GrainBatch getGrainBatch() {
        return grainBatch;
    }

    public void setGrainBatch(GrainBatch grainBatch) {
        this.grainBatch = grainBatch;
    }
}
