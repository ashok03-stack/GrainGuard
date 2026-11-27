package com.grainspoilage.repository;

import com.grainspoilage.entity.GrainImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GrainImageRepository extends JpaRepository<GrainImage, Long> {

    List<GrainImage> findByGrainBatchIdOrderByUploadedAtDesc(Long grainBatchId);

    List<GrainImage> findByGrainBatchBatchIdOrderByUploadedAtDesc(String batchId);
}
