package com.grainspoilage.repository;

import com.grainspoilage.entity.SensorReading;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SensorReadingRepository extends JpaRepository<SensorReading, Long> {

    List<SensorReading> findByGrainBatchIdOrderByRecordedAtDesc(Long grainBatchId);

    List<SensorReading> findByGrainBatchBatchIdOrderByRecordedAtDesc(String batchId);

    @Query("SELECT s FROM SensorReading s WHERE s.grainBatch.id = :batchId ORDER BY s.recordedAt DESC")
    List<SensorReading> findLatestByBatchId(@Param("batchId") Long batchId, Pageable pageable);

    @Query("SELECT s FROM SensorReading s WHERE s.grainBatch.batchId = :batchId ORDER BY s.recordedAt DESC")
    List<SensorReading> findLatestByBatchCode(@Param("batchId") String batchId, Pageable pageable);

    default Optional<SensorReading> findMostRecentByBatchId(Long batchId) {
        List<SensorReading> list = findLatestByBatchId(batchId, Pageable.ofSize(1));
        return list.isEmpty() ? Optional.empty() : Optional.of(list.get(0));
    }
}
