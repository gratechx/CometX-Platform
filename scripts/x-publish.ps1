<#
.SYNOPSIS
  Comet X — X (Twitter) Publisher with AG3 Gate
  
.DESCRIPTION
  Reads payload from JSON file and publishes to X/Twitter API v2.
  Respects AG3 gate policies: artifact validation, rate limits, security checks.
  Logs all attempts to artifacts/social/logs/
  
.PARAMETER PayloadPath
  Path to the JSON payload file (default: ./artifacts/social/payload.json)

.PARAMETER DryRun
  If set, simulates the publish without actually posting

.PARAMETER Lang
  Display language: ar|en|fr|tr|de|es|auto (default: auto)

.EXAMPLE
  .\x-publish.ps1 -PayloadPath "./artifacts/social/payload.json"
  
.EXAMPLE
  .\x-publish.ps1 -DryRun -Lang ar
#>
[CmdletBinding()]
param(
    [string]$PayloadPath = (Join-Path $PSScriptRoot "..\artifacts\social\payload.json"),
    [switch]$DryRun,
    [ValidateSet("ar","en","fr","tr","de","es","auto")]
    [string]$Lang = "auto"
)

Set-StrictMode -Version 3.0
$ErrorActionPreference = 'Stop'

#region ─── Messages ───────────────────────────────────────────────────────────

$Messages = @{
    ar = @{
        Loading       = "📖 جارٍ قراءة الحمولة من: {0}"
        PayloadNotFound = "❌ ملف الحمولة غير موجود: {0}"
        AG3GateStart  = "🔐 بدء بوابة AG3..."
        AG3Passed     = "✅ بوابة AG3 نجحت"
        AG3Failed     = "❌ فشل بوابة AG3: {0}"
        RateLimit     = "⏱️ تجاوز حد النشر اليومي ({0}/{1})"
        RateLimitOK   = "✅ حد النشر: {0}/{1}"
        ArtifactMissing = "⚠️ القطعة المطلوبة غير موجودة: {0}"
        ArtifactOK    = "✅ القطعة موجودة: {0}"
        SecurityCheck = "🔍 فحص أمني..."
        SecurityOK    = "✅ الفحص الأمني نجح"
        DryRunMode    = "🧪 وضع المحاكاة — لن يتم النشر فعلياً"
        Publishing    = "🐦 جارٍ النشر على X..."
        Published     = "✅ تم النشر بنجاح! معرف التغريدة: {0}"
        PublishFailed = "❌ فشل النشر: {0}"
        LogSaved      = "📝 تم حفظ السجل: {0}"
        Tweet         = "📝 نص التغريدة:"
        Hashtags      = "#️⃣ الوسوم: {0}"
        NeedApproval  = "⏸️ المحتوى حساس — بانتظار الموافقة البشرية"
        Complete      = "🎉 اكتملت عملية النشر"
    }
    en = @{
        Loading       = "📖 Loading payload from: {0}"
        PayloadNotFound = "❌ Payload file not found: {0}"
        AG3GateStart  = "🔐 Starting AG3 gate..."
        AG3Passed     = "✅ AG3 gate passed"
        AG3Failed     = "❌ AG3 gate failed: {0}"
        RateLimit     = "⏱️ Daily post limit exceeded ({0}/{1})"
        RateLimitOK   = "✅ Rate limit OK: {0}/{1}"
        ArtifactMissing = "⚠️ Required artifact missing: {0}"
        ArtifactOK    = "✅ Artifact exists: {0}"
        SecurityCheck = "🔍 Security check..."
        SecurityOK    = "✅ Security check passed"
        DryRunMode    = "🧪 Dry run mode — no actual posting"
        Publishing    = "🐦 Publishing to X..."
        Published     = "✅ Published successfully! Tweet ID: {0}"
        PublishFailed = "❌ Publish failed: {0}"
        LogSaved      = "📝 Log saved: {0}"
        Tweet         = "📝 Tweet text:"
        Hashtags      = "#️⃣ Hashtags: {0}"
        NeedApproval  = "⏸️ Sensitive content — awaiting human approval"
        Complete      = "🎉 Publishing completed"
    }
}

# Add fallback for other languages
foreach ($langCode in @("fr","tr","de","es")) {
    $Messages[$langCode] = $Messages.en
}

