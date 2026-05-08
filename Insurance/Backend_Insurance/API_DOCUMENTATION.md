# ClaimIQ - API Documentation

## Base URL

```
http://localhost:8080/api/v1/claims
```

## Authentication

Currently, no authentication is required (Development mode).

For production, implement JWT or API Key authentication.

---

## Endpoints

### 1. Upload Document for Analysis

**POST** `/upload`

Upload a PDF, TXT, or DOCX file for AI analysis and validation.

**Request:**
```
Content-Type: multipart/form-data

Parameter: file (binary)
```

**Example with cURL:**
```bash
curl -X POST \
  http://localhost:8080/api/v1/claims/upload \
  -F "file=@claim_document.pdf"
```

**Example with JavaScript:**
```javascript
const formData = new FormData();
formData.append('file', fileInput.files[0]);

fetch('/api/v1/claims/upload', {
  method: 'POST',
  body: formData
})
.then(r => r.json())
.then(analysis => console.log(analysis));
```

**Response (200 OK):**
```json
{
  "claimId": "CLM-2024-AUTO-4821",
  "claimType": "Auto",
  "policyholderName": "Robert Harrington",
  "incidentDate": "March 10, 2024",
  "filedDate": "March 15, 2024",
  "claimAmount": "$26,410",
  "policyNumber": "AUTO-8821-XK2094",
  "riskScore": 72,
  "completeness": 94,
  "consistency": 88,
  "fraudRisk": 18,
  "timeliness": 95,
  "recommendation": "APPROVE",
  "executiveSummary": "Clean auto collision claim with comprehensive documentation, timely police report filing, and complete medical records.",
  "adjusterNotes": "1. Verify repair estimate with authorized dealer. 2. Review medical records for consistency with injury timeline. 3. Cross-check rental car charges.",
  "anomalies": [],
  "fields": {
    "Claim Type": "Automobile Accident",
    "Incident Date": "March 10, 2024",
    "Filed Date": "March 15, 2024",
    "Claim Amount": "$26,410",
    "Policy Number": "AUTO-8821-XK2094",
    "Policyholder": "Robert Harrington",
    "Coverage Type": "Comprehensive & Collision",
    "Deductible": "$500"
  }
}
```

**Error Responses:**
- `400 Bad Request`: File is empty or invalid format
- `413 Payload Too Large`: File exceeds 20 MB
- `500 Internal Server Error`: Backend processing error

---

### 2. Analyze Raw Text

**POST** `/analyze-text`

Submit raw claim text (pasted from email, document, etc.) for analysis.

**Request:**
```json
{
  "text": "INSURANCE CLAIM DOCUMENT\n...\nClaim Reference: CLM-2024-AUTO-4821\n..."
}
```

**Example:**
```javascript
fetch('/api/v1/claims/analyze-text', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    text: document.getElementById('claimText').value
  })
})
.then(r => r.json())
.then(analysis => displayResults(analysis));
```

**Response (200 OK):**
Same as `/upload` endpoint

**Error Responses:**
- `400 Bad Request`: Text is empty or blank
- `500 Internal Server Error`: AI analysis failed

---

### 3. List All Claims

**GET** `/`

Retrieve list of all processed claims with optional filtering.

**Query Parameters:**
| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| status | string | Filter by status (PENDING, APPROVED, REJECTED, UNDER_REVIEW) | `?status=PENDING` |
| type | string | Filter by claim type (Auto, Home, Health, Life, Other) | `?type=Auto` |

