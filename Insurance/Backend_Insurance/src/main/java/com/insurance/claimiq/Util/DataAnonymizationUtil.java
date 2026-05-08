package com.claimiq.util;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.regex.Pattern;

/**
 * DataAnonymizationUtil handles anonymization of sensitive data in claims
 * to comply with privacy requirements (GDPR, HIPAA, etc.)
 */
@Slf4j
@Component
public class DataAnonymizationUtil {

    private static final Pattern SSN_PATTERN = Pattern.compile("\\d{3}-\\d{2}-\\d{4}|\\d{9}");
    private static final Pattern EMAIL_PATTERN = Pattern.compile("\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Z|a-z]{2,}\\b");
    private static final Pattern PHONE_PATTERN = Pattern.compile("\\b\\d{3}[-.]?\\d{3}[-.]?\\d{4}\\b");
    private static final Pattern CREDIT_CARD_PATTERN = Pattern.compile("\\b\\d{4}[\\s-]?\\d{4}[\\s-]?\\d{4}[\\s-]?\\d{4}\\b");
    private static final Pattern VIN_PATTERN = Pattern.compile("\\b[A-HJ-NPR-Z0-9]{17}\\b");
    private static final Pattern DOB_PATTERN = Pattern.compile("(?:DOB|Date of Birth|Date of death|D.O.B)[:\\s]*([0-9]{1,2}[\\/-][0-9]{1,2}[\\/-][0-9]{2,4})");

    /**
     * Anonymize sensitive data in claim text
     */
    public String anonymizeSensitiveData(String claimText) {
        if (claimText == null || claimText.isBlank()) return claimText;

        String anonymized = claimText;

        // Anonymize SSN
        anonymized = SSN_PATTERN.matcher(anonymized).replaceAll("[SSN_REDACTED]");

        // Anonymize Email
        anonymized = EMAIL_PATTERN.matcher(anonymized).replaceAll("[EMAIL_REDACTED]");

        // Anonymize Phone
        anonymized = PHONE_PATTERN.matcher(anonymized).replaceAll("[PHONE_REDACTED]");

        // Anonymize Credit Cards
        anonymized = CREDIT_CARD_PATTERN.matcher(anonymized).replaceAll("[CARD_REDACTED]");

        // Anonymize VIN (but keep claim type detection)
        anonymized = VIN_PATTERN.matcher(anonymized).replaceAll("[VIN_REDACTED]");

        // Anonymize DOB
        anonymized = DOB_PATTERN.matcher(anonymized).replaceAll("$1 [REDACTED]");

        log.debug("Anonymized sensitive data from claim text");
        return anonymized;
    }

    /**
     * Mask personally identifiable information while keeping structure
     */
    public String maskPersonalInfo(String text) {
        if (text == null) return null;

        // Names: Keep first letter + last name initial
        text = text.replaceAll("\\b[A-Z][a-z]+ [A-Z][a-z]+\\b", m -> {
            String[] parts = m.group().split(" ");
            return parts[0].charAt(0) + "**** " + parts[1].charAt(0) + "****";
        });

        return text;
    }

    /**
     * Generate anonymized claim reference for reporting
     */
    public String generateAnonymousClaimId() {
        return "CLM-" + System.currentTimeMillis() % 1000000;
    }

    /**
     * Sanitize document for audit trail (remove PII, keep structure)
     */
    public String sanitizeForAuditLog(String documentText) {
        if (documentText == null) return "";

        String sanitized = anonymizeSensitiveData(documentText);
        sanitized = maskPersonalInfo(sanitized);

        // Remove email domain details
        sanitized = sanitized.replaceAll("@[a-zA-Z0-9.-]+", "@[DOMAIN_REDACTED]");

        return sanitized;
    }

    /**
     * Check if text contains sensitive data
     */
    public boolean containsSensitiveData(String text) {
        if (text == null) return false;

        return SSN_PATTERN.matcher(text).find()
                || EMAIL_PATTERN.matcher(text).find()
                || PHONE_PATTERN.matcher(text).find()
                || CREDIT_CARD_PATTERN.matcher(text).find()
                || VIN_PATTERN.matcher(text).find();
    }
}
