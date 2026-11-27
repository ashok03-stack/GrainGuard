package com.grainspoilage.repository;

import com.grainspoilage.entity.GrainBatch;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface GrainBatchRepository extends JpaRepository<GrainBatch, Long> {

    Optional<GrainBatch> findByBatchId(String batchId);

    boolean existsByBatchId(String batchId);

    List<GrainBatch> findByGrainTypeIgnoreCase(String grainType);

    List<GrainBatch> findByStorageLocationContainingIgnoreCase(String storageLocation);

    @Query("SELECT b FROM GrainBatch b WHERE " +
           "(:query IS NULL OR LOWER(b.batchId) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(b.grainType) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(b.storageLocation) LIKE LOWER(CONCAT('%', :query, '%')))")
    Page<GrainBatch> searchBatches(@Param("query") String query, Pageable pageable);
}
