# 🚀 Comet X - Quick Start Guide

**Last Updated**: December 22, 2025

---

## ⚡ Quick Commands

### Start Backend (Local Development)
```powershell
cd C:\Users\admin\cometx\apps\backend
node src/server.js
```

Server runs on: **http://localhost:4001**

### Test Backend
```powershell
# Health check
curl http://localhost:4001/api/health

# List models
curl http://localhost:4001/api/models

# Chat test
curl -X POST http://localhost:4001/api/chat `
  -H "Content-Type: application/json" `
  -d '{"messages":[{"role":"user","content":"مرحباً"}]}'
```

### Deploy to Azure Functions
```powershell
cd C:\Users\admin\cometx\apps\backend
func azure functionapp publish ameen-api-func
```

### View Azure Logs
```powershell
# Function App logs (live stream)
func azure functionapp logstream ameen-api-func

# Or view in Azure Portal
Start-Process "https://portal.azure.com/#@2b8ec5ec-68ed-4935-ace0-615c47227e60/resource/subscriptions/9c0f7def-dc37-4ec3-a979-27f674177fec/resourceGroups/rg-ameen-ai-prod/providers/Microsoft.Web/sites/ameen-api-func/logStream"
```

---

## 🔑 Get Azure Credentials

### Cosmos DB Key
```powershell
az cosmosdb keys list `
  --name ameen-cosmos-prod `
  --resource-group rg-ameen-ai-prod `
  --query "primaryMasterKey" --output tsv
```

### Storage Account Key
```powershell
az storage account keys list `
  --account-name ameenstorageprod `
  --resource-group rg-ameen-ai-prod `
  --query "[0].value" --output tsv
```

### Speech Service Key
```powershell
az cognitiveservices account keys list `
  --name ameen-speech-prod `
  --resource-group rg-ameen-ai-prod `
  --query "key1" --output tsv
```

### All Keys at Once
```powershell
Write-Host "=== AZURE CREDENTIALS ===" -ForegroundColor Cyan
Write-Host "`nCosmos DB Key:"
az cosmosdb keys list --name ameen-cosmos-prod --resource-group rg-ameen-ai-prod --query "primaryMasterKey" -o tsv

Write-Host "`nStorage Key:"
az storage account keys list --account-name ameenstorageprod --resource-group rg-ameen-ai-prod --query "[0].value" -o tsv

Write-Host "`nSpeech Key:"
az cognitiveservices account keys list --name ameen-speech-prod --resource-group rg-ameen-ai-prod --query "key1" -o tsv
```

---

## 🗄️ Cosmos DB Operations

### Create Test Data
```powershell
# Via Azure CLI
az cosmosdb sql container create-item `
  --account-name ameen-cosmos-prod `
  --resource-group rg-ameen-ai-prod `
  --database-name ameen-db `
  --container-name chat-history `
  --partition-key-value "user123" `
  --item '{
    "id": "msg001",
    "userId": "user123",
    "message": "Hello",
    "timestamp": "2025-12-22T00:00:00Z"
  }'
```

### Query Data
```powershell
az cosmosdb sql container item list `
  --account-name ameen-cosmos-prod `
  --resource-group rg-ameen-ai-prod `
  --database-name ameen-db `
  --container-name chat-history `
  --partition-key-value "user123"
```

---

## 📦 Storage Operations

### Upload File
```powershell
az storage blob upload `
  --account-name ameenstorageprod `
  --container-name reports `
  --name test-report.pdf `
  --file ./local-report.pdf
```

### List Files
```powershell
az storage blob list `
  --account-name ameenstorageprod `
  --container-name reports `
  --output table
```

### Download File
```powershell
az storage blob download `
  --account-name ameenstorageprod `
  --container-name reports `
  --name test-report.pdf `
  --file ./downloaded-report.pdf
```

---

## 🤖 Deploy AI Models (Azure Portal)

### Via PowerShell (Open Azure Portal)
```powershell
# Open model deployments page
Start-Process "https://portal.azure.com/#@2b8ec5ec-68ed-4935-ace0-615c47227e60/resource/subscriptions/9c0f7def-dc37-4ec3-a979-27f674177fec/resourceGroups/rg-ameen-ai-prod/providers/Microsoft.CognitiveServices/accounts/ameen-openai-prod/deployments"
```

### Models to Deploy
1. **gpt-4** (Deployment Name: `gpt-4`)
2. **gpt-4o** (Deployment Name: `gpt-4o`)
3. **o3-mini** (Deployment Name: `o3-mini`)

---

## 🔍 Monitoring

### Application Insights
```powershell
# Open Application Insights
Start-Process "https://portal.azure.com/#@2b8ec5ec-68ed-4935-ace0-615c47227e60/resource/subscriptions/9c0f7def-dc37-4ec3-a979-27f674177fec/resourceGroups/rg-ameen-ai-prod/providers/microsoft.insights/components/ameen-insights/overview"
```

### Query Last 1 Hour Requests
```powershell
az monitor app-insights query `
  --app ameen-insights `
  --analytics-query "requests | where timestamp > ago(1h) | summarize count() by resultCode" `
  --output table
```

### Check Errors
```powershell
az monitor app-insights query `
  --app ameen-insights `
  --analytics-query "exceptions | where timestamp > ago(1h) | project timestamp, message, outerMessage" `
  --output table
