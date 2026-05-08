# ClaimIQ - Quick Reference Guide

## 🚀 Quick Commands

### Start Application

```bash
# Set API Key
export ANTHROPIC_API_KEY="sk-ant-..."

# Terminal 1: Backend (port 8080)
cd Quantum-Code
mvn clean spring-boot:run

# Terminal 2: Frontend (port 4200)
cd Quantum-Code
npm install
npm start

# Terminal 3: Browser
open http://localhost:4200
```

### Stop Application
```bash
# Press Ctrl+C in both terminals
```

### Database

```bash
# H2 Console (dev only)
http://localhost:8080/h2-console
# JDBC URL: jdbc:h2:mem:claimiqdb

# Reset database
# Edit pom.xml: spring.jpa.hibernate.ddl-auto=create-drop
# Restart backend
```

---

## 🌐 Key URLs

### Frontend
```
Homepage:          http://localhost:4200
Upload Claims:     http://localhost:4200?tab=upload
Demo Claims:       http://localhost:4200?tab=demo
Dashboard:         http://localhost:4200/dashboard
```

### Backend APIs
```
Base URL:          http://localhost:8080/api/v1/claims
Upload:            POST   /upload
Analyze Text:      POST   /analyze-text
List Claims:       GET    /
Get Claim:         GET    /{id}
Update Status:     PATCH  /{id}/status
Delete Claim:      DELETE /{id}
Analytics:         GET    /analytics/summary
Health Check:      GET    /health
```

### Development Tools
```
H2 Database:       http://localhost:8080/h2-console
Maven:             http://localhost:8080 (check running)
```

---

## 📋 Common cURL Commands

### 1. Upload Document
```bash
curl -X POST http://localhost:8080/api/v1/claims/upload \
  -F "file=@claim.pdf"
```

### 2. Analyze Text
```bash
curl -X POST http://localhost:8080/api/v1/claims/analyze-text \
  -H "Content-Type: application/json" \
  -d '{"text":"INSURANCE CLAIM...\nClaim ID: CLM-2024-001"}'
```

### 3. List Claims
```bash
# All claims
curl http://localhost:8080/api/v1/claims

# Pending auto claims
curl "http://localhost:8080/api/v1/claims?status=PENDING&type=Auto"
```

### 4. Get Claim Details
```bash
curl http://localhost:8080/api/v1/claims/1
```

### 5. Update Status
```bash
curl -X PATCH http://localhost:8080/api/v1/claims/1/status \
  -H "Content-Type: application/json" \
  -d '{"status":"APPROVED","adjusterComment":"Verified"}'
```

### 6. Get Analytics
```bash
curl http://localhost:8080/api/v1/claims/analytics/summary
```

### 7. Health Check
```bash
curl http://localhost:8080/api/v1/claims/health
```

---

## 📁 Project Structure Quick Reference

```
Quantum-Code/
├── Backend         src/main/java/com/insurance/claimiq/
├── Frontend        src/
├── Config          application.properties, angular.json
├── Build           pom.xml, package.json
└── Docs            README.md, SETUP_GUIDE.md, etc.
```

---

## 🔧 Configuration Quick Reference

### Backend (application.properties)
```properties
server.port=8080
anthropic.api.key=${ANTHROPIC_API_KEY}
anthropic.model=claude-sonnet-4-20250514
spring.servlet.multipart.max-file-size=20MB
claimiq.cors.allowed-origins=http://localhost:4200
```

### Frontend (proxy.conf.json)
```json
{
  "/api": {
    "target": "http://localhost:8080",
    "secure": false,
    "changeOrigin": true
  }
}
```

---

## 🧪 Testing Commands

```bash
# Backend unit tests
mvn test

# Frontend unit tests
ng test

# End-to-end tests
ng e2e

# Build for production
mvn clean package
ng build --configuration production
```

---

## 🐛 Debug/Troubleshooting Commands

