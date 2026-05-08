package com.claimiq.service;

import com.claimiq.dto.ClaimDtos.*;
import com.claimiq.model.Claim;
import com.claimiq.model.ClaimRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ClaimService {

    private final AnthropicService anthropicService;
    private final DocumentExtractionService extractionService;
    private final ClaimRepository claimRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    private static final DateTimeFormatter DT_FMT =
            DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    // ─── Process uploaded file ────────────────────────────────────────────────

    public ClaimAnalysis processDocument(MultipartFile file) throws IOException {
        String rawText  = extractionService.extractText(file);
        String cleanText = extractionService.preprocess(rawText);
        return analyzeAndPersist(cleanText);
    }

    // ─── Process pasted / raw text ────────────────────────────────────────────

    public ClaimAnalysis processText(String text) {
        String cleanText = extractionService.preprocess(text);
        return analyzeAndPersist(cleanText);
    }

    // ─── Core: call AI then persist ───────────────────────────────────────────

    private ClaimAnalysis analyzeAndPersist(String documentText) {
        log.info("Sending {} chars to AI analysis", documentText.length());
        ClaimAnalysis analysis = anthropicService.analyzeClaim(documentText);

        try {
            Claim claim = Claim.builder()
                    .claimRef(analysis.getClaimId())
                    .claimType(analysis.getClaimType())
                    .policyholderName(analysis.getPolicyholderName())
                    .policyNumber(analysis.getPolicyNumber())
                    .incidentDate(analysis.getIncidentDate())
                    .filedDate(analysis.getFiledDate())
                    .claimAmount(analysis.getClaimAmount())
                    .riskScore(analysis.getRiskScore())
                    .recommendation(analysis.getRecommendation())
                    .status(mapRecommendationToStatus(analysis.getRecommendation()))
                    .documentText(documentText)
                    .analysisJson(objectMapper.writeValueAsString(analysis))
                    .anomalyCount(analysis.getAnomalies() != null ? analysis.getAnomalies().size() : 0)
                    .build();

            claimRepository.save(claim);
            log.info("Persisted claim: {}", claim.getClaimRef());
        } catch (Exception e) {
            log.warn("Failed to persist claim: {}", e.getMessage());
        }

        return analysis;
    }

    // ─── Get all claims ───────────────────────────────────────────────────────

    public List<ClaimSummary> getAllClaims(String status, String type) {
        List<Claim> claims;

        if (status != null && !status.isBlank()) {
            claims = claimRepository.findByStatusOrderByCreatedAtDesc(status.toUpperCase());
        } else if (type != null && !type.isBlank()) {
            claims = claimRepository.findByClaimTypeOrderByCreatedAtDesc(type);
        } else {
            claims = claimRepository.findAllByOrderByCreatedAtDesc();
        }

        return claims.stream().map(this::toSummary).collect(Collectors.toList());
    }

    // ─── Get single claim with full analysis ─────────────────────────────────

    public ClaimAnalysis getClaimAnalysis(Long id) throws Exception {
        Claim claim = claimRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Claim not found: " + id));

        if (claim.getAnalysisJson() != null) {
            return objectMapper.readValue(claim.getAnalysisJson(), ClaimAnalysis.class);
        }
        throw new IllegalStateException("No analysis data for claim: " + id);
    }

    // ─── Update claim status ──────────────────────────────────────────────────

    public ClaimSummary updateStatus(Long id, StatusUpdateRequest req) {
        Claim claim = claimRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Claim not found: " + id));

        claim.setStatus(req.getStatus().toUpperCase());
        claimRepository.save(claim);
        return toSummary(claim);
    }

    // ─── Delete claim ─────────────────────────────────────────────────────────

    public void deleteClaim(Long id) {
        claimRepository.deleteById(id);
    }

    // ─── Analytics ────────────────────────────────────────────────────────────

    public AnalyticsSummary getAnalytics() {
        long total     = claimRepository.count();
        Double avgRisk = claimRepository.averageRiskScore();

        Map<String, Long> byType = new LinkedHashMap<>();
        for (String t : List.of("Auto", "Home", "Health", "Life", "Other")) {
            long cnt = claimRepository.countByClaimType(t);
            if (cnt > 0) byType.put(t, cnt);
        }

        return AnalyticsSummary.builder()
                .totalProcessed(total)
                .pendingCount(claimRepository.countByStatus("PENDING"))
                .approvedCount(claimRepository.countByStatus("APPROVED"))
                .rejectedCount(claimRepository.countByStatus("REJECTED"))
                .reviewCount(claimRepository.countByStatus("UNDER_REVIEW"))
                .flaggedCount(claimRepository.countFlagged())
                .averageRiskScore(avgRisk != null ? Math.round(avgRisk * 10.0) / 10.0 : 0)
                .byType(byType)
                .build();
    }

    // ─── Helpers ──────────────────────────────────────────────────────────────

    private ClaimSummary toSummary(Claim c) {
        return ClaimSummary.builder()
                .id(c.getId())
                .claimRef(c.getClaimRef())
                .claimType(c.getClaimType())
                .policyholderName(c.getPolicyholderName())
                .claimAmount(c.getClaimAmount())
                .status(c.getStatus())
                .riskScore(c.getRiskScore())
                .anomalyCount(c.getAnomalyCount())
                .recommendation(c.getRecommendation())
                .createdAt(c.getCreatedAt() != null ? c.getCreatedAt().format(DT_FMT) : null)
                .build();
    }

    private String mapRecommendationToStatus(String recommendation) {
        if (recommendation == null) return "PENDING";
        return switch (recommendation.toUpperCase()) {
            case "APPROVE" -> "APPROVED";
            case "REJECT"  -> "REJECTED";
            default        -> "UNDER_REVIEW";
        };
    }
}
