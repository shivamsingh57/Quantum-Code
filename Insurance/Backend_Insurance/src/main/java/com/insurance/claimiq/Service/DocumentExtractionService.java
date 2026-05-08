package com.claimiq.service;

import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;

@Slf4j
@Service
public class DocumentExtractionService {

    /**
     * Extracts plain text from uploaded MultipartFile.
     * Supports: PDF, TXT, plain text formats.
     */
    public String extractText(MultipartFile file) throws IOException {
        String contentType = file.getContentType();
        String filename = file.getOriginalFilename() != null
                ? file.getOriginalFilename().toLowerCase() : "";

        log.info("Extracting text from file: {} (type: {})", filename, contentType);

        if (isPdf(contentType, filename)) {
            return extractFromPdf(file.getInputStream());
        }

        // Treat everything else as plain text
        return new String(file.getBytes()).trim();
    }

    private boolean isPdf(String contentType, String filename) {
        return "application/pdf".equalsIgnoreCase(contentType)
                || filename.endsWith(".pdf");
    }

    private String extractFromPdf(InputStream inputStream) throws IOException {
        try (PDDocument document = PDDocument.load(inputStream)) {
            PDFTextStripper stripper = new PDFTextStripper();
            stripper.setSortByPosition(true);
            String text = stripper.getText(document);
            log.debug("PDF extracted {} characters", text.length());
            return text.trim();
        }
    }

    /**
     * Basic pre-processing: remove excessive whitespace,
     * normalize line endings, strip null bytes.
     */
    public String preprocess(String rawText) {
        if (rawText == null || rawText.isBlank()) return "";

        return rawText
                .replace("\u0000", "")                  // null bytes
                .replaceAll("[ \\t]{3,}", "  ")          // collapse horizontal whitespace
                .replaceAll("(\\r?\\n){4,}", "\n\n\n")   // max 3 consecutive newlines
                .trim();
    }
}
