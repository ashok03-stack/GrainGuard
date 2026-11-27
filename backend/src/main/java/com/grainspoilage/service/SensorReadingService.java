package com.grainspoilage.service;

import com.grainspoilage.dto.SensorReadingRequestDTO;
import com.grainspoilage.dto.SensorReadingResponseDTO;
import com.grainspoilage.entity.GrainBatch;
import com.grainspoilage.entity.SensorReading;
import com.grainspoilage.exception.ResourceNotFoundException;
import com.grainspoilage.repository.SensorReadingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class SensorReadingService {

    private final SensorReadingRepository sensorReadingRepository;
    private final GrainBatchService grainBatchService;

    public SensorReadingService(SensorReadingRepository sensorReadingRepository, GrainBatchService grainBatchService) {
        this.sensorReadingRepository = sensorReadingRepository;
        this.grainBatchService = grainBatchService;
    }

    public SensorReadingResponseDTO recordSensorReading(SensorReadingRequestDTO dto) {
        GrainBatch batch;
        if (dto.getBatchId() != null) {
            batch = grainBatchService.getEntityById(dto.getBatchId());
        } else if (dto.getBatchCode() != null && !dto.getBatchCode().trim().isEmpty()) {
            batch = grainBatchService.getEntityByBatchCode(dto.getBatchCode().trim());
        } else {
            throw new IllegalArgumentException("Either batchId or batchCode must be provided to record sensor data.");
        }

        SensorReading reading = new SensorReading(
                dto.getTemperature(),
                dto.getHumidity(),
                dto.getMoistureContent(),
                dto.getStorageDurationDays(),
                batch
        );

        SensorReading saved = sensorReadingRepository.save(reading);
        return mapToDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<SensorReadingResponseDTO> getReadingsByBatch(String batchIdentifier) {
        List<SensorReading> readings;
        try {
            Long numericId = Long.parseLong(batchIdentifier);
            readings = sensorReadingRepository.findByGrainBatchIdOrderByRecordedAtDesc(numericId);
        } catch (NumberFormatException e) {
            readings = sensorReadingRepository.findByGrainBatchBatchIdOrderByRecordedAtDesc(batchIdentifier);
        }

        return readings.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public SensorReadingResponseDTO getLatestReading(String batchIdentifier) {
        try {
            Long numericId = Long.parseLong(batchIdentifier);
            return sensorReadingRepository.findMostRecentByBatchId(numericId)
                    .map(this::mapToDTO)
                    .orElseThrow(() -> new ResourceNotFoundException("No sensor readings found for batch ID: " + batchIdentifier));
        } catch (NumberFormatException e) {
            List<SensorReading> list = sensorReadingRepository.findLatestByBatchCode(batchIdentifier, org.springframework.data.domain.Pageable.ofSize(1));
            if (list.isEmpty()) {
                throw new ResourceNotFoundException("No sensor readings found for batch code: " + batchIdentifier);
            }
            return mapToDTO(list.get(0));
        }
    }

    private SensorReadingResponseDTO mapToDTO(SensorReading entity) {
        SensorReadingResponseDTO dto = new SensorReadingResponseDTO();
        dto.setId(entity.getId());
        dto.setGrainBatchId(entity.getGrainBatch() != null ? entity.getGrainBatch().getId() : null);
        dto.setBatchCode(entity.getGrainBatch() != null ? entity.getGrainBatch().getBatchId() : null);
        dto.setTemperature(entity.getTemperature());
        dto.setHumidity(entity.getHumidity());
        dto.setMoistureContent(entity.getMoistureContent());
        dto.setStorageDurationDays(entity.getStorageDurationDays());
        dto.setRecordedAt(entity.getRecordedAt());
        return dto;
    }
}