**Examples:**
```bash
# All claims
GET /api/v1/claims

# Approved auto claims
GET /api/v1/claims?status=APPROVED&type=Auto

# Pending review
GET /api/v1/claims?status=UNDER_REVIEW
```

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "claimRef": "CLM-2024-AUTO-4821",
    "claimType": "Auto",
    "policyholderName": "Robert Harrington",
    "claimAmount": "$26,410",
    "status": "PENDING",
    "riskScore": 72,
    "anomalyCount": 0,
    "recommendation": "APPROVE",
    "createdAt": "2024-03-15 14:32:00"
  },
  {
    "id": 2,
    "claimRef": "CLM-2024-HOME-3310",
    "claimType": "Home",
    "policyholderName": "Patricia Chen",
    "claimAmount": "$18,100",
    "status": "UNDER_REVIEW",
    "riskScore": 45,
    "anomalyCount": 1,
    "recommendation": "REVIEW",
    "createdAt": "2024-02-28 09:15:00"
  }
]
```

---

### 4. Get Claim Details

**GET** `/{id}`

Retrieve full analysis for a specific claim by database ID.

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | integer | Database ID of the claim |

**Example:**
```bash
GET /api/v1/claims/1
```

**Response (200 OK):**
```json
{
  "claimId": "CLM-2024-AUTO-4821",
  "claimType": "Auto",
  "policyholderName": "Robert Harrington",
  "incidentDate": "March 10, 2024",
  "filedDate": "March 15, 2024",
  "claimAmount": "$26,410",
  "policyNumber": "AUTO-8821-XK2094",
  "riskScore": 72,
  "completeness": 94,
  "consistency": 88,
  "fraudRisk": 18,
  "timeliness": 95,
  "recommendation": "APPROVE",
  "executiveSummary": "...",
  "adjusterNotes": "...",
  "anomalies": [],
  "fields": { ... }
}
```

**Error Responses:**
- `404 Not Found`: Claim ID does not exist
- `500 Internal Server Error`: Failed to retrieve analysis

---

### 5. Update Claim Status

**PATCH** `/{id}/status`

Update the status and notes of a processed claim (adjuster decision).

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | integer | Database ID of the claim |

**Request Body:**
```json
{
  "status": "APPROVED",
  "adjusterComment": "Verified with policy records and approved for settlement"
}
```

**Status Values:** `PENDING`, `APPROVED`, `REJECTED`, `UNDER_REVIEW`

**Example:**
```javascript
fetch('/api/v1/claims/1/status', {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    status: 'APPROVED',
    adjusterComment: 'Cleared for payment processing'
  })
})
.then(r => r.json())
.then(updated => console.log('Updated:', updated));
```

**Response (200 OK):**
```json
{
  "id": 1,
  "claimRef": "CLM-2024-AUTO-4821",
  "claimType": "Auto",
  "policyholderName": "Robert Harrington",
  "claimAmount": "$26,410",
  "status": "APPROVED",
  "riskScore": 72,
  "anomalyCount": 0,
  "recommendation": "APPROVE",
  "createdAt": "2024-03-15 14:32:00"
}
```

**Error Responses:**
- `400 Bad Request`: Invalid status value
- `404 Not Found`: Claim ID does not exist

---

### 6. Delete Claim

**DELETE** `/{id}`

Remove a claim from the system (for testing/cleanup).

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | integer | Database ID of the claim |

**Example:**
```bash
curl -X DELETE http://localhost:8080/api/v1/claims/1
```

**Response (204 No Content):**
Returns empty body with success status.

**Error Responses:**
- `404 Not Found`: Claim ID does not exist
- `500 Internal Server Error`: Deletion failed

---

### 7. Analytics Summary

**GET** `/analytics/summary`

Get aggregated analytics and KPI data for dashboard.

**Example:**
```bash
GET /api/v1/claims/analytics/summary
```

**Response (200 OK):**
```json
{
  "totalProcessed": 42,
  "pendingCount": 8,
  "approvedCount": 28,
  "rejectedCount": 2,
  "reviewCount": 4,
  "flaggedCount": 6,
  "averageRiskScore": 54.3,
  "byType": {
    "Auto": 18,
    "Home": 12,
    "Health": 7,
    "Life": 3,
    "Other": 2
  }
}
```

---

### 8. Health Check

**GET** `/health`

Simple health/status check endpoint.

**Example:**
```bash
GET /api/v1/claims/health
```

**Response (200 OK):**
```json
{
  "status": "UP",
  "service": "ClaimIQ API"
}
```

---

## Response Models

### ClaimAnalysis
```typescript
interface ClaimAnalysis {
  claimId: string;              // e.g., "CLM-2024-AUTO-4821"
  claimType: string;            // "Auto" | "Home" | "Health" | "Life" | "Other"
  policyholderName: string;     // Full name
  incidentDate: string;         // Date of incident
  filedDate: string;            // Date claim was filed
  claimAmount: string;          // Formatted amount (e.g., "$26,410")
  policyNumber: string;         // Policy identifier
  riskScore: number;            // 0-100 (higher = less risky)
  completeness: number;         // % of required fields present
  consistency: number;          // % consistency between data points
  fraudRisk: number;            // 0-100 (higher = more suspicious)
  timeliness: number;           // 0-100 (delay assessment)
  recommendation: string;       // "APPROVE" | "REVIEW" | "REJECT"
  executiveSummary: string;     // 2-3 sentence summary
  adjusterNotes: string;        // Actionable recommendations
  anomalies: Anomaly[];         // Detected issues
  fields: Record<string, string>; // Extracted key-value pairs
}

