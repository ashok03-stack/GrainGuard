package com.grainspoilage.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.grainspoilage.dto.GrainBatchRequestDTO;
import com.grainspoilage.dto.GrainImageRequestDTO;
import com.grainspoilage.dto.SensorReadingRequestDTO;
import com.grainspoilage.entity.GrainBatch;
import com.grainspoilage.entity.SpoilagePrediction;
import com.grainspoilage.repository.GrainBatchRepository;
import com.grainspoilage.repository.GrainImageRepository;
import com.grainspoilage.repository.SensorReadingRepository;
import com.grainspoilage.repository.SpoilagePredictionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * RestApiControllerIntegrationTest - Complete test coverage for all Phase 6 REST endpoints.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public class RestApiControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private GrainBatchRepository batchRepository;

    @Autowired
    private SensorReadingRepository sensorRepository;

    @Autowired
    private GrainImageRepository imageRepository;

    @Autowired
    private SpoilagePredictionRepository predictionRepository;

    @BeforeEach
    void cleanDatabase() {
        predictionRepository.deleteAll();
        imageRepository.deleteAll();
        sensorRepository.deleteAll();
        batchRepository.deleteAll();
    }

    // =========================================================================
    // 1. BATCH CONTROLLER TESTS
    // =========================================================================

    @Test
    @DisplayName("POST /api/batches - Should create a new batch and return 201 Created")
    void testCreateBatch() throws Exception {
        GrainBatchRequestDTO request = new GrainBatchRequestDTO("BATCH-TEST-001", "Wheat", "Silo Alpha", LocalDate.now());

        mockMvc.perform(post("/api/batches")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.batchId").value("BATCH-TEST-001"))
                .andExpect(jsonPath("$.grainType").value("Wheat"))
                .andExpect(jsonPath("$.storageLocation").value("Silo Alpha"));
    }

    @Test
    @DisplayName("POST /api/batches - Duplicate batchId should return 409 Conflict")
    void testCreateDuplicateBatch() throws Exception {
        GrainBatch existing = new GrainBatch("BATCH-DUP-001", "Barley", "Warehouse 1", LocalDate.now());
        batchRepository.save(existing);

        GrainBatchRequestDTO duplicate = new GrainBatchRequestDTO("BATCH-DUP-001", "Corn", "Warehouse 2", LocalDate.now());

        mockMvc.perform(post("/api/batches")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(duplicate)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.error").value("Conflict"));
    }

    @Test
    @DisplayName("GET /api/batches - Should return paginated batches and search results")
    void testGetAllBatches() throws Exception {
        batchRepository.save(new GrainBatch("BATCH-RICE-01", "Rice", "Silo North", LocalDate.now()));
        batchRepository.save(new GrainBatch("BATCH-WHT-02", "Wheat", "Silo South", LocalDate.now()));

        mockMvc.perform(get("/api/batches?search=Wheat"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(1)))
                .andExpect(jsonPath("$.content[0].grainType").value("Wheat"));
    }

    @Test
    @DisplayName("GET /api/batches/{id} - Should return batch or 404 if not found")
    void testGetBatchById() throws Exception {
        GrainBatch saved = batchRepository.save(new GrainBatch("BATCH-SOY-01", "Soybeans", "Bin 5", LocalDate.now()));

        mockMvc.perform(get("/api/batches/" + saved.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.batchId").value("BATCH-SOY-01"));

        mockMvc.perform(get("/api/batches/99999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    @DisplayName("PUT /api/batches/{id} - Should update batch")
    void testUpdateBatch() throws Exception {
        GrainBatch saved = batchRepository.save(new GrainBatch("BATCH-CORN-01", "Corn", "Old Silo", LocalDate.now()));

        GrainBatchRequestDTO updateRequest = new GrainBatchRequestDTO("BATCH-CORN-01", "Corn", "Upgraded Silo A", LocalDate.now());

        mockMvc.perform(put("/api/batches/" + saved.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.storageLocation").value("Upgraded Silo A"));
    }

    @Test
    @DisplayName("DELETE /api/batches/{id} - Should delete batch and return 204 No Content")
    void testDeleteBatch() throws Exception {
        GrainBatch saved = batchRepository.save(new GrainBatch("BATCH-DEL-01", "Oats", "Warehouse 4", LocalDate.now()));

        mockMvc.perform(delete("/api/batches/" + saved.getId()))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/batches/" + saved.getId()))
                .andExpect(status().isNotFound());
    }

    // =========================================================================
    // 2. SENSOR CONTROLLER TESTS
    // =========================================================================

    @Test
    @DisplayName("POST /api/sensors - Should record sensor readings")
    void testRecordSensorReading() throws Exception {
        GrainBatch saved = batchRepository.save(new GrainBatch("BATCH-SENSOR-01", "Wheat", "Silo 1", LocalDate.now()));

        SensorReadingRequestDTO request = new SensorReadingRequestDTO(
                saved.getId(), null, 24.5, 62.0, 13.5, 5
        );

        mockMvc.perform(post("/api/sensors")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.temperature").value(24.5))
                .andExpect(jsonPath("$.humidity").value(62.0))
                .andExpect(jsonPath("$.moistureContent").value(13.5));
    }

    @Test
    @DisplayName("GET /api/sensors/batch/{batchId} and /latest/{batchId}")
    void testGetSensorReadings() throws Exception {
        GrainBatch saved = batchRepository.save(new GrainBatch("BATCH-SENS-HIST", "Barley", "Silo 2", LocalDate.now()));

        SensorReadingRequestDTO r1 = new SensorReadingRequestDTO(saved.getId(), null, 20.0, 50.0, 12.0, 1);
        SensorReadingRequestDTO r2 = new SensorReadingRequestDTO(saved.getId(), null, 26.0, 70.0, 15.0, 2);

        mockMvc.perform(post("/api/sensors").contentType(MediaType.APPLICATION_JSON).content(objectMapper.writeValueAsString(r1)));
        mockMvc.perform(post("/api/sensors").contentType(MediaType.APPLICATION_JSON).content(objectMapper.writeValueAsString(r2)));

        mockMvc.perform(get("/api/sensors/batch/" + saved.getBatchId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));

        mockMvc.perform(get("/api/sensors/latest/" + saved.getBatchId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.temperature").value(26.0));
    }

    // =========================================================================
    // 3. IMAGE CONTROLLER TESTS
    // =========================================================================

    @Test
    @DisplayName("POST /api/images and GET /api/images/batch/{batchId}")
    void testImageEndpoints() throws Exception {
        GrainBatch saved = batchRepository.save(new GrainBatch("BATCH-IMG-01", "Wheat", "Silo 3", LocalDate.now()));

        GrainImageRequestDTO imgRequest = new GrainImageRequestDTO(
                saved.getId(), null, "/uploads/wheat_sample_1.jpg", "wheat_sample_1.jpg", "image/jpeg", 512000L
        );

        mockMvc.perform(post("/api/images")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(imgRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.originalFilename").value("wheat_sample_1.jpg"));

        mockMvc.perform(get("/api/images/batch/" + saved.getBatchId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].imagePath").value("/uploads/wheat_sample_1.jpg"));
    }

    // =========================================================================
    // 4. PREDICTION CONTROLLER TESTS
    // =========================================================================

    @Test
    @DisplayName("GET /api/predictions - Should return predictions and filter by risk level")
    void testPredictionEndpoints() throws Exception {
        GrainBatch saved = batchRepository.save(new GrainBatch("BATCH-PRED-01", "Corn", "Silo 4", LocalDate.now()));

        SpoilagePrediction pred1 = new SpoilagePrediction(0.15, "Healthy", "LOW", 0.04, 0.96, "{}", "Normal", "v1", saved);
        SpoilagePrediction pred2 = new SpoilagePrediction(0.85, "Spoiled", "CRITICAL", 0.08, 0.92, "{}", "Ventilate", "v1", saved);

        predictionRepository.save(pred1);
        predictionRepository.save(pred2);

        mockMvc.perform(get("/api/predictions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(2)));

        mockMvc.perform(get("/api/predictions?riskLevel=CRITICAL"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(1)))
                .andExpect(jsonPath("$.content[0].riskLevel").value("CRITICAL"));

        mockMvc.perform(get("/api/predictions/batch/" + saved.getBatchId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));
    }
}
