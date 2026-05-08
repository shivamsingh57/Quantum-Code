# ClaimIQ - Developer Integration Guide

## 🎯 Quick Integration Steps

### For New Team Members

Follow these steps to integrate ClaimIQ into your claim management system:

---

## 1. Backend Integration

### Option A: Maven Dependency (Future Release)

```xml
<dependency>
    <groupId>com.insurance</groupId>
    <artifactId>claimiq-core</artifactId>
    <version>1.0.0</version>
</dependency>
```

### Option B: Direct Service Injection (Current)

```java
@RestController
@RequestMapping("/your-app/claims")
public class YourClaimController {
    
    @Autowired
    private ClaimService claimService;
    
    @PostMapping("/process")
    public ClaimAnalysis processClaim(@RequestParam MultipartFile file) {
        return claimService.processDocument(file);
    }
}
```

---

## 2. Frontend Integration

### Angular Components

Import ClaimIQ components into your Angular application:

```typescript
import { UploadComponent } from '@claimiq/components';
import { ResultsComponent } from '@claimiq/components';
import { ClaimService } from '@claimiq/services';

@NgModule({
  imports: [UploadComponent, ResultsComponent],
  providers: [ClaimService]
})
export class YourModule {}
```

### Usage

```html
<!-- File upload -->
<app-upload (analyzed)="onClaimAnalyzed($event)"></app-upload>

<!-- Results display -->
<app-results 
  [analysis]="currentAnalysis"
  (newClaim)="resetForm()">
</app-results>
```

---

## 3. API Integration

### REST Calls from Your System

#### Process Document
```javascript
// From your backend
const processClaimDocument = async (fileBuffer) => {
  const formData = new FormData();
  formData.append('file', fileBuffer);
  
  const response = await fetch(
    'http://claimiq-service:8080/api/v1/claims/upload',
    {
      method: 'POST',
      body: formData
    }
  );
  
  return response.json();
};
```

#### Batch Processing
```python
# Python example for integration
import requests

claims_folder = './new_claims/'
results = []

for claim_file in os.listdir(claims_folder):
    with open(f'{claims_folder}/{claim_file}', 'rb') as f:
        response = requests.post(
            'http://claimiq-service:8080/api/v1/claims/upload',
            files={'file': f}
        )
        results.append(response.json())

# Process results
for result in results:
    if result['recommendation'] == 'APPROVE':
        approve_claim(result['claimId'])
    elif result['recommendation'] == 'REJECT':
        flag_for_review(result['claimId'])
```

---

## 4. Database Integration

### Connecting Existing Database

Update `application.properties`:

```properties
# PostgreSQL (Production)
spring.datasource.url=jdbc:postgresql://db-host:5432/claimiq
spring.datasource.username=admin
spring.datasource.password=your-password
spring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect

# Or Oracle
spring.datasource.url=jdbc:oracle:thin:@db-host:1521:CLAIMIQ
spring.datasource.driver-class-name=oracle.jdbc.driver.OracleDriver
```

### Schema Integration

ClaimIQ automatically creates the `claims` table. Map your existing data:

```sql
-- Map your claim tables to ClaimIQ schema
CREATE VIEW claimiq_claims AS
SELECT
  id as id,
  claim_number as claim_ref,
  claim_category as claim_type,
  claimant_name as policyholder_name,
  policy_num as policy_number,
  incident_date as incident_date,
  filed_date as filed_date,
  total_amount as claim_amount,
  NULL as risk_score,
  NULL as recommendation,
  'PENDING' as status,
  document_content as document_text,
  NULL as analysis_json,
  0 as anomaly_count,
  created_at as created_at,
  updated_at as updated_at
FROM your_claims_table;
```

---

## 5. AI Model Customization

### Custom Prompts

Edit `AnthropicService.java` to customize the analysis prompt:

```java
private static final String ANALYSIS_PROMPT_TEMPLATE = """
    Your custom prompt here...
    
    Additional instructions:
    - Focus on fraud indicators
    - Include specific policy validation
    - Extract custom fields
    
    DOCUMENT:
    %s
    """;
```

### Fine-tuning Detection Rules

Update `DataValidationService.java` for custom validation:

```java
@Override
public List<Anomaly> validateDates(String incidentDate, String filedDate) {
    List<Anomaly> anomalies = new ArrayList<>();
    
    // Your custom business logic
    if (yourBusinessRule.fails()) {
        anomalies.add(Anomaly.builder()
            .severity("critical")
            .title("Custom Rule Violation")
            .description("Your specific message")
            .build());
    }
    
    return anomalies;
}
```

---

## 6. Authentication Setup

### JWT Integration

Add to `WebConfig.java`:

```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {
    
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf().disable()
            .authorizeRequests()
                .antMatchers("/api/v1/claims/health").permitAll()
                .antMatchers("/api/v1/claims/**").authenticated()
                .and()
            .oauth2ResourceServer()
                .jwt();
        return http.build();
    }
}
```

### API Key Authentication

```java
@Component
public class ApiKeyFilter extends OncePerRequestFilter {
    
    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                   HttpServletResponse response,
                                   FilterChain chain) throws ServletException, IOException {
        String apiKey = request.getHeader("X-API-Key");
        if (isValidKey(apiKey)) {
            chain.doFilter(request, response);
        } else {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        }
    }
    
    private boolean isValidKey(String key) {
        // Implement your validation
        return true;
    }
}
```