interface Anomaly {
  severity: string;             // "critical" | "warning" | "info"
  title: string;               // Short issue title
  description: string;         // 1-2 sentence explanation
}

interface ClaimSummary {
  id: number;                  // Database ID
  claimRef: string;            // Claim reference ID
  claimType: string;           // Claim type
  policyholderName: string;    // Policyholder name
  claimAmount: string;         // Claim amount
  status: string;              // Current status
  riskScore: number;           // Risk score
  anomalyCount: number;        // Number of anomalies
  recommendation: string;      // AI recommendation
  createdAt: string;           // Creation timestamp
}

interface AnalyticsSummary {
  totalProcessed: number;
  pendingCount: number;
  approvedCount: number;
  rejectedCount: number;
  reviewCount: number;
  flaggedCount: number;
  averageRiskScore: number;
  byType: Record<string, number>;
}
```

---

## Error Codes & Meanings

| Code | Message | Solution |
|------|---------|----------|
| 400 | Bad Request | Check request format and required parameters |
| 404 | Not Found | Verify resource ID exists |
| 413 | Payload Too Large | File exceeds 20 MB limit |
| 500 | Internal Server Error | Check backend logs; verify Anthropic API key |
| 503 | Service Unavailable | Backend/Anthropic service is down |

---

## Rate Limiting

Default: 50 requests per minute per IP

(Configure in `WebConfig` for higher limits in production)

---

## Example Workflows

### 1. Simple Upload & Get Status

```javascript
// 1. Upload document
const formData = new FormData();
formData.append('file', document.getElementById('fileInput').files[0]);

const uploadResponse = await fetch('/api/v1/claims/upload', {
  method: 'POST',
  body: formData
});

const analysis = await uploadResponse.json();
console.log('Claim ID:', analysis.claimId);
console.log('Risk Score:', analysis.riskScore);
console.log('Recommendation:', analysis.recommendation);
```

### 2. Filter & Update Claims

```javascript
// 1. Get pending auto claims
const response = await fetch('/api/v1/claims?status=PENDING&type=Auto');
const claims = await response.json();

// 2. For each claim, update status
for (const claim of claims) {
  await fetch(`/api/v1/claims/${claim.id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      status: 'APPROVED',
      adjusterComment: 'Auto-approved by system'
    })
  });
}
```

### 3. Get Analytics for Dashboard

```javascript
// Refresh dashboard every 30 seconds
setInterval(async () => {
  const analytics = await fetch('/api/v1/claims/analytics/summary')
    .then(r => r.json());
  
  document.getElementById('totalCount').textContent = analytics.totalProcessed;
  document.getElementById('approvedCount').textContent = analytics.approvedCount;
  document.getElementById('avgRisk').textContent = analytics.averageRiskScore.toFixed(1);
}, 30000);
```

---

## Integration Checklist

- [ ] Anthropic API key configured
- [ ] Backend running on port 8080
- [ ] Frontend running on port 4200
- [ ] CORS configured for frontend URL
- [ ] Database (H2 or PostgreSQL) initialized
- [ ] File upload directory has write permissions
- [ ] API health check passes
- [ ] Sample claim processed successfully

---

**API Version:** 1.0  
**Last Updated:** May 2024
