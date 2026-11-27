package com.grainspoilage.service;

import com.grainspoilage.dto.GrainBatchRequestDTO;
import com.grainspoilage.dto.GrainBatchResponseDTO;
import com.grainspoilage.entity.GrainBatch;
import com.grainspoilage.entity.SpoilagePrediction;
import com.grainspoilage.exception.DuplicateResourceException;
import com.grainspoilage.exception.ResourceNotFoundException;
import com.grainspoilage.repository.GrainBatchRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class GrainBatchService {

    private final GrainBatchRepository batchRepository;

    public GrainBatchService(GrainBatchRepository batchRepository) {
        this.batchRepository = batchRepository;
    }

    public GrainBatchResponseDTO createBatch(GrainBatchRequestDTO dto) {
        if (batchRepository.existsByBatchId(dto.getBatchId())) {
            throw new DuplicateResourceException("Grain batch with ID '" + dto.getBatchId() + "' already exists.");
        }

        GrainBatch batch = new GrainBatch(
                dto.getBatchId().trim(),
                dto.getGrainType().trim(),
                dto.getStorageLocation().trim(),
                dto.getStorageDate()
        );

        GrainBatch saved = batchRepository.save(batch);
        return mapToDTO(saved);
    }

    @Transactional(readOnly = true)
    public Page<GrainBatchResponseDTO> getAllBatches(String search, Pageable pageable) {
        Page<GrainBatch> page;
        if (search != null && !search.trim().isEmpty()) {
            page = batchRepository.searchBatches(search.trim(), pageable);
        } else {
            page = batchRepository.findAll(pageable);
        }
        return page.map(this::mapToDTO);
    }

    @Transactional(readOnly = true)
    public GrainBatchResponseDTO getBatchById(Long id) {
        GrainBatch batch = batchRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Grain batch not found with id: " + id));
        return mapToDTO(batch);
    }

    @Transactional(readOnly = true)
    public GrainBatch getEntityById(Long id) {
        return batchRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Grain batch not found with id: " + id));
    }

    @Transactional(readOnly = true)
    public GrainBatch getEntityByBatchCode(String batchId) {
        return batchRepository.findByBatchId(batchId)
                .orElseThrow(() -> new ResourceNotFoundException("Grain batch not found with code: " + batchId));
    }

    public GrainBatchResponseDTO updateBatch(Long id, GrainBatchRequestDTO dto) {
        GrainBatch batch = batchRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Grain batch not found with id: " + id));

        // If batchId is being changed, check for collision
        if (!batch.getBatchId().equalsIgnoreCase(dto.getBatchId()) && batchRepository.existsByBatchId(dto.getBatchId())) {
            throw new DuplicateResourceException("Another batch already uses code: " + dto.getBatchId());
        }

        batch.setBatchId(dto.getBatchId().trim());
        batch.setGrainType(dto.getGrainType().trim());
        batch.setStorageLocation(dto.getStorageLocation().trim());
        batch.setStorageDate(dto.getStorageDate());

        GrainBatch updated = batchRepository.save(batch);
        return mapToDTO(updated);
    }

    public void deleteBatch(Long id) {
        if (!batchRepository.existsById(id)) {
            throw new ResourceNotFoundException("Cannot delete: Grain batch not found with id: " + id);
        }
        batchRepository.deleteById(id);
    }

    public GrainBatchResponseDTO mapToDTO(GrainBatch entity) {
        GrainBatchResponseDTO dto = new GrainBatchResponseDTO();
        dto.setId(entity.getId());
        dto.setBatchId(entity.getBatchId());
        dto.setGrainType(entity.getGrainType());
        dto.setStorageLocation(entity.getStorageLocation());
        dto.setStorageDate(entity.getStorageDate());
        dto.setCreatedAt(entity.getCreatedAt());
        dto.setUpdatedAt(entity.getUpdatedAt());

        dto.setSensorReadingCount(entity.getSensorReadings() != null ? entity.getSensorReadings().size() : 0);
        dto.setImageCount(entity.getGrainImages() != null ? entity.getGrainImages().size() : 0);

        List<SpoilagePrediction> preds = entity.getSpoilagePredictions();
        if (preds != null && !preds.isEmpty()) {
            dto.setPredictionCount(preds.size());
            dto.setLatestRiskLevel(preds.get(preds.size() - 1).getRiskLevel());
        } else {
            dto.setPredictionCount(0);
            dto.setLatestRiskLevel("UNKNOWN");
        }

        return dto;
    }
}
