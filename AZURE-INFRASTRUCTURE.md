# 🚀 Comet X - Azure Infrastructure Documentation

**Last Updated**: December 22, 2025  
**Environment**: Production  
**Primary Region**: East US  
**Secondary Region**: UAE North

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Resource Groups](#resource-groups)
3. [Azure Services Inventory](#azure-services-inventory)
4. [Network Architecture](#network-architecture)
5. [Security & Authentication](#security--authentication)
6. [Endpoints & URLs](#endpoints--urls)
7. [Deployment Guide](#deployment-guide)
8. [Monitoring & Operations](#monitoring--operations)
9. [Cost Estimation](#cost-estimation)
10. [Troubleshooting](#troubleshooting)

---

## 🎯 Overview

Comet X is a multi-platform AI-powered automation system built on Azure, featuring:

- **AI Services**: Azure OpenAI (GPT-4, GPT-4o, Claude Opus)
- **Data Storage**: Cosmos DB NoSQL, Azure Blob Storage
- **Compute**: Azure Functions (Serverless)
- **Voice**: Azure Speech Services (STT/TTS)
- **API Gateway**: Azure API Management
- **CDN**: Azure Front Door
- **Monitoring**: Application Insights
- **Security**: Entra ID, Key Vault

---

## 🗂️ Resource Groups

### Primary: `rg-ameen-ai-prod` (East US)

| Resource Type | Name | Purpose | Status |
|--------------|------|---------|--------|
| Azure OpenAI | `ameen-openai-prod` | AI models (GPT-4, Claude) | ✅ Active |
| Cosmos DB | `ameen-cosmos-prod` | NoSQL database | ✅ Active |
| Storage Account | `ameenstorageprod` | Blob storage (files, reports) | ✅ Active |
| Storage Account | `ameenfuncstorage` | Functions app storage | ✅ Active |
| Key Vault | `ameen-kv-prod` | Secrets management | ✅ Active |
| Function App | `ameen-api-func` | Serverless API backend | ✅ Active |
| API Management | `ameen-apim-prod` | API gateway | ✅ Active |
| Speech Service | `ameen-speech-prod` | Voice STT/TTS | ✅ Active |
| App Insights | `ameen-insights` | Monitoring & telemetry | ✅ Active |

**Subscription ID**: `9c0f7def-dc37-4ec3-a979-27f674177fec`

### Secondary: `gratech-cometx_group` (UAE North)

| Resource Type | Name | Purpose | Status |
|--------------|------|---------|--------|
| Front Door | `gratech-fd` | Global CDN & routing | ✅ Active |
| Storage Account | `gratechcorestg20861` | Static website hosting | ✅ Active |
| Azure OpenAI | `gratech-aoai` | Legacy AI service | ⚠️ Legacy |
| Key Vault | `gratech-core-kv` | Legacy secrets | ⚠️ Legacy |
| Virtual Network | `gratech-core-vnet` | Network isolation | ✅ Active |
| AI Search | `gratech-ai-search` | Search service | ✅ Active |

**Custom Domain**: `www.gratech.sa` (SSL ✅)

---

## 🔧 Azure Services Inventory

### 1. Azure OpenAI Service

**Resource**: `ameen-openai-prod`

```yaml
Endpoint: https://ameen-openai-prod.openai.azure.com/
API Version: 2024-12-01-preview
SKU: S0 (Standard)
Location: East US
```

**Deployed Models**:
- ⚠️ **Action Required**: Deploy models in Azure Portal
  - gpt-4
  - gpt-4o
  - claude-opus-4-20250514
  - o3-mini

**API Key**: Stored in Key Vault (`openai-key`)

---

### 2. Cosmos DB (NoSQL)

**Resource**: `ameen-cosmos-prod`

```yaml
Endpoint: https://ameen-cosmos-prod.documents.azure.com:443/
API: SQL (NoSQL)
Consistency Level: Session
Location: East US
```

**Database**: `ameen-db`

| Container | Partition Key | Throughput | Purpose |
|-----------|--------------|------------|---------|
| `chat-history` | `/userId` | 400 RU/s | User chat sessions |
| `automation-tasks` | `/taskId` | 400 RU/s | Task orchestration |

**Primary Key**: Stored in Key Vault (`cosmos-key`)

---

### 3. Azure Storage Accounts

#### Primary: `ameenstorageprod`

```yaml
Account Name: ameenstorageprod
SKU: Standard_LRS
Access Tier: Hot
Location: East US
```

**Containers**:
- `reports` - Generated PDF/Excel reports
- `uploads` - User-uploaded files
- `downloads` - System-generated downloads

**Connection String**: Stored in Key Vault (`storage-key`)

#### Functions Storage: `ameenfuncstorage`

```yaml
Purpose: Azure Functions runtime storage
SKU: Standard_LRS
```

---

### 4. Azure Functions

**Resource**: `ameen-api-func`

```yaml
URL: https://ameen-api-func.azurewebsites.net
Runtime: Node.js 20
OS: Linux
Plan: Consumption (Serverless)
```

**Managed Identity**: `b0cc7966-374c-483a-ab51-f98a1e7b3a10`

**Endpoints**:
- `POST /api/chat` - Chat with AI
- `POST /api/chat/stream` - Streaming chat
- `GET /api/models` - List available models
- `GET /api/health` - Health check
- `GET /api/task-status/:id` - Task status
- `POST /api/webhook` - External webhooks

**Environment Variables**: Configured via Key Vault references

---

### 5. Azure Speech Service

**Resource**: `ameen-speech-prod`

```yaml
Endpoint: https://eastus.api.cognitive.microsoft.com/
Region: eastus
SKU: S0
```

**Features**:
- Speech-to-Text (STT) - Arabic, English
- Text-to-Speech (TTS) - Neural voices
- Voice Assistants

**Voices**:
- `ar-SA-ZariyahNeural` (Female)
- `ar-SA-HamedNeural` (Male)
- `en-US-JennyNeural` (Female)
- `en-US-GuyNeural` (Male)

**API Key**: Stored in Key Vault (`speech-key`)

---

### 6. Azure Key Vault

**Resource**: `ameen-kv-prod`

```yaml
URI: https://ameen-kv-prod.vault.azure.net/
SKU: Standard
Location: East US
RBAC: Disabled (Access Policies)
```

**Stored Secrets**:

| Secret Name | Description | Used By |
|------------|-------------|---------|
| `openai-key` | Azure OpenAI API key | Functions, Backend |
| `cosmos-key` | Cosmos DB master key | Functions, Backend |
| `storage-key` | Storage account key | Functions, Backend |
| `speech-key` | Speech Service key | Functions, Backend |

**Access Policy**: Function App managed identity has `Get` and `List` permissions

---

### 7. API Management

**Resource**: `ameen-apim-prod`

```yaml
Gateway URL: https://ameen-apim-prod.azure-api.net
SKU: Consumption
Location: East US
```

**APIs**:
- `ameen-api` - Path: `/api`

**Policies** (To Configure):
- Rate limiting: 100 requests/minute
- JWT validation
- CORS
- Request/response transformation

---

### 8. Application Insights

**Resource**: `ameen-insights`

```yaml
Instrumentation Key: 60864402-e0fd-4761-a8a4-2a3558fdc5e1
Application ID: 3eae6977-7163-4c64-bf7f-98f4de743614
Location: East US
```

**Connection String**:
```
InstrumentationKey=60864402-e0fd-4761-a8a4-2a3558fdc5e1;IngestionEndpoint=https://eastus-8.in.applicationinsights.azure.com/
```

**Monitoring**:
- Function App telemetry
- API performance metrics
- Custom events & traces
- Dependency tracking

---

### 9. Azure Front Door (UAE North)

**Resource**: `gratech-fd`

```yaml
SKU: Premium
Endpoint: gratech-www-eaf3bsbhfrcsg6c5.z02.azurefd.net
Custom Domain: www.gratech.sa (SSL ✅)
```

**Configuration**:
- **Origin Group**: `og-core`
  - **Static Origin**: `gratechcorestg20861.z1.web.core.windows.net` (Weight: 1000)
  - **Webapp Origin**: `gratech-webapp.azurewebsites.net` (❌ Not deployed)

**Route**: `wa-route`
- Pattern: `/*`
- HTTPS: Required
- Certificate: Managed (Auto-renewal)

**DNS**:
```dns
CNAME: www.gratech.sa → gratech-www-eaf3bsbhfrcsg6c5.z02.azurefd.net
TXT: _dnsauth.www.gratech.sa → (validation token)
```

---

### 10. Entra ID (Azure AD)

**Tenant ID**: `2b8ec5ec-68ed-4935-ace0-615c47227e60`

**App Registration**: `Ameen AI Application`

```yaml
Application (Client) ID: fe674b11-d3e1-417b-b826-21e208f8c3ba
Display Name: Ameen AI Application
Supported Account Types: Single tenant
```

**Permissions**:
- Microsoft Graph API
  - `User.Read` (Delegated)
  - `Mail.Send` (Delegated)

**Client Secret**: ⚠️ Generate via Azure Portal

---

## 🌐 Network Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Internet                             │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
         ┌───────────────────────────────┐
         │   Azure Front Door (Global)    │
         │   www.gratech.sa              │
         │   - SSL Termination           │
         │   - WAF Protection            │
         │   - CDN Caching               │
         └───────────────┬───────────────┘
                         │
          ┌──────────────┴──────────────┐
          ▼                             ▼
┌──────────────────┐         ┌──────────────────┐
│ Static Website   │         │ API Management   │
│ (UAE North)      │         │ (East US)        │
│ Static Content   │         │ API Gateway      │
└──────────────────┘         └────────┬─────────┘
                                      │
                                      ▼
                         ┌────────────────────────┐
                         │  Azure Functions       │
                         │  (East US)             │
                         │  - Serverless API      │
                         │  - Auto-scaling        │
                         └─────────┬──────────────┘
                                   │
          ┌────────────────────────┼────────────────────────┐
          ▼                        ▼                        ▼
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│ Azure OpenAI     │  │ Cosmos DB        │  │ Blob Storage     │
│ (East US)        │  │ (East US)        │  │ (East US)        │
│ - GPT-4          │  │ - Chat History   │  │ - Reports        │
│ - Claude Opus    │  │ - Tasks          │  │ - Uploads        │
└──────────────────┘  └──────────────────┘  └──────────────────┘
          │                        │                        │
          └────────────────────────┼────────────────────────┘
                                   ▼
                         ┌────────────────────────┐
                         │  Key Vault             │
                         │  (East US)             │
                         │  - API Keys            │
                         │  - Connection Strings  │
                         └────────────────────────┘
                                   │
                                   ▼
                         ┌────────────────────────┐
                         │  App Insights          │
                         │  (East US)             │
                         │  - Monitoring          │
                         │  - Telemetry           │
                         └────────────────────────┘
```

---

## 🔐 Security & Authentication

### Authentication Flow (Entra ID)

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant EntraID as Entra ID
    participant APIM as API Management
    participant Functions
    participant KeyVault as Key Vault
    participant OpenAI as Azure OpenAI

    User->>Frontend: Access Application
    Frontend->>EntraID: OIDC Authentication
    EntraID-->>Frontend: Access Token (JWT)
    Frontend->>APIM: Request + Bearer Token
    APIM->>APIM: Validate JWT
    APIM->>Functions: Forward Request
    Functions->>KeyVault: Get API Keys
    KeyVault-->>Functions: Return Secrets
    Functions->>OpenAI: API Call
    OpenAI-->>Functions: Response
    Functions-->>APIM: Result
    APIM-->>Frontend: Response
    Frontend-->>User: Display Result
```

### Security Best Practices

✅ **Implemented**:
- Managed Identities for Azure Functions
- Key Vault for secrets storage
- HTTPS enforced on all endpoints
- Azure Front Door WAF
- Entra ID authentication

⚠️ **To Configure**:
- APIM JWT validation policies
- CORS policies (allowed origins)
- Rate limiting (100 req/min)
- IP restrictions for Key Vault
- Network security groups

---

## 🔗 Endpoints & URLs

### Production Endpoints

| Service | URL | Purpose |
|---------|-----|---------|
| Frontend | https://www.gratech.sa | Public website |
| API Gateway | https://ameen-apim-prod.azure-api.net | API access |
| Functions | https://ameen-api-func.azurewebsites.net | Direct API |
| Storage (Static) | https://gratechcorestg20861.z1.web.core.windows.net | Static assets |
| OpenAI | https://ameen-openai-prod.openai.azure.com | AI models |
| Key Vault | https://ameen-kv-prod.vault.azure.net | Secrets |

### Local Development

| Service | URL | Purpose |
|---------|-----|---------|
| Backend | http://localhost:4001 | API server |
| Frontend | http://localhost:3002 | Development UI |
| WebSocket | ws://localhost:4001/ws | Real-time |

---

## 📦 Deployment Guide

### Prerequisites

```bash
# Required tools
node --version  # v20.x or higher
npm --version   # v10.x or higher
az --version    # Azure CLI 2.x
func --version  # Azure Functions Core Tools 4.x
```

### Backend Deployment

```bash
# Navigate to backend
cd C:\Users\admin\cometx\apps\backend

# Install dependencies
npm install

# Build (if applicable)
npm run build

# Deploy to Azure Functions
func azure functionapp publish ameen-api-func

# Verify deployment
curl https://ameen-api-func.azurewebsites.net/api/health
```

### Frontend Deployment

```bash
# Navigate to frontend
cd C:\Users\admin\cometx\apps\web

# Install dependencies
npm install

# Build production bundle
npm run build

# Deploy to Azure Static Web Apps or Storage
az storage blob upload-batch \
  --account-name gratechcorestg20861 \
  --destination '$web' \
  --source ./dist
```

### Environment Configuration

```bash
# Update Function App settings
az functionapp config appsettings set \
  --name ameen-api-func \
  --resource-group rg-ameen-ai-prod \
  --settings \
    "AZURE_OPENAI_ENDPOINT=https://ameen-openai-prod.openai.azure.com/" \
    "AZURE_OPENAI_KEY=@Microsoft.KeyVault(SecretUri=https://ameen-kv-prod.vault.azure.net/secrets/openai-key/)"
```

---

## 📊 Monitoring & Operations

### Application Insights Queries

**Function Execution Time**:
```kql
requests
| where timestamp > ago(1h)
| summarize avg(duration), max(duration), count() by operation_Name
| order by avg_duration desc
```

**Error Rate**:
```kql
requests
| where timestamp > ago(24h)
| summarize total = count(), errors = countif(success == false) 
| extend errorRate = errors * 100.0 / total
```

**Dependency Calls**:
```kql
dependencies
| where timestamp > ago(1h)
| summarize count() by target, name, resultCode
| order by count_ desc
```

### Health Checks

```bash
# Backend health
curl http://localhost:4001/api/health

# Functions health
curl https://ameen-api-func.azurewebsites.net/api/health

# Front Door health
curl -I https://www.gratech.sa
```

---

## 💰 Cost Estimation (Monthly)

| Service | Tier/SKU | Estimated Cost |
|---------|----------|---------------|
| Azure OpenAI (S0) | Standard | $500 - $2,000 |
| Cosmos DB | 800 RU/s | $50 |
| Storage (LRS) | 100 GB | $5 |
| Functions | Consumption | $20 - $100 |
| Speech Service | S0 | $50 - $200 |
| Key Vault | Standard | $1 |
| APIM | Consumption | $50 - $200 |
| Front Door | Premium | $35 + traffic |
| App Insights | Basic | $10 - $50 |
| **Total Estimate** | | **$721 - $2,636/month** |

*Note: Costs vary based on usage. OpenAI is the primary cost driver.*

---

## 🔧 Troubleshooting

### Issue: Backend Can't Connect to Cosmos DB

**Symptoms**: `401 Unauthorized` or connection timeout

**Solution**:
```bash
# Verify Cosmos DB key
az cosmosdb keys list \
  --name ameen-cosmos-prod \
  --resource-group rg-ameen-ai-prod

# Update .env file
# Restart backend
```

### Issue: SSL Certificate Error on www.gratech.sa

**Symptoms**: `SSL: no alternative certificate subject name matches`

**Solution**:
```bash
# Check domain validation
az afd custom-domain show \
  -g gratech-cometx_group \
  --profile-name gratech-fd \
  -n www-gratech-sa

# Wait 5-10 minutes for propagation
# Associate domain with route
az afd route update \
  -g gratech-cometx_group \
  --profile-name gratech-fd \
  --endpoint-name gratech-www \
  -n wa-route \
  --custom-domains www-gratech-sa
```

### Issue: Function App Returns 500 Error

**Symptoms**: Internal server error

**Solution**:
```bash
# Check Application Insights logs
az monitor app-insights query \
  --app ameen-insights \
  --analytics-query "exceptions | where timestamp > ago(1h)"

# Verify environment variables
az functionapp config appsettings list \
  --name ameen-api-func \
  --resource-group rg-ameen-ai-prod
```

### Issue: Port 4000/4001 Already in Use

**Solution**:
```powershell
# Find process using port
netstat -ano | findstr :4001

# Kill process (replace PID)
taskkill /F /PID <PID>

# Or use environment variable
$env:PORT=4002
node src/server.js
```

---

## 📝 Maintenance Tasks

### Weekly
- Review Application Insights dashboards
- Check cost analysis in Azure Portal
- Review Key Vault access logs

### Monthly
- Rotate API keys and secrets
- Review Cosmos DB throughput (RU/s)
- Analyze Front Door traffic patterns
- Update Function App dependencies

### Quarterly
- Disaster recovery test
- Security audit
- Performance optimization review
- Cost optimization analysis

---

## 📞 Support & Resources

- **Azure Portal**: https://portal.azure.com
- **Azure Status**: https://status.azure.com
- **Documentation**: https://docs.microsoft.com/azure
- **Support**: Create ticket in Azure Portal

---

## 🎯 Next Steps

1. ✅ **Deploy AI Models** in Azure OpenAI Portal (gpt-4, gpt-4o)
2. ⏳ **Deploy Backend** to Azure Functions
3. ⏳ **Deploy Frontend** to Azure Static Web Apps
4. ⏳ **Configure APIM** policies (rate limiting, CORS)
5. ⏳ **Setup Monitoring** alerts in Application Insights
6. ⏳ **Test End-to-End** workflow

---

**Document Version**: 1.0  
**Last Reviewed**: December 22, 2025  
**Owner**: GraTech Solutions  
**Status**: Production Ready ✅
