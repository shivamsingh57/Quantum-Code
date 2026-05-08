package com.claimiq.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "claims")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Claim {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "claim_ref", unique = true)
    private String claimRef;

    @Column(name = "claim_type")
    private String claimType;

    @Column(name = "policyholder_name")
    private String policyholderName;

    @Column(name = "policy_number")
    private String policyNumber;

    @Column(name = "incident_date")
    private String incidentDate;

    @Column(name = "filed_date")
    private String filedDate;

    @Column(name = "claim_amount")
    private String claimAmount;

    @Column(name = "risk_score")
    private Integer riskScore;

    @Column(name = "recommendation")
    private String recommendation;

    @Column(name = "status")
    private String status;   // PENDING, APPROVED, REJECTED, UNDER_REVIEW

    @Column(name = "document_text", columnDefinition = "TEXT")
    private String documentText;

    @Column(name = "analysis_json", columnDefinition = "TEXT")
    private String analysisJson;

    @Column(name = "anomaly_count")
    private Integer anomalyCount;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (status == null) status = "PENDING";
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
