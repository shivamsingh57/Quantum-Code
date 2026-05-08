package com.claimiq.service;

import com.claimiq.dto.ClaimDtos.ClaimAnalysis;
import com.claimiq.dto.ClaimDtos.Anomaly;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Slf4j
@Service
public class AnthropicService {

    @Value("${anthropic.api.key}")
    private String apiKey;

    @Value("${anthropic.api.url}")
    private String apiUrl;

    @Value("${anthropic.model}")
    private String model;

    @Value("${anthropic.max-tokens}")
    private int maxTokens;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    private static final String SYSTEM_PROMPT = """
            You are ClaimIQ, an expert insurance claim analyst with 20 years of experience in fraud detection,
            policy validation, and claim assessment. Analyze documents precisely and return ONLY valid JSON.
            """;

    private static final String ANALYSIS_PROMPT_TEMPLATE = """
            Analyze the following insurance claim document. Return ONLY a valid JSON object — no markdown, no explanation.

            Required structure:
            {
              "claimId": "extracted claim ID or generate CLM-YYYY-XXXX",
              "claimType": "Auto|Home|Health|Life|Other",
              "policyholderName": "full name",
              "incidentDate": "date string or Not found",
              "filedDate": "date string or Not found",
              "claimAmount": "formatted dollar amount",
              "policyNumber": "policy number or Not found",
              "riskScore": <0-100, higher = more legitimate>,
              "completeness": <0-100>,
              "consistency": <0-100>,
              "fraudRisk": <0-100, higher = MORE suspicious>,
              "timeliness": <0-100>,
              "recommendation": "APPROVE|REVIEW|REJECT",
              "executiveSummary": "2-3 sentence executive summary",
              "adjusterNotes": "2-3 specific actionable recommendations for the adjuster",
              "anomalies": [
                {
                  "severity": "critical|warning|info",
                  "title": "short title",
                  "description": "1-2 sentence description"
                }
              ],
              "fields": {
                "Claim Type": "value",
                "Incident Date": "value",
                "Filed Date": "value",
                "Claim Amount": "value",
                "Policy Number": "value",
                "Policyholder": "value",
                "Coverage Type": "value",
                "Deductible": "value or Not found"
              }
            }

            DOCUMENT:
            %s
            """;

    public ClaimAnalysis analyzeClaim(String documentText) {
        String prompt = String.format(ANALYSIS_PROMPT_TEMPLATE, documentText);

        Map<String, Object> requestBody = new LinkedHashMap<>();
        requestBody.put("model", model);
        requestBody.put("max_tokens", maxTokens);
        requestBody.put("system", SYSTEM_PROMPT);
        requestBody.put("messages", List.of(
                Map.of("role", "user", "content", prompt)
        ));

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("x-api-key", apiKey);
        headers.set("anthropic-version", "2023-06-01");

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<String> response = restTemplate.exchange(
                    apiUrl, HttpMethod.POST, entity, String.class);

            String responseBody = response.getBody();
            JsonNode root = objectMapper.readTree(responseBody);
            String rawText = root.path("content").get(0).path("text").asText();

            // Strip markdown code fences if present
            String cleaned = rawText
                    .replaceAll("(?s)```json\\s*", "")
                    .replaceAll("(?s)```\\s*", "")
                    .trim();

            return objectMapper.readValue(cleaned, ClaimAnalysis.class);

        } catch (Exception e) {
            log.error("Anthropic API call failed: {}", e.getMessage(), e);
            return buildFallbackAnalysis(documentText);
        }
    }

    private ClaimAnalysis buildFallbackAnalysis(String text) {
        boolean isAuto   = text.contains("Auto") || text.contains("vehicle") || text.contains("collision");
        boolean isHome   = text.contains("Home") || text.contains("Water")   || text.contains("property");
        boolean isFraud  = text.contains("RED FLAGS") || text.contains("expired");

        return ClaimAnalysis.builder()
                .claimId("CLM-" + System.currentTimeMillis() % 10000)
                .claimType(isAuto ? "Auto" : isHome ? "Home" : "Health")
                .policyholderName("Unknown — extraction failed")
                .incidentDate("Not extracted")
                .filedDate("Not extracted")
                .claimAmount("Not extracted")
                .policyNumber("Not extracted")
                .riskScore(isFraud ? 20 : 65)
                .completeness(50)
                .consistency(50)
                .fraudRisk(isFraud ? 85 : 20)
                .timeliness(70)
                .recommendation(isFraud ? "REJECT" : "REVIEW")
                .executiveSummary("Automated extraction encountered an error. Manual review required.")
                .adjusterNotes("AI analysis unavailable. Please review the raw document manually.")
                .anomalies(List.of(
                        Anomaly.builder()
                                .severity("warning")
                                .title("AI Analysis Failed")
                                .description("The AI extraction service encountered an error. Document requires manual review.")
                                .build()
                ))
                .fields(Map.of(
                        "Claim Type", isAuto ? "Auto" : isHome ? "Home" : "Health",
                        "Status", "Requires Manual Review"
                ))
                .build();
    }
}
