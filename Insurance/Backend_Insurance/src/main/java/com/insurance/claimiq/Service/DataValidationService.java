package com.claimiq.service;

import com.claimiq.dto.ClaimDtos.Anomaly;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.regex.Pattern;

/**
 * DataValidationService handles validation and cross-checking of extracted claim data
 * for inconsistencies, missing required fields, and fraud indicators
 */
@Slf4j
@Service
public class DataValidationService {

    private static final Pattern POLICY_PATTERN = Pattern.compile("^[A-Z0-9-]{5,}$");
    private static final Pattern DATE_PATTERN = Pattern.compile("^\\d{1,2}[\\/-]\\d{1,2}[\\/-]\\d{2,4}$|^\\d{4}-\\d{2}-\\d{2}$");
    private static final Pattern AMOUNT_PATTERN = Pattern.compile("\\$?\\d+(?:,\\d{3})*(?:\\.\\d{2})?");

    /**
     * Validate claim dates for temporal consistency
     */
    public List<Anomaly> validateDates(String incidentDate, String filedDate) {
        List<Anomaly> anomalies = new ArrayList<>();

        if ((incidentDate == null || incidentDate.contains("Not found")) &&
            (filedDate == null || filedDate.contains("Not found"))) {
            anomalies.add(Anomaly.builder()
                    .severity("critical")
                    .title("Missing Critical Dates")
                    .description("Both incident and filed dates are missing. Unable to verify claim timeline.")
                    .build());
            return anomalies;
        }

        try {
            LocalDate incident = parseDate(incidentDate);
            LocalDate filed = parseDate(filedDate);
            LocalDate now = LocalDate.now();

            if (incident != null && filed != null) {
                if (incident.isAfter(filed)) {
                    anomalies.add(Anomaly.builder()
                            .severity("critical")
                            .title("Chronological Anomaly")
                            .description("Incident date (" + incident + ") is after filed date (" + filed + "). Timeline is inverted.")
                            .build());
                }

                long daysBetween = java.time.temporal.ChronoUnit.DAYS.between(incident, filed);
                if (daysBetween > 90) {
                    anomalies.add(Anomaly.builder()
                            .severity("warning")
                            .title("Delayed Filing")
                            .description("Claim filed " + daysBetween + " days after incident. Possible memory degradation or pattern change.")
                            .build());
                }
            }

            if (filed != null && filed.isAfter(now)) {
                anomalies.add(Anomaly.builder()
                        .severity("critical")
                        .title("Future Filed Date")
                        .description("Filed date is in the future. Data entry error likely.")
                        .build());
            }

            if (incident != null && incident.isAfter(now)) {
                anomalies.add(Anomaly.builder()
                        .severity("critical")
                        .title("Future Incident Date")
                        .description("Incident date is in the future. Impossible claim.")
                        .build());
            }

        } catch (Exception e) {
            log.warn("Error validating dates: {}", e.getMessage());
        }

        return anomalies;
    }

    /**
     * Validate claim amount for reasonableness
     */
    public List<Anomaly> validateClaimAmount(String claimAmount, String claimType) {
        List<Anomaly> anomalies = new ArrayList<>();

        if (claimAmount == null || claimAmount.contains("Not found")) {
            anomalies.add(Anomaly.builder()
                    .severity("warning")
                    .title("Missing Claim Amount")
                    .description("Claim amount is not specified. Cannot validate reasonableness.")
                    .build());
            return anomalies;
        }

        try {
            double amount = extractAmount(claimAmount);

            // Validate reasonable ranges by claim type
            if ("Auto".equalsIgnoreCase(claimType)) {
                if (amount > 500000) {
                    anomalies.add(Anomaly.builder()
                            .severity("warning")
                            .title("Unusually High Auto Claim")
                            .description("Auto claim of $" + amount + " exceeds typical range. Verify documentation.")
                            .build());
                }
            } else if ("Home".equalsIgnoreCase(claimType)) {
                if (amount > 1000000) {
                    anomalies.add(Anomaly.builder()
                            .severity("warning")
                            .title("Unusually High Home Claim")
                            .description("Home claim of $" + amount + " is exceptionally high. Requires detailed review.")
                            .build());
                }
            }

            if (amount <= 0) {
                anomalies.add(Anomaly.builder()
                        .severity("critical")
                        .title("Invalid Claim Amount")
                        .description("Claim amount is zero or negative. Data entry error.")
                        .build());
            }

        } catch (Exception e) {
            log.warn("Error validating amount: {}", e.getMessage());
        }

        return anomalies;
    }

    /**
     * Validate policy number format
     */
    public List<Anomaly> validatePolicyNumber(String policyNumber) {
        List<Anomaly> anomalies = new ArrayList<>();

        if (policyNumber == null || policyNumber.contains("Not found")) {
            anomalies.add(Anomaly.builder()
                    .severity("critical")
                    .title("Missing Policy Number")
                    .description("Policy number is not found. Cannot verify coverage or eligibility.")
                    .build());
            return anomalies;
        }

        if (!POLICY_PATTERN.matcher(policyNumber).matches()) {
            anomalies.add(Anomaly.builder()
                    .severity("warning")
                    .title("Invalid Policy Format")
                    .description("Policy number format appears incorrect. Verify with policy records.")
                    .build());
        }

        return anomalies;
    }

    /**
     * Validate required fields completeness
     */
    public int calculateCompletenessScore(String claimId, String claimType, String policyholder,
                                          String policyNumber, String incidentDate, String claimAmount) {
        int totalFields = 6;
        int filledFields = 0;

        if (claimId != null && !claimId.contains("Not found")) filledFields++;
        if (claimType != null && !claimType.contains("Not found")) filledFields++;
        if (policyholder != null && !policyholder.contains("Not found")) filledFields++;
        if (policyNumber != null && !policyNumber.contains("Not found")) filledFields++;
        if (incidentDate != null && !incidentDate.contains("Not found")) filledFields++;
        if (claimAmount != null && !claimAmount.contains("Not found")) filledFields++;

        return (filledFields * 100) / totalFields;
    }

    /**
     * Parse date string in various formats
     */
    private LocalDate parseDate(String dateStr) {
        if (dateStr == null || dateStr.contains("Not found")) return null;

        String[] formats = {
                "MM/dd/yyyy", "MM-dd-yyyy", "dd/MM/yyyy", "dd-MM-yyyy",
                "yyyy-MM-dd", "MMM dd, yyyy", "MMMM dd, yyyy",
                "MM/dd/yy", "dd/MM/yy"
        };

        for (String format : formats) {
            try {
                return LocalDate.parse(dateStr.trim(), DateTimeFormatter.ofPattern(format));
            } catch (Exception e) {
                // Continue to next format
            }
        }

        return null;
    }

    /**
     * Extract numeric value from amount string
     */
    private double extractAmount(String amountStr) {
        if (amountStr == null) return 0;

        String numericStr = amountStr
                .replaceAll("[^\\d.]", "")
                .replaceAll("(?<=\\d),(?=\\d)", "");

        if (numericStr.isEmpty()) return 0;
        return Double.parseDouble(numericStr);
    }
}
