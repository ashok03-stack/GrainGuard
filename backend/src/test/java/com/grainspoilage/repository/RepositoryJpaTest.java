package com.grainspoilage.repository;

import com.grainspoilage.entity.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.test.context.ActiveProfiles;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * RepositoryJpaTest - integration tests verifying JPA mappings, relations,
 * cascading, and custom derived repository queries.
 */
@DataJpaTest
@ActiveProfiles("test")
public class RepositoryJpaTest {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private GrainBatchRepository grainBatchRepository;

    @Autowired
    private SensorReadingRepository sensorReadingRepository;

    @Autowired
    private GrainImageRepository grainImageRepository;

    @Autowired
    private SpoilagePredictionRepository spoilagePredictionRepository;

    @BeforeEach
    void setUp() {
        spoilagePredictionRepository.deleteAll();
        grainImageRepository.deleteAll();
        sensorReadingRepository.deleteAll();
        grainBatchRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    @DisplayName("Should save and find User by email")
    void testUserPersistence() {
        User user = new User("John Farmer", "john@grainfarm.org", "encodedSecret123", "ROLE_STORAGE_MANAGER");
        User savedUser = userRepository.save(user);

        assertThat(savedUser.getId()).isNotNull();
        assertThat(savedUser.getCreatedAt()).isNotNull();

        Optional<User> found = userRepository.findByEmail("john@grainfarm.org");
        assertThat(found).isPresent();
        assertThat(found.get().getName()).isEqualTo("John Farmer");
        assertThat(found.get().getRole()).isEqualTo("ROLE_STORAGE_MANAGER");
    }

    @Test
    @DisplayName("Should persist GrainBatch and cascade children (Sensors, Images, Predictions)")
    void testGrainBatchAndCascadeRelationships() {
        GrainBatch batch = new GrainBatch("BATCH-2026-WHT", "Wheat", "Silo-Alpha-1", LocalDate.now().minusDays(10));

        SensorReading sensor1 = new SensorReading(26.5, 68.0, 14.2, 10, batch);
        batch.addSensorReading(sensor1);

        GrainImage image1 = new GrainImage("/uploads/images/sample1.jpg", "sample1.jpg", "image/jpeg", 204800L, batch);
        batch.addGrainImage(image1);

        SpoilagePrediction prediction = new SpoilagePrediction(
                0.22, "Healthy", "LOW", 0.05, 0.95,
                "{\"temperature\": 0.1, \"humidity\": 0.12}", "Maintain current ventilation",
                "multimodal-cnn-tabular-v1", batch
        );
        batch.addSpoilagePrediction(prediction);

        GrainBatch savedBatch = grainBatchRepository.save(batch);

        assertThat(savedBatch.getId()).isNotNull();
        assertThat(savedBatch.getCreatedAt()).isNotNull();

        // Verify Sensor Reading cascaded and queryable
        List<SensorReading> readings = sensorReadingRepository.findByGrainBatchBatchIdOrderByRecordedAtDesc("BATCH-2026-WHT");
        assertThat(readings).hasSize(1);
        assertThat(readings.get(0).getTemperature()).isEqualTo(26.5);

        // Verify Grain Image cascaded
        List<GrainImage> images = grainImageRepository.findByGrainBatchBatchIdOrderByUploadedAtDesc("BATCH-2026-WHT");
        assertThat(images).hasSize(1);
        assertThat(images.get(0).getOriginalFilename()).isEqualTo("sample1.jpg");

        // Verify Spoilage Prediction cascaded
        List<SpoilagePrediction> predictions = spoilagePredictionRepository.findByGrainBatchBatchIdOrderByPredictedAtDesc("BATCH-2026-WHT");
        assertThat(predictions).hasSize(1);
        assertThat(predictions.get(0).getRiskLevel()).isEqualTo("LOW");
        assertThat(predictions.get(0).getSpoilageProbability()).isEqualTo(0.22);
    }

    @Test
    @DisplayName("Should find most recent sensor reading and count predictions by risk level")
    void testRepositoryCustomQueries() {
        GrainBatch batch = new GrainBatch("BATCH-2026-CRN", "Corn", "Warehouse-East", LocalDate.now());
        grainBatchRepository.save(batch);

        SensorReading r1 = new SensorReading(22.0, 55.0, 12.0, 1, batch);
        sensorReadingRepository.save(r1);

        SensorReading r2 = new SensorReading(28.0, 75.0, 16.5, 3, batch);
        sensorReadingRepository.save(r2);

        Optional<SensorReading> latestReading = sensorReadingRepository.findMostRecentByBatchId(batch.getId());
        assertThat(latestReading).isPresent();
        assertThat(latestReading.get().getTemperature()).isEqualTo(28.0);

        SpoilagePrediction p1 = new SpoilagePrediction(0.78, "At-Risk", "HIGH", 0.15, 0.85, "{}", "Aerate immediately", "v1", batch);
        spoilagePredictionRepository.save(p1);

        long highRiskCount = spoilagePredictionRepository.countByRiskLevel("HIGH");
        assertThat(highRiskCount).isEqualTo(1);
    }
}
