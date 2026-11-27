package com.grainspoilage.service;

import com.grainspoilage.dto.GrainImageRequestDTO;
import com.grainspoilage.dto.GrainImageResponseDTO;
import com.grainspoilage.entity.GrainBatch;
import com.grainspoilage.entity.GrainImage;
import com.grainspoilage.repository.GrainImageRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class GrainImageService {

    private final GrainImageRepository grainImageRepository;
    private final GrainBatchService grainBatchService;

    public GrainImageService(GrainImageRepository grainImageRepository, GrainBatchService grainBatchService) {
        this.grainImageRepository = grainImageRepository;
        this.grainBatchService = grainBatchService;
    }

    public GrainImageResponseDTO saveImageMetadata(GrainImageRequestDTO dto) {
        GrainBatch batch;
        if (dto.getBatchId() != null) {
            batch = grainBatchService.getEntityById(dto.getBatchId());
        } else if (dto.getBatchCode() != null && !dto.getBatchCode().trim().isEmpty()) {
            batch = grainBatchService.getEntityByBatchCode(dto.getBatchCode().trim());
        } else {
            throw new IllegalArgumentException("Either batchId or batchCode must be provided to attach an image.");
        }

        GrainImage image = new GrainImage(
                dto.getImagePath().trim(),
                dto.getOriginalFilename(),
                dto.getContentType(),
                dto.getFileSizeBytes(),
                batch
        );

        GrainImage saved = grainImageRepository.save(image);
        return mapToDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<GrainImageResponseDTO> getImagesByBatch(String batchIdentifier) {
        List<GrainImage> images;
        try {
            Long numericId = Long.parseLong(batchIdentifier);
            images = grainImageRepository.findByGrainBatchIdOrderByUploadedAtDesc(numericId);
        } catch (NumberFormatException e) {
            images = grainImageRepository.findByGrainBatchBatchIdOrderByUploadedAtDesc(batchIdentifier);
        }

        return images.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    private GrainImageResponseDTO mapToDTO(GrainImage entity) {
        GrainImageResponseDTO dto = new GrainImageResponseDTO();
        dto.setId(entity.getId());
        dto.setGrainBatchId(entity.getGrainBatch() != null ? entity.getGrainBatch().getId() : null);
        dto.setBatchCode(entity.getGrainBatch() != null ? entity.getGrainBatch().getBatchId() : null);
        dto.setImagePath(entity.getImagePath());
        dto.setOriginalFilename(entity.getOriginalFilename());
        dto.setContentType(entity.getContentType());
        dto.setFileSizeBytes(entity.getFileSizeBytes());
        dto.setUploadedAt(entity.getUploadedAt());
        return dto;
    }
}
