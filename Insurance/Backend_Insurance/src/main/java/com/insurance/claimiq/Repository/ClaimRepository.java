package com.claimiq.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClaimRepository extends JpaRepository<Claim, Long> {

    Optional<Claim> findByClaimRef(String claimRef);

    List<Claim> findAllByOrderByCreatedAtDesc();

    List<Claim> findByStatusOrderByCreatedAtDesc(String status);

    List<Claim> findByClaimTypeOrderByCreatedAtDesc(String claimType);

    long countByStatus(String status);

    long countByClaimType(String claimType);

    @Query("SELECT AVG(c.riskScore) FROM Claim c WHERE c.riskScore IS NOT NULL")
    Double averageRiskScore();

    @Query("SELECT COUNT(c) FROM Claim c WHERE c.anomalyCount > 0")
    long countFlagged();
}
