package com.grainspoilage.controller;

import com.grainspoilage.dto.GrainBatchRequestDTO;
import com.grainspoilage.dto.GrainBatchResponseDTO;
import com.grainspoilage.service.GrainBatchService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * GrainBatchController - REST controller providing CRUD APIs for grain storage batches.
 */
@RestController
@RequestMapping("/api/batches")
@CrossOrigin(origins = "*")
public class GrainBatchController {

    private final GrainBatchService grainBatchService;

    public GrainBatchController(GrainBatchService grainBatchService) {
        this.grainBatchService = grainBatchService;
    }

    /**
     * POST /api/batches - Create a new grain batch.
     */
    @PostMapping
    public ResponseEntity<GrainBatchResponseDTO> createBatch(@Valid @RequestBody GrainBatchRequestDTO request) {
        GrainBatchResponseDTO created = grainBatchService.createBatch(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    /**
     * GET /api/batches - Retrieve paginated and searchable list of grain batches.
     */
    @GetMapping
    public ResponseEntity<Page<GrainBatchResponseDTO>> getAllBatches(
            @RequestParam(required = false) String search,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        Page<GrainBatchResponseDTO> page = grainBatchService.getAllBatches(search, pageable);
        return ResponseEntity.ok(page);
    }

    /**
     * GET /api/batches/{id} - Retrieve details for a specific batch by ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<GrainBatchResponseDTO> getBatchById(@PathVariable Long id) {
        GrainBatchResponseDTO batch = grainBatchService.getBatchById(id);
        return ResponseEntity.ok(batch);
    }

    /**
     * PUT /api/batches/{id} - Update an existing batch.
     */
    @PutMapping("/{id}")
    public ResponseEntity<GrainBatchResponseDTO> updateBatch(
            @PathVariable Long id,
            @Valid @RequestBody GrainBatchRequestDTO request) {
        GrainBatchResponseDTO updated = grainBatchService.updateBatch(id, request);
        return ResponseEntity.ok(updated);
    }

    /**
     * DELETE /api/batches/{id} - Delete a grain batch and all associated children.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBatch(@PathVariable Long id) {
        grainBatchService.deleteBatch(id);
        return ResponseEntity.noContent().build();
    }
}