```

---

## 🐛 Troubleshooting

### Backend Won't Start
```powershell
# Check if port is in use
netstat -ano | findstr :4001

# Kill process using port (replace <PID>)
taskkill /F /PID <PID>

# Or use different port
$env:PORT=4002
node src/server.js
```

### Azure Function Deployment Fails
```powershell
# Check Function App status
az functionapp show `
  --name ameen-api-func `
  --resource-group rg-ameen-ai-prod `
  --query "state"

# Restart Function App
az functionapp restart `
  --name ameen-api-func `
  --resource-group rg-ameen-ai-prod
```

### Environment Variables Not Loading
```powershell
# Verify .env file exists
Test-Path C:\Users\admin\cometx\apps\backend\.env

# Check file content
Get-Content C:\Users\admin\cometx\apps\backend\.env | Select-String "AZURE_OPENAI"
```

---

## 🔄 Update Environment Variables

### Local (.env file)
```powershell
# Edit file
notepad C:\Users\admin\cometx\apps\backend\.env

# Or via PowerShell
$envFile = "C:\Users\admin\cometx\apps\backend\.env"
(Get-Content $envFile) -replace 'OLD_VALUE', 'NEW_VALUE' | Set-Content $envFile
```

### Azure Functions
```powershell
az functionapp config appsettings set `
  --name ameen-api-func `
  --resource-group rg-ameen-ai-prod `
  --settings "NEW_SETTING=value"
```

---

## 📊 Resource Status

### Check All Resources
```powershell
az resource list `
  --resource-group rg-ameen-ai-prod `
  --output table
```

### Check Specific Service
```powershell
# OpenAI
az cognitiveservices account show `
  --name ameen-openai-prod `
  --resource-group rg-ameen-ai-prod `
  --query "{status:provisioningState,endpoint:properties.endpoint}"

# Cosmos DB
az cosmosdb show `
  --name ameen-cosmos-prod `
  --resource-group rg-ameen-ai-prod `
  --query "{status:provisioningState,endpoint:documentEndpoint}"

# Functions
az functionapp show `
  --name ameen-api-func `
  --resource-group rg-ameen-ai-prod `
  --query "{status:state,url:defaultHostName}"
```

---

## 🌐 Frontend Deployment

### Build Frontend
```powershell
cd C:\Users\admin\cometx\apps\web
npm install
npm run build
```

### Deploy to Azure Storage (Static Website)
```powershell
az storage blob upload-batch `
  --account-name gratechcorestg20861 `
  --destination '$web' `
  --source ./dist `
  --overwrite
```

### Verify Deployment
```powershell
curl -I https://www.gratech.sa
```

---

## 📝 Daily Checklist

### Morning
- [ ] Check backend server status: `curl http://localhost:4001/api/health`
- [ ] Review Application Insights for errors
- [ ] Check Azure cost analysis

### Before Deployment
- [ ] Run tests: `npm test`
- [ ] Build frontend: `npm run build`
- [ ] Update version number
- [ ] Create backup of current deployment

### After Deployment
- [ ] Verify health endpoints
- [ ] Check Application Insights for new errors
- [ ] Monitor performance metrics
- [ ] Update documentation if needed

---

## 🔗 Quick Links

| Resource | URL |
|----------|-----|
| Azure Portal | https://portal.azure.com |
| Resource Group | [rg-ameen-ai-prod](https://portal.azure.com/#@2b8ec5ec-68ed-4935-ace0-615c47227e60/resource/subscriptions/9c0f7def-dc37-4ec3-a979-27f674177fec/resourceGroups/rg-ameen-ai-prod/overview) |
| Function App | [ameen-api-func](https://portal.azure.com/#@2b8ec5ec-68ed-4935-ace0-615c47227e60/resource/subscriptions/9c0f7def-dc37-4ec3-a979-27f674177fec/resourceGroups/rg-ameen-ai-prod/providers/Microsoft.Web/sites/ameen-api-func/appServices) |
| Application Insights | [ameen-insights](https://portal.azure.com/#@2b8ec5ec-68ed-4935-ace0-615c47227e60/resource/subscriptions/9c0f7def-dc37-4ec3-a979-27f674177fec/resourceGroups/rg-ameen-ai-prod/providers/microsoft.insights/components/ameen-insights/overview) |
| Front Door | [gratech-fd](https://portal.azure.com/#@2b8ec5ec-68ed-4935-ace0-615c47227e60/resource/subscriptions/9c0f7def-dc37-4ec3-a979-27f674177fec/resourceGroups/gratech-cometx_group/providers/Microsoft.Cdn/profiles/gratech-fd/overview) |
| Public Website | https://www.gratech.sa |

---

## 💡 Pro Tips

1. **Always test locally first** before deploying to Azure
2. **Use Key Vault references** instead of hardcoding secrets
3. **Monitor costs daily** in Azure Portal → Cost Management
4. **Set up alerts** for high API usage or errors
5. **Keep `.env` file backed up** securely (never commit to git)
6. **Use staging slots** for Function Apps (zero-downtime deployments)
7. **Enable diagnostic logging** for all services
8. **Review Application Insights daily** for performance issues

---

**Need Help?** Check [AZURE-INFRASTRUCTURE.md](./AZURE-INFRASTRUCTURE.md) for detailed documentation.
