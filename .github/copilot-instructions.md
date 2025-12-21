# Copilot Instructions — Comet X Ultimate v4

## Project Overview
Bootstrap repo for AI agents & automation. Dual-remote setup: Azure DevOps (primary), GitHub (secondary).

## Architecture

```mermaid
flowchart TB
    subgraph UI["🖥️ UI/Channels"]
        EXE[EXE App]
        CLI[CLI]
        Teams[Teams Bot]
        Web[Web Portal]
    end

    subgraph Agents["🤖 Agent Pipeline"]
        AG1[AG1: Understanding]
        AG2[AG2: Orchestration]
        AG3[AG3: Reporting]
        AG1 -->|artifacts/ag1-*.json| AG2
        AG2 -->|artifacts/ag2-*.json| AG3
    end

    subgraph PAD["🌐 Browser Automation"]
        PADFlows[Power Automate Desktop]
        Edge[Edge WebDriver]
        PADFlows --> Edge
    end

    subgraph Azure["☁️ Azure Services"]
        EntraID[Entra ID]
        KV[Key Vault]
        Storage[Blob Storage]
        VM[VM]
    end

    subgraph Integrations["🔗 Integrations"]
        GHA[GitHub Actions]
        SMTP[Outlook SMTP]
        XAPI[X API]
    end

    UI --> Agents
    Agents --> PAD
    Agents --> Azure
    AG3 --> Integrations
```

## Key Conventions

### Security (STRICT)
- **OIDC only** — No long-lived secrets; use `id-token: write` permission
- **Key Vault** — All secrets via `@Microsoft.KeyVault(SecretUri=...)` references
- **Fail fast** — CodeQL + Trivy scans block on CRITICAL severity only
- See [SECURITY.md](../SECURITY.md) for policy

### Azure Resource Naming
Pattern: `cometx-<service>-<env>`

| Resource | Dev | Prod |
|----------|-----|------|
| Key Vault | `cometx-kv-dev` | `cometx-kv-prod` |
| Storage | `cometxstgdev` | `cometxstgprod` |
| VM | `cometx-vm-dev` | `cometx-vm-prod` |
| App Service | `cometx-app-dev` | `cometx-app-prod` |

### PowerShell Standards
- UTF-8 encoding for all files: `-Encoding UTF8`
- Error handling: Use `-ErrorAction Stop` or `$ErrorActionPreference = 'Stop'`
- Paths: Always use full paths or `Join-Path` to avoid resolution issues

### Git Workflow
```powershell
# Dual-remote push pattern
git push origin main          # Azure DevOps (primary)
git push github main          # GitHub (secondary)
```

### GitHub Actions
- Workflows live in `.github/workflows/`
- Security scans: [security-ci.yml](.github/workflows/security-ci.yml)
- Permissions: Always use least-privilege (`contents: read`, explicit `id-token: write`)

## Agent Development Patterns

### Agent Naming & Communication
| Agent | Role | Responsibility |
|-------|------|----------------|
| AG1 | Understanding | Parse input, context extraction |
| AG2 | Orchestration | Route tasks, coordinate agents |
| AG3 | Reporting | Format output, notify channels |

**Communication via JSON artifacts** (not HTTP/Queue):
```
artifacts/
├── ag1-2025-12-21T14-30-00Z-context.json    # AG1 output
├── ag2-2025-12-21T14-30-05Z-tasks.json      # AG2 output
└── ag3-2025-12-21T14-30-10Z-report.json     # AG3 output
```

Artifact naming: `ag<N>-<ISO-timestamp>-<type>.json`

### PAD Integration
**Flow naming pattern:** `flow-<task>-<context>`

| Flow Name | Purpose |
|-----------|---------|
| `flow-login-scrape` | Authenticate and scrape data |
| `flow-report-export` | Generate and export reports |
| `flow-form-submit` | Fill and submit web forms |

- Browser flows use Edge WebDriver
- Store flow definitions in `/flows/` directory
- Trigger via `Start-PADFlow` wrapper function

## File Structure (Target)
```
cometx/
├── .github/
│   ├── workflows/              # CI/CD pipelines
│   │   ├── security-ci.yml     # CodeQL + Trivy + OIDC
│   │   └── azure-deploy.yml    # OIDC deployment
│   └── copilot-instructions.md
├── agents/                     # AG1, AG2, AG3 implementations
├── artifacts/
│   ├── examples/               # Sample JSON outputs
│   ├── logs/                   # PAD execution logs
│   └── reports/                # Generated reports
├── pad/flows/                  # PAD flow definitions
├── scripts/
│   ├── run-pad.ps1            # PAD runner (multi-lang + Azure upload)
│   ├── publish-report.ps1     # Upload latest report
│   ├── init-agent.ps1         # Agent scaffolding
│   └── setup-oidc.ps1         # Azure OIDC setup
├── src/                        # Core application code
└── tests/                      # Test suites
```

## Quick Commands
```powershell
# Run PAD flow with auto language detection
.\scripts\run-pad.ps1 -WorkflowName "flow-report-export" -Lang auto `
  -ArtifactGlob "artifacts/reports/*.xlsx" `
  -UploadToAzure -StorageAccountName "cometxstgprod"

# Publish latest report to Azure
.\scripts\publish-report.ps1 -StorageAccountName "cometxstgprod" -Lang auto

# Setup Azure OIDC for GitHub Actions
.\scripts\setup-oidc.ps1 -AppName "cometx-github-oidc" -GitHubOrg "Grar00t" -GitHubRepo "cometx"

# Initialize new agent
.\scripts\init-agent.ps1 -AgentName "AG1" -Template "understanding"

# Dual-remote push
git push origin main && git push github main
```

## OIDC Authentication
GitHub Actions authenticate to Azure using **Workload Identity Federation** (no secrets):

1. **Federated Credential** in Entra ID App Registration:
   - Issuer: `https://token.actions.githubusercontent.com`
   - Audience: `api://AzureADTokenExchange`
   - Subject: `repo:Grar00t/cometx:ref:refs/heads/main`

2. **GitHub Secrets** (Variables, not secrets with values):
   - `AZURE_CLIENT_ID`
   - `AZURE_TENANT_ID`
   - `AZURE_SUBSCRIPTION_ID`

3. **Workflow permissions**:
   ```yaml
   permissions:
     id-token: write
     contents: read
   ```

## Multi-Language Support
Scripts support: `ar` (العربية), `en`, `fr`, `tr`, `de`, `es`, `auto`

```powershell
# Auto-detect from system UI culture
.\scripts\run-pad.ps1 -WorkflowName "flow-report-export" -Lang auto

# Force Arabic
.\scripts\run-pad.ps1 -WorkflowName "flow-report-export" -Lang ar

# Override via environment variable
$Env:COMETX_LANG = "fr"
.\scripts\run-pad.ps1 -WorkflowName "flow-report-export" -Lang auto
```
