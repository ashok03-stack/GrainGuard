package com.grainspoilage.controller;

import com.grainspoilage.dto.GrainImageRequestDTO;
import com.grainspoilage.dto.GrainImageResponseDTO;
import com.grainspoilage.service.GrainImageService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * GrainImageController - REST controller for grain image upload metadata and retrieval.
 */
@RestController
@RequestMapping("/api/images")
@CrossOrigin(origins = "*")
public class GrainImageController {

    private final GrainImageService grainImageService;

    public GrainImageController(GrainImageService grainImageService) {
        this.grainImageService = grainImageService;
    }

    /**
     * POST /api/images - Save grain image metadata.
     */
    @PostMapping
    public ResponseEntity<GrainImageResponseDTO> saveImageMetadata(@Valid @RequestBody GrainImageRequestDTO request) {
        GrainImageResponseDTO saved = grainImageService.saveImageMetadata(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    /**
     * GET /api/images/batch/{batchId} - Retrieve images associated with a batch.
     */
    @GetMapping("/batch/{batchId}")
    public ResponseEntity<List<GrainImageResponseDTO>> getImagesByBatch(@PathVariable String batchId) {
        List<GrainImageResponseDTO> images = grainImageService.getImagesByBatch(batchId);
        return ResponseEntity.ok(images);
    }
}
