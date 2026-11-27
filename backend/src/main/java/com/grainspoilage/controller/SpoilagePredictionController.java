package com.grainspoilage.controller;

import com.grainspoilage.dto.SpoilagePredictionResponseDTO;
import com.grainspoilage.service.SpoilagePredictionService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * SpoilagePredictionController - REST controller for querying AI prediction history and metrics.
 */
@RestController
@RequestMapping("/api/predictions")
@CrossOrigin(origins = "*")
public class SpoilagePredictionController {

    private final SpoilagePredictionService predictionService;

    public SpoilagePredictionController(SpoilagePredictionService predictionService) {
        this.predictionService = predictionService;
    }

    /**
     * GET /api/predictions - Retrieve paginated predictions, optionally filtered by risk level.
     */
    @GetMapping
    public ResponseEntity<Page<SpoilagePredictionResponseDTO>> getAllPredictions(
            @RequestParam(required = false) String riskLevel,
            @PageableDefault(size = 10, sort = "predictedAt", direction = Sort.Direction.DESC) Pageable pageable) {
        Page<SpoilagePredictionResponseDTO> predictions = predictionService.getAllPredictions(riskLevel, pageable);
        return ResponseEntity.ok(predictions);
    }

    /**
     * GET /api/predictions/batch/{batchId} - Retrieve predictions for a specific batch.
     */
    @GetMapping("/batch/{batchId}")
    public ResponseEntity<List<SpoilagePredictionResponseDTO>> getPredictionsByBatch(@PathVariable String batchId) {
        List<SpoilagePredictionResponseDTO> predictions = predictionService.getPredictionsByBatch(batchId);
        return ResponseEntity.ok(predictions);
    }
}
