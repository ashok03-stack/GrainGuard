package com.grainspoilage.controller;

import com.grainspoilage.dto.SensorReadingRequestDTO;
import com.grainspoilage.dto.SensorReadingResponseDTO;
import com.grainspoilage.service.SensorReadingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * SensorReadingController - REST controller for recording and querying storage sensor readings.
 */
@RestController
@RequestMapping("/api/sensors")
@CrossOrigin(origins = "*")
public class SensorReadingController {

    private final SensorReadingService sensorReadingService;

    public SensorReadingController(SensorReadingService sensorReadingService) {
        this.sensorReadingService = sensorReadingService;
    }

    /**
     * POST /api/sensors - Record a new sensor reading.
     */
    @PostMapping
    public ResponseEntity<SensorReadingResponseDTO> recordSensorReading(@Valid @RequestBody SensorReadingRequestDTO request) {
        SensorReadingResponseDTO recorded = sensorReadingService.recordSensorReading(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(recorded);
    }

    /**
     * GET /api/sensors/batch/{batchId} - Retrieve historical sensor readings for a batch.
     */
    @GetMapping("/batch/{batchId}")
    public ResponseEntity<List<SensorReadingResponseDTO>> getReadingsByBatch(@PathVariable String batchId) {
        List<SensorReadingResponseDTO> readings = sensorReadingService.getReadingsByBatch(batchId);
        return ResponseEntity.ok(readings);
    }

    /**
     * GET /api/sensors/latest/{batchId} - Retrieve the most recent sensor reading for a batch.
     */
    @GetMapping("/latest/{batchId}")
    public ResponseEntity<SensorReadingResponseDTO> getLatestReading(@PathVariable String batchId) {
        SensorReadingResponseDTO latest = sensorReadingService.getLatestReading(batchId);
        return ResponseEntity.ok(latest);
    }
}
