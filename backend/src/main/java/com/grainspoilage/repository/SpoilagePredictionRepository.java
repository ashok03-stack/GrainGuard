package com.grainspoilage.repository;

import com.grainspoilage.entity.SpoilagePrediction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SpoilagePredictionRepository extends JpaRepository<SpoilagePrediction, Long> {

    List<SpoilagePrediction> findByGrainBatchIdOrderByPredictedAtDesc(Long grainBatchId);

    List<SpoilagePrediction> findByGrainBatchBatchIdOrderByPredictedAtDesc(String batchId);

    Page<SpoilagePrediction> findByRiskLevel(String riskLevel, Pageable pageable);

    @Query("SELECT p FROM SpoilagePrediction p WHERE p.grainBatch.id = :batchId ORDER BY p.predictedAt DESC")
    List<SpoilagePrediction> findLatestByBatchId(@Param("batchId") Long batchId, Pageable pageable);

    default Optional<SpoilagePrediction> findMostRecentByBatchId(Long batchId) {
        List<SpoilagePrediction> list = findLatestByBatchId(batchId, Pageable.ofSize(1));
        return list.isEmpty() ? Optional.empty() : Optional.of(list.get(0));
    }

    @Query("SELECT COUNT(p) FROM SpoilagePrediction p WHERE p.riskLevel = :riskLevel")
    long countByRiskLevel(@Param("riskLevel") String riskLevel);
}