```bash
# Check Java version
java -version

# Check Node version
node -v
npm -v

# Check if ports are in use
lsof -i :8080
lsof -i :4200

# View backend logs
tail -f logs/claimiq.log

# View frontend logs
# Browser DevTools: F12 → Console tab

# Test backend connectivity
curl http://localhost:8080/api/v1/claims/health

# Test API key
echo $ANTHROPIC_API_KEY
```

---

## 📊 API Response Examples

### Success Response
```json
{
  "claimId": "CLM-2024-AUTO-4821",
  "claimType": "Auto",
  "policyholderName": "Robert Harrington",
  "riskScore": 72,
  "recommendation": "APPROVE",
  "anomalies": []
}
```

### Error Response
```json
{
  "error": "File exceeds maximum upload size of 20MB"
}
```

### Analytics Response
```json
{
  "totalProcessed": 42,
  "approvedCount": 28,
  "rejectedCount": 2,
  "averageRiskScore": 54.3,
  "byType": {
    "Auto": 18,
    "Home": 12
  }
}
```

---

## 🎮 Demo Scenarios

Access via: **http://localhost:4200** → **Demo Claims** tab

1. **🚗 Auto Accident**
   - Clean, legitimate claim
   - Expected: ✅ APPROVE

2. **🏠 Home Damage**
   - Contains discrepancy
   - Expected: 🔍 REVIEW

3. **🚨 Fraud Scenario**
   - Multiple red flags
   - Expected: 🚫 REJECT

---

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| `README.md` | Project overview |
| `SETUP_GUIDE.md` | Detailed setup |
| `API_DOCUMENTATION.md` | API reference |
| `INTEGRATION_GUIDE.md` | Integration examples |
| `IMPLEMENTATION_SUMMARY.md` | What was built |
| This file | Quick reference |

---

## 🔌 Integration Checklist

- [ ] Anthropic API key obtained
- [ ] Backend running on port 8080
- [ ] Frontend running on port 4200
- [ ] CORS configured
- [ ] Database initialized
- [ ] Demo claim uploads working
- [ ] Analytics dashboard loading
- [ ] API endpoints responding

---

## 💡 Quick Tips

### Performance
- Use high-quality PDFs (300+ DPI)
- Keep text < 20KB for faster processing
- Use pagination for large claim lists

### Best Practices
- Always set ANTHROPIC_API_KEY before starting
- Keep terminal windows organized
- Use separate terminals for backend/frontend
- Monitor browser console for errors

### Debug Mode
- Backend: Check logs in `logs/` folder
- Frontend: Open DevTools (F12)
- Database: Access H2 at `/h2-console`

---

## 🚀 Production Deployment

### Pre-deployment
1. Update API key to production key
2. Switch database to PostgreSQL
3. Enable authentication
4. Configure HTTPS/TLS
5. Set up monitoring

### Deploy
```bash
# Build
mvn clean package
ng build --configuration production

# Deploy backend (Docker)
docker build -t claimiq-backend:1.0 .
docker push your-registry/claimiq-backend:1.0

# Deploy frontend (S3 + CloudFront or similar)
aws s3 sync dist/ s3://your-bucket/
```

---

## 📞 Troubleshooting Quick Reference

| Problem | Solution |
|---------|----------|
| Backend won't start | Check Java 17+, port 8080, API key |
| Frontend blank | Check backend running, CORS, logs |
| API calls fail | Verify URL, check CORS, monitor logs |
| DB connection error | Check PostgreSQL, update URL |
| Slow processing | Check PDF quality, increase timeout |

---

## 🎓 Key Concepts

**Claim Analysis** = Document → Text Extraction → AI Analysis → Validation → Scoring

**Risk Score** = 0-100 (higher is riskier)

**Recommendation** = APPROVE | REVIEW | REJECT

**Anomaly** = Issue or inconsistency detected

**Fraud Risk** = 0-100 (higher is more suspicious)

---

## ✨ Version Info

**ClaimIQ Version:** 1.0.0  
**Java:** 17+  
**Spring Boot:** 4.0.6  
**Angular:** 17.3  
**Node:** 18+  

---

**Last Updated:** May 2024  
**Status:** ✅ Production Ready