#endregion

#region ─── Language Detection ─────────────────────────────────────────────────

function Get-SystemLanguage {
    if ($Env:COMETX_LANG -and $Messages.ContainsKey($Env:COMETX_LANG)) {
        return $Env:COMETX_LANG
    }
    $culture = (Get-Culture).TwoLetterISOLanguageName
    if ($Messages.ContainsKey($culture)) { return $culture }
    return "en"
}

if ($Lang -eq "auto") { $Lang = Get-SystemLanguage }
$Msg = $Messages[$Lang]

#endregion

#region ─── Configuration ──────────────────────────────────────────────────────

$XPolicy = @{
    MaxPostsPerDay = 2
    DefaultHashtags = @("#CometX", "#GraTechAI", "#SovereignAI")
    RequireHumanApprovalForSensitive = $true
    SensitiveKeywords = @("خاص", "سري", "confidential", "secret", "private")
}

$LogDir = Join-Path $PSScriptRoot "..\artifacts\social\logs"
$HistoryFile = Join-Path $LogDir "x-publish-history.json"

#endregion

#region ─── Helper Functions ───────────────────────────────────────────────────

function Write-Log {
    param([string]$Message, [string]$Level = "INFO")
    $ts = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $color = switch($Level) {
        "ERROR" { "Red" }
        "WARN"  { "Yellow" }
        "OK"    { "Green" }
        default { "Cyan" }
    }
    Write-Host "[$ts] " -NoNewline -ForegroundColor DarkGray
    Write-Host $Message -ForegroundColor $color
}

function Get-TodayPostCount {
    if (-not (Test-Path $HistoryFile)) { return 0 }
    $history = Get-Content $HistoryFile -Encoding UTF8 | ConvertFrom-Json
    $today = (Get-Date).Date
    return ($history | Where-Object { 
        [DateTime]::Parse($_.timestamp).Date -eq $today -and $_.status -eq "success"
    }).Count
}

function Add-ToHistory {
    param([hashtable]$Entry)
    if (-not (Test-Path $LogDir)) { 
        New-Item -Path $LogDir -ItemType Directory -Force | Out-Null 
    }
    
    $history = @()
    if (Test-Path $HistoryFile) {
        $history = @(Get-Content $HistoryFile -Encoding UTF8 | ConvertFrom-Json)
    }
    
    $history += [PSCustomObject]$Entry
    $history | ConvertTo-Json -Depth 10 | Set-Content $HistoryFile -Encoding UTF8
}

function Test-SensitiveContent {
    param([string]$Text)
    foreach ($keyword in $XPolicy.SensitiveKeywords) {
        if ($Text -match [regex]::Escape($keyword)) { return $true }
    }
    return $false
}

#endregion

#region ─── Main Logic ─────────────────────────────────────────────────────────

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "   🚀 Comet X — X Publisher v1.0                       " -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# 1. Load Payload
$PayloadPath = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($PayloadPath)
Write-Log ($Msg.Loading -f $PayloadPath)

if (-not (Test-Path $PayloadPath)) {
    Write-Log ($Msg.PayloadNotFound -f $PayloadPath) "ERROR"
    exit 1
}

$payload = Get-Content $PayloadPath -Encoding UTF8 | ConvertFrom-Json

# 2. AG3 Gate
Write-Log $Msg.AG3GateStart

$gateReasons = @()

# 2a. Rate Limit Check
$todayCount = Get-TodayPostCount
$maxPosts = if ($payload.x_policy.max_posts_per_day) { $payload.x_policy.max_posts_per_day } else { $XPolicy.MaxPostsPerDay }

if ($todayCount -ge $maxPosts) {
    $gateReasons += ($Msg.RateLimit -f $todayCount, $maxPosts)
    Write-Log ($Msg.RateLimit -f $todayCount, $maxPosts) "WARN"
} else {
    Write-Log ($Msg.RateLimitOK -f $todayCount, $maxPosts) "OK"
}

