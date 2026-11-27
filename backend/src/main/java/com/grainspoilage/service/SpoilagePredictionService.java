package com.grainspoilage.service;

import com.grainspoilage.dto.SpoilagePredictionResponseDTO;
import com.grainspoilage.entity.SpoilagePrediction;
import com.grainspoilage.repository.SpoilagePredictionRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class SpoilagePredictionService {

    private final SpoilagePredictionRepository predictionRepository;

    public SpoilagePredictionService(SpoilagePredictionRepository predictionRepository) {
        this.predictionRepository = predictionRepository;
    }

    public Page<SpoilagePredictionResponseDTO> getAllPredictions(String riskLevel, Pageable pageable) {
        Page<SpoilagePrediction> page;
        if (riskLevel != null && !riskLevel.trim().isEmpty()) {
            page = predictionRepository.findByRiskLevel(riskLevel.toUpperCase().trim(), pageable);
        } else {
            page = predictionRepository.findAll(pageable);
        }
        return page.map(this::mapToDTO);
    }

    public List<SpoilagePredictionResponseDTO> getPredictionsByBatch(String batchIdentifier) {
        List<SpoilagePrediction> predictions;
        try {
            Long numericId = Long.parseLong(batchIdentifier);
            predictions = predictionRepository.findByGrainBatchIdOrderByPredictedAtDesc(numericId);
        } catch (NumberFormatException e) {
            predictions = predictionRepository.findByGrainBatchBatchIdOrderByPredictedAtDesc(batchIdentifier);
        }

        return predictions.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public SpoilagePredictionResponseDTO mapToDTO(SpoilagePrediction entity) {
        SpoilagePredictionResponseDTO dto = new SpoilagePredictionResponseDTO();
        dto.setId(entity.getId());
        dto.setGrainBatchId(entity.getGrainBatch() != null ? entity.getGrainBatch().getId() : null);
        dto.setBatchCode(entity.getGrainBatch() != null ? entity.getGrainBatch().getBatchId() : null);
        dto.setSpoilageProbability(entity.getSpoilageProbability());
        dto.setConditionLabel(entity.getConditionLabel());
        dto.setRiskLevel(entity.getRiskLevel());
        dto.setUncertaintyScore(entity.getUncertaintyScore());
        dto.setConfidenceScore(entity.getConfidenceScore());
        dto.setContributingFactors(entity.getContributingFactors());
        dto.setGradcamImagePath(entity.getGradcamImagePath());
        dto.setRecommendedActions(entity.getRecommendedActions());
        dto.setPipelineVersion(entity.getPipelineVersion());
        dto.setPredictedAt(entity.getPredictedAt());
        return dto;
    }
}
