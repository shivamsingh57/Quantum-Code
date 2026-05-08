package com.claimiq.controller;

import com.claimiq.dto.ClaimDtos.*;
import com.claimiq.service.ClaimService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/v1/claims")
@RequiredArgsConstructor
public class ClaimController {

    private final ClaimService claimService;

    /**
     * POST /api/v1/claims/upload
     * Upload a PDF or text file for AI analysis.
     */
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ClaimAnalysis> uploadDocument(
            @RequestPart("file") MultipartFile file) {

        if (file.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }

        log.info("Received file upload: {} ({} bytes)",
                file.getOriginalFilename(), file.getSize());

        try {
            ClaimAnalysis result = claimService.processDocument(file);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            log.error("Document processing failed", e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * POST /api/v1/claims/analyze-text
     * Submit raw claim text for AI analysis.
     */
    @PostMapping("/analyze-text")
    public ResponseEntity<ClaimAnalysis> analyzeText(
            @RequestBody AnalyzeTextRequest request) {

        if (request.getText() == null || request.getText().isBlank()) {
            return ResponseEntity.badRequest().build();
        }

        log.info("Analyzing pasted text ({} chars)", request.getText().length());

        try {
            ClaimAnalysis result = claimService.processText(request.getText());
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            log.error("Text analysis failed", e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * GET /api/v1/claims
     * List all claims, optionally filtered by status or type.
     */
    @GetMapping
    public ResponseEntity<List<ClaimSummary>> listClaims(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String type) {

        return ResponseEntity.ok(claimService.getAllClaims(status, type));
    }

    /**
     * GET /api/v1/claims/{id}
     * Get full analysis for a specific claim.
     */
    @GetMapping("/{id}")
    public ResponseEntity<ClaimAnalysis> getClaim(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(claimService.getClaimAnalysis(id));
        } catch (Exception e) {
            log.error("Claim fetch failed for id={}", id, e);
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * PATCH /api/v1/claims/{id}/status
     * Update the status of a claim (adjuster decision).
     */
    @PatchMapping("/{id}/status")
    public ResponseEntity<ClaimSummary> updateStatus(
            @PathVariable Long id,
            @RequestBody StatusUpdateRequest request) {

        try {
            return ResponseEntity.ok(claimService.updateStatus(id, request));
        } catch (Exception e) {
            log.error("Status update failed for id={}", id, e);
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * DELETE /api/v1/claims/{id}
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteClaim(@PathVariable Long id) {
        claimService.deleteClaim(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * GET /api/v1/claims/analytics/summary
     * Aggregated analytics for the dashboard.
     */
    @GetMapping("/analytics/summary")
    public ResponseEntity<AnalyticsSummary> getAnalytics() {
        return ResponseEntity.ok(claimService.getAnalytics());
    }

    /**
     * GET /api/v1/claims/health
     * Simple health-check endpoint.
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of("status", "UP", "service", "ClaimIQ API"));
    }
}
