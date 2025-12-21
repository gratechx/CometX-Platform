# PAD Flows Documentation

## Flow Naming Convention
Pattern: `flow-<task>-<context>`

## Available Flows

### flow-login-scrape
**Purpose:** Authenticate and scrape data from target systems

**Inputs:**
```json
{
  "username": "string",
  "region": "SA|AE|EG|...",
  "headless": true|false
}
```

**Outputs:**
- `artifacts/logs/runpad_<timestamp>.log`
- Scraped data in `artifacts/reports/`

**Example:**
```powershell
.\scripts\run-pad.ps1 -WorkflowName "flow-login-scrape" `
  -InputObject @{ username="user@company.com"; region="SA"; headless=$true }
```

---

### flow-report-export
**Purpose:** Generate and export reports (Excel/CSV)

**Inputs:**
```json
{
  "date": "YYYY-MM-DD",
  "format": "xlsx|csv",
  "region": "SA|AE|..."
}
```

**Outputs:**
- `artifacts/reports/report_<date>_<region>.<format>`
- `artifacts/logs/runpad_<timestamp>.log`

**Example:**
```powershell
.\scripts\run-pad.ps1 -WorkflowName "flow-report-export" `
  -InputObject @{ date="2025-12-21"; format="xlsx"; region="SA" }
```

---

### flow-form-submit
**Purpose:** Fill and submit web forms automatically

**Inputs:**
```json
{
  "formUrl": "https://...",
  "data": { "field1": "value1", "field2": "value2" },
  "submitButton": "CSS selector"
}
```

**Outputs:**
- Confirmation screenshot in `artifacts/screenshots/`
- `artifacts/logs/runpad_<timestamp>.log`

---

## Running Flows

### Via PowerShell Script
```powershell
# By workflow name
.\scripts\run-pad.ps1 -WorkflowName "flow-report-export" -InputObject @{ date="2025-12-21" }

# By workflow ID (GUID)
.\scripts\run-pad.ps1 -WorkflowId "4d474acc-774b-4253-3d42-9c7af2cb0001" -EnvironmentId "Default-..."

# With Azure upload
.\scripts\run-pad.ps1 -WorkflowName "flow-report-export" `
  -ArtifactGlob "artifacts/reports/*.xlsx" `
  -UploadToAzure -StorageAccountName "cometxstgprod"
```

### Via Run URL (Direct)
```
ms-powerautomate:/console/flow/run?workflowName=flow-report-export&inputArguments=%7B%22date%22%3A%222025-12-21%22%7D
```

## Requirements
- Power Automate Desktop installed
- Premium or Pay-as-you-go license (for Run URL)
- User must be signed in to PAD Console

## Troubleshooting

### Flow not found
- Verify flow name matches exactly (case-sensitive)
- Check if flow is saved in PAD Console

### Timeout errors
- Increase `-TimeoutSec` parameter (default: 120)
- Check if confirmation dialog is blocking

### Input validation failed
- Ensure JSON is properly formatted
- Verify all required fields are provided