# 2b. Artifact Check (if specified)
if ($payload.required_artifact) {
    $artifactPath = Join-Path $PSScriptRoot "..\$($payload.required_artifact)"
    if (-not (Test-Path $artifactPath)) {
        $gateReasons += ($Msg.ArtifactMissing -f $payload.required_artifact)
        Write-Log ($Msg.ArtifactMissing -f $payload.required_artifact) "WARN"
    } else {
        Write-Log ($Msg.ArtifactOK -f $payload.required_artifact) "OK"
    }
}

# 2c. Security Check
Write-Log $Msg.SecurityCheck
$isSensitive = Test-SensitiveContent -Text $payload.text
if ($isSensitive -and $XPolicy.RequireHumanApprovalForSensitive -and -not $payload.human_approved) {
    $gateReasons += $Msg.NeedApproval
    Write-Log $Msg.NeedApproval "WARN"
} else {
    Write-Log $Msg.SecurityOK "OK"
}

# Gate Decision
if ($gateReasons.Count -gt 0) {
    Write-Log ($Msg.AG3Failed -f ($gateReasons -join "; ")) "ERROR"
    
    # Log the blocked attempt
    Add-ToHistory @{
        timestamp = (Get-Date -Format "o")
        status = "blocked"
        reasons = $gateReasons
        payload_file = $PayloadPath
        dry_run = $DryRun.IsPresent
    }
    
    exit 1
}

Write-Log $Msg.AG3Passed "OK"

# 3. Prepare Tweet
$hashtags = if ($payload.hashtags) { $payload.hashtags } else { $XPolicy.DefaultHashtags }
$tweetText = "$($payload.text) $($hashtags -join ' ')"

Write-Host ""
Write-Log $Msg.Tweet
Write-Host "───────────────────────────────────────────────────────" -ForegroundColor DarkGray
Write-Host $tweetText -ForegroundColor White
Write-Host "───────────────────────────────────────────────────────" -ForegroundColor DarkGray
Write-Log ($Msg.Hashtags -f ($hashtags -join ', '))
Write-Host ""

# 4. Publish (or simulate)
if ($DryRun) {
    Write-Log $Msg.DryRunMode "WARN"
    $tweetId = "dry-run-" + (Get-Date -Format "yyyyMMddHHmmss")
} else {
    Write-Log $Msg.Publishing
    
    try {
        # X API v2 call
        # Note: Requires X_BEARER_TOKEN environment variable or Key Vault secret
        $bearerToken = $Env:X_BEARER_TOKEN
        if (-not $bearerToken) {
            # Try Azure Key Vault
            try {
                $bearerToken = (az keyvault secret show --vault-name "cometx-kv-prod" --name "X-BEARER-TOKEN" --query value -o tsv 2>$null)
            } catch {
                Write-Log ($Msg.PublishFailed -f "Missing X_BEARER_TOKEN") "ERROR"
                exit 1
            }
        }
        
        $headers = @{
            "Authorization" = "Bearer $bearerToken"
            "Content-Type" = "application/json"
        }
        
        $body = @{
            text = $tweetText
        } | ConvertTo-Json
        
        $response = Invoke-RestMethod -Uri "https://api.twitter.com/2/tweets" `
            -Method POST `
            -Headers $headers `
            -Body $body
        
        $tweetId = $response.data.id
        Write-Log ($Msg.Published -f $tweetId) "OK"
        
    } catch {
        Write-Log ($Msg.PublishFailed -f $_.Exception.Message) "ERROR"
        
        Add-ToHistory @{
            timestamp = (Get-Date -Format "o")
            status = "error"
            error = $_.Exception.Message
            payload_file = $PayloadPath
        }
        
        exit 1
    }
}

# 5. Log Success
$logEntry = @{
    timestamp = (Get-Date -Format "o")
    status = if ($DryRun) { "dry-run" } else { "success" }
    tweet_id = $tweetId
    text = $tweetText
    hashtags = $hashtags
    payload_file = $PayloadPath
}

Add-ToHistory $logEntry

# Save individual log file
$logFile = Join-Path $LogDir "x-$(Get-Date -Format 'yyyy-MM-dd-HHmmss').json"
$logEntry | ConvertTo-Json -Depth 5 | Set-Content $logFile -Encoding UTF8
Write-Log ($Msg.LogSaved -f $logFile) "OK"

Write-Host ""
Write-Log $Msg.Complete "OK"
Write-Host ""

#endregion
