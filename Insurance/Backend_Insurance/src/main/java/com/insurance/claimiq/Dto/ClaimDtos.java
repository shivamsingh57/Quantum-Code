package com.claimiq.dto;

import lombok.*;
import java.util.List;
import java.util.Map;

// ─── Incoming ────────────────────────────────────────────────────────────────

public class ClaimDtos {


    @NoArgsConstructor
    @AllArgsConstructor
    public static class AnalyzeTextRequest {
        private String text;
    }

    // ─── AI Analysis Result ──────────────────────────────────────────────────

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ClaimAnalysis {
        private String claimId;
        private String claimType;
        private String policyholderName;
        private String incidentDate;
        private String filedDate;
        private String claimAmount;
        private String policyNumber;
        private Integer riskScore;
        private Integer completeness;
        private Integer consistency;
        private Integer fraudRisk;
        private Integer timeliness;
        private String recommendation;         // APPROVE | REVIEW | REJECT
        private String executiveSummary;
        private String adjusterNotes;
        private List<Anomaly> anomalies;
        private Map<String, String> fields;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Anomaly {
        private String severity;   // critical | warning | info
        private String title;
        private String description;
    }

    // ─── Claim List Item ─────────────────────────────────────────────────────

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ClaimSummary {
        private Long id;
        private String claimRef;
        private String claimType;
        private String policyholderName;
        private String claimAmount;
        private String status;
        private Integer riskScore;
        private Integer anomalyCount;
        private String recommendation;
        private String createdAt;
    }

    // ─── Analytics ────────────────────────────────────────────────────────────

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AnalyticsSummary {
        private long totalProcessed;
        private long pendingCount;
        private long approvedCount;
        private long rejectedCount;
        private long reviewCount;
        private long flaggedCount;
        private double averageRiskScore;
        private Map<String, Long> byType;
    }

    // ─── Status Update ───────────────────────────────────────────────────────

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class StatusUpdateRequest {
        private String status;
        private String adjusterComment;
    }
}
