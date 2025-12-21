# Copilot Instructions — Comet X Ultimate v4

## Project Overview
Multi-agent automation platform: AI agents (AG1→AG2→AG3) orchestrate Power Automate Desktop flows, Azure services, and social integrations. **Dual-remote**: Azure DevOps (primary) + GitHub (secondary).

## Architecture at a Glance
```
UI (Web/CLI/Teams) → AG1 (Understanding) → AG2 (Orchestration) → AG3 (Reporting)
                                ↓                    ↓                   ↓
                           JSON artifacts      PAD flows           X/Email publish
```
- **Agents communicate via JSON files** in `artifacts/`, not HTTP/queues
- **PAD flows** handle browser automation (Edge WebDriver)
- **Platform** (`/platform`) is a React+Vite chat UI with Express backend calling Azure AI models

## Critical Conventions

### Security — STRICT
- **OIDC only**: No stored secrets. Use `id-token: write` in GitHub Actions
- **Key Vault refs**: `@Microsoft.KeyVault(SecretUri=...)` — never inline secrets
- **Scans**: CodeQL + Trivy fail on `CRITICAL` severity only

### Azure Resource Naming
Pattern: `cometx-<service>-<env>` (e.g., `cometx-kv-prod`, `cometxstgdev`)

### PowerShell Standards
```powershell
$ErrorActionPreference = 'Stop'     # Always set at script top
-Encoding UTF8                       # All file writes
Join-Path $PSScriptRoot "..."        # Never use relative paths
```

### Git Workflow
```powershell
git push origin main   # Azure DevOps (primary)
git push github main   # GitHub (secondary)
```

## Agent Pipeline Pattern

| Agent | Role | Input | Output |
|-------|------|-------|--------|
| AG1 | Understanding | Raw user input | `ag1-<timestamp>-context.json` |
| AG2 | Orchestration | AG1 artifact | `ag2-<timestamp>-tasks.json` + PAD execution |
| AG3 | Reporting | AG2 artifact | `ag3-<timestamp>-report.json` + notifications |

**Artifact naming**: `ag<N>-<ISO-timestamp>-<type>.json`
**Example**: See [artifacts/examples/](../artifacts/examples/) for real JSON structures

### Creating Agents
```powershell
.\scripts\init-agent.ps1 -AgentName "AG1" -Template "understanding"
.\scripts\init-agent.ps1 -AgentName "AG2" -Template "orchestration"
.\scripts\init-agent.ps1 -AgentName "AG3" -Template "reporting"
```
Templates scaffold Python agents with the correct JSON output structure.

## PAD Flow Integration

**Flow naming**: `flow-<task>-<context>` (e.g., `flow-login-scrape`, `flow-report-export`)

```powershell
# Run flow with Azure upload
.\scripts\run-pad.ps1 -WorkflowName "flow-report-export" `
  -InputObject @{ date="2025-12-21"; format="xlsx"; region="SA" } `
  -ArtifactGlob "artifacts/reports/*.xlsx" `
  -UploadToAzure -StorageAccountName "cometxstgprod"
```

Flow documentation: [pad/flows/README.md](../pad/flows/README.md)

## Platform (Chat UI)

**Stack**: React 18 + TypeScript + Vite + Tailwind + Zustand | Express backend

**Key patterns**:
- **State**: Zustand store at `platform/src/store/chatStore.ts` with `persist` middleware
- **API**: `/api/chat` (sync) and `/api/chat/stream` (SSE) in `platform/server/index.js`
- **Models**: GPT-4.1, Claude Opus 4.5, DeepSeek R1 via Azure endpoints
- **Arabic-first**: RTL support, Arabic system prompts by default

```bash
cd platform && npm install && cd server && npm install && cd ..
npm run start  # Runs both frontend (3000) and backend (4000)
```

## Multi-Language Scripts
Scripts support: `ar`, `en`, `fr`, `tr`, `de`, `es`, `auto`
```powershell
$Env:COMETX_LANG = "ar"  # Override detection
.\scripts\run-pad.ps1 -WorkflowName "flow-report-export" -Lang auto
```

## Social Publishing (X/Twitter)
AG3 gates social posts via `x-publish.ps1`:
- Rate limits, artifact validation, human approval for sensitive content
- Payload: `artifacts/social/payload.json`
```powershell
.\scripts\x-publish.ps1 -PayloadPath "artifacts/social/payload.json" -DryRun
```

## CI/CD

**Workflows** in `.github/workflows/`:
- `security-ci.yml`: CodeQL + Trivy on push/PR
- `azure-deploy.yml`: OIDC deployment with environment selection

**Required GitHub vars** (not secrets):
- `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`

## Key File Locations

| Purpose | Path |
|---------|------|
| Agent scaffolding | `scripts/init-agent.ps1` |
| PAD runner | `scripts/run-pad.ps1` |
| Chat API server | `platform/server/index.js` |
| Chat state store | `platform/src/store/chatStore.ts` |
| Artifact examples | `artifacts/examples/ag*.json` |
| Social payload | `artifacts/social/payload.json` |
