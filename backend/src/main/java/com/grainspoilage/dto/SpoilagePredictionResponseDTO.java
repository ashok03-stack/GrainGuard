package com.grainspoilage.dto;

import java.time.LocalDateTime;

public class SpoilagePredictionResponseDTO {

    private Long id;
    private Long grainBatchId;
    private String batchCode;
    private Double spoilageProbability;
    private String conditionLabel;
    private String riskLevel;
    private Double uncertaintyScore;
    private Double confidenceScore;
    private String contributingFactors;
    private String gradcamImagePath;
    private String recommendedActions;
    private String pipelineVersion;
    private LocalDateTime predictedAt;

    public SpoilagePredictionResponseDTO() {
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
}
