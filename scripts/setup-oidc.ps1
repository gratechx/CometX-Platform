<#
.SYNOPSIS
    Sets up Azure OIDC Federated Credentials for GitHub Actions.

.DESCRIPTION
    Creates an Entra ID App Registration with Federated Credentials
    for passwordless authentication from GitHub Actions.

.PARAMETER AppName
    Name of the Azure AD App Registration.

.PARAMETER GitHubOrg
    GitHub organization or username.

.PARAMETER GitHubRepo
    GitHub repository name.

.PARAMETER SubscriptionId
    Azure Subscription ID.

.EXAMPLE
    .\setup-oidc.ps1 -AppName "cometx-github-oidc" -GitHubOrg "Grar00t" -GitHubRepo "cometx"
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$AppName,

    [Parameter(Mandatory = $true)]
    [string]$GitHubOrg,

    [Parameter(Mandatory = $true)]
    [string]$GitHubRepo,

    [Parameter(Mandatory = $false)]
    [string]$SubscriptionId
)

$ErrorActionPreference = 'Stop'

Write-Host "🔐 Setting up Azure OIDC for GitHub Actions" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan

# Check Azure CLI login
$account = az account show 2>$null | ConvertFrom-Json
if (-not $account) {
    Write-Host "Please login to Azure first: az login" -ForegroundColor Red
    exit 1
}

if ($SubscriptionId) {
    az account set --subscription $SubscriptionId
    $account = az account show | ConvertFrom-Json
}

Write-Host "Subscription: $($account.name) ($($account.id))" -ForegroundColor Yellow
$tenantId = $account.tenantId

# Step 1: Create App Registration
Write-Host "`n📱 Creating App Registration: $AppName" -ForegroundColor Green

$existingApp = az ad app list --display-name $AppName --query "[0]" | ConvertFrom-Json
if ($existingApp) {
    Write-Host "App already exists. Using existing: $($existingApp.appId)" -ForegroundColor Yellow
    $appId = $existingApp.appId
    $objectId = $existingApp.id
} else {
    $app = az ad app create --display-name $AppName | ConvertFrom-Json
    $appId = $app.appId
    $objectId = $app.id
    Write-Host "Created App: $appId" -ForegroundColor Green
}

# Step 2: Create Service Principal
Write-Host "`n🔑 Creating Service Principal" -ForegroundColor Green

$existingSp = az ad sp list --filter "appId eq '$appId'" --query "[0]" | ConvertFrom-Json
if (-not $existingSp) {
    az ad sp create --id $appId | Out-Null
    Write-Host "Service Principal created" -ForegroundColor Green
} else {
    Write-Host "Service Principal already exists" -ForegroundColor Yellow
}

# Step 3: Assign Contributor role
Write-Host "`n🎭 Assigning Contributor role" -ForegroundColor Green

az role assignment create `
    --role "Contributor" `
    --assignee $appId `
    --scope "/subscriptions/$($account.id)" 2>$null

Write-Host "Role assigned: Contributor on subscription" -ForegroundColor Green

# Step 4: Create Federated Credentials
Write-Host "`n🔗 Creating Federated Credentials" -ForegroundColor Green

$credentials = @(
    @{
        name        = "github-main-branch"
        subject     = "repo:${GitHubOrg}/${GitHubRepo}:ref:refs/heads/main"
        description = "Deploy from main branch"
    },
    @{
        name        = "github-dev-environment"
        subject     = "repo:${GitHubOrg}/${GitHubRepo}:environment:dev"
        description = "Deploy to dev environment"
    },
    @{
        name        = "github-prod-environment"
        subject     = "repo:${GitHubOrg}/${GitHubRepo}:environment:prod"
        description = "Deploy to prod environment"
    }
)

foreach ($cred in $credentials) {
    $fedCredJson = @{
        name        = $cred.name
        issuer      = "https://token.actions.githubusercontent.com"
        subject     = $cred.subject
        description = $cred.description
        audiences   = @("api://AzureADTokenExchange")
    } | ConvertTo-Json -Compress

    # Check if exists
    $existing = az ad app federated-credential list --id $objectId --query "[?name=='$($cred.name)']" | ConvertFrom-Json
    if ($existing -and $existing.Count -gt 0) {
        Write-Host "  ⏭️  $($cred.name) already exists" -ForegroundColor Yellow
    } else {
        az ad app federated-credential create --id $objectId --parameters $fedCredJson | Out-Null
        Write-Host "  ✅ $($cred.name)" -ForegroundColor Green
    }
}

# Step 5: Output GitHub configuration
Write-Host "`n" -NoNewline
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "✅ OIDC Setup Complete!" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Cyan

Write-Host "`n📋 Add these as GitHub Repository Variables:" -ForegroundColor Yellow
Write-Host "   (Settings → Secrets and variables → Actions → Variables)" -ForegroundColor Gray

Write-Host "`n   AZURE_CLIENT_ID:       $appId" -ForegroundColor White
Write-Host "   AZURE_TENANT_ID:       $tenantId" -ForegroundColor White
Write-Host "   AZURE_SUBSCRIPTION_ID: $($account.id)" -ForegroundColor White

Write-Host "`n📝 GitHub CLI commands:" -ForegroundColor Yellow
Write-Host @"
   gh variable set AZURE_CLIENT_ID --body "$appId"
   gh variable set AZURE_TENANT_ID --body "$tenantId"
   gh variable set AZURE_SUBSCRIPTION_ID --body "$($account.id)"
"@ -ForegroundColor Gray

Write-Host "`n🌍 Create GitHub Environments (optional but recommended):" -ForegroundColor Yellow
Write-Host "   Settings → Environments → New environment" -ForegroundColor Gray
Write-Host "   - dev  (no protection rules)" -ForegroundColor Gray
Write-Host "   - prod (require reviewers)" -ForegroundColor Gray

Write-Host "`n🚀 Test deployment:" -ForegroundColor Yellow
Write-Host "   gh workflow run azure-deploy.yml -f environment=dev" -ForegroundColor Gray