---

## 7. Webhook Integration

### Claim Processed Webhook

```java
@Component
public class ClaimProcessedEvent {
    
    @Autowired
    private RestTemplate restTemplate;
    
    @EventListener
    public void onClaimProcessed(ClaimAnalysis analysis) {
        Map<String, Object> payload = Map.of(
            "claimId", analysis.getClaimId(),
            "recommendation", analysis.getRecommendation(),
            "riskScore", analysis.getRiskScore(),
            "timestamp", System.currentTimeMillis()
        );
        
        restTemplate.postForObject(
            "https://your-system/webhooks/claim-processed",
            payload,
            Void.class
        );
    }
}
```

---

## 8. Monitoring & Logging

### Application Monitoring

```properties
# Application metrics
management.endpoints.web.exposure.include=health,metrics,prometheus
management.metrics.export.prometheus.enabled=true

# Logging
logging.level.com.claimiq=DEBUG
logging.level.org.springframework.web=INFO
logging.file.name=logs/claimiq.log
```

### Structured Logging Example

```java
log.info("Claim processed",
    Map.of(
        "claimId", analysis.getClaimId(),
        "processingTime", duration,
        "recommendation", analysis.getRecommendation()
    ));
```

---

## 9. Performance Optimization

### Caching

```java
@Configuration
@EnableCaching
public class CacheConfig {
    
    @Bean
    public CacheManager cacheManager() {
        return new ConcurrentMapCacheManager("claims", "analytics");
    }
}
```

```java
@Service
public class ClaimService {
    
    @Cacheable("claims")
    public ClaimAnalysis getClaimAnalysis(Long id) {
        // Only called on cache miss
        return repository.findById(id);
    }
}
```

### Async Processing

```java
@Service
public class AsyncClaimProcessor {
    
    @Async
    public CompletableFuture<ClaimAnalysis> processDocumentAsync(
            MultipartFile file) {
        ClaimAnalysis analysis = claimService.processDocument(file);
        return CompletableFuture.completedFuture(analysis);
    }
}
```

---

## 10. Testing Integration

### Unit Test Example

```java
@SpringBootTest
class ClaimServiceTest {
    
    @Autowired
    private ClaimService claimService;
    
    @MockBean
    private AnthropicService anthropicService;
    
    @Test
    void testProcessDocument() {
        // Mock AI response
        ClaimAnalysis mockAnalysis = ClaimAnalysis.builder()
            .claimId("CLM-TEST-001")
            .recommendation("APPROVE")
            .build();
        
        when(anthropicService.analyzeClaim(any()))
            .thenReturn(mockAnalysis);
        
        // Test
        MultipartFile testFile = new MockMultipartFile(
            "test.txt",
            "Claim content".getBytes()
        );
        
        ClaimAnalysis result = claimService.processDocument(testFile);
        assertEquals("APPROVE", result.getRecommendation());
    }
}
```

### Integration Test

```java
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
@AutoConfigureMockMvc
class ClaimControllerTest {
    
    @Autowired
    private MockMvc mockMvc;
    
    @Test
    void testUploadEndpoint() throws Exception {
        MockMultipartFile file = new MockMultipartFile(
            "file", "claim.txt",
            "text/plain", "Claim content".getBytes()
        );
        
        mockMvc.perform(
            multipart("/api/v1/claims/upload")
                .file(file)
        )
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.claimId").exists());
    }
}
```

---

## 11. Deployment Checklist

- [ ] API key configured in environment variables
- [ ] Database connection verified
- [ ] CORS origins configured
- [ ] HTTPS/TLS enabled
- [ ] Rate limiting configured
- [ ] Monitoring/logging setup
- [ ] Backup strategy implemented
- [ ] Disaster recovery plan
- [ ] Performance tested under load
- [ ] Security audit completed
- [ ] Documentation updated
- [ ] User training completed

---

## 12. Troubleshooting Common Issues

### Issue: "Anthropic API key not found"

```bash
# Verify key is set
echo $ANTHROPIC_API_KEY

# Or in Windows (PowerShell)
$env:ANTHROPIC_API_KEY
```

### Issue: "CORS error from frontend"

```properties
# Update in application.properties
claimiq.cors.allowed-origins=http://your-frontend-url:4200,http://localhost:4200
```

### Issue: "Database connection failed"

```bash
# Test connection
psql -h db-host -U admin -d claimiq

# Or update JDBC URL
# jdbc:postgresql://your-db-host:5432/your-db-name
```

### Issue: "Request timeout"

```properties
# Increase timeout in application.properties
spring.datasource.hikari.maximum-pool-size=20
server.servlet.session.timeout=30m
```

---

## Support & Resources

- **API Docs:** `http://localhost:8080/swagger-ui.html` (add Springdoc-OpenAPI)
- **GitHub Issues:** File bugs and feature requests
- **Slack Channel:** #claimiq-integration
- **Email:** claimiq@insurance.com

---

**Last Updated:** May 2024  
**Integration Version:** 1.0  
**Compatibility:** Java 17+, Spring Boot 4.0+
