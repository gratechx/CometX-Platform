<#
.SYNOPSIS
  Comet X — Update Identity HTML with Dynamic Format/Region
  
.DESCRIPTION
  Updates identity.html with new format options, regions, or generates
  dynamic PAD links based on configuration.
  
.PARAMETER Format
  Add or set default format (xlsx|csv|pdf|json)

.PARAMETER Region
  Add or set default region (SA|AE|KW|ALL)

.PARAMETER WorkflowName
  PAD workflow name for quick link (default: flow-report-export)

.PARAMETER Lang
  Display language: ar|en|auto

.EXAMPLE
  .\update-identity-format.ps1 -Format pdf -Region SA
  
.EXAMPLE
  .\update-identity-format.ps1 -WorkflowName "flow-login-scrape"
#>
[CmdletBinding()]
param(
    [ValidateSet("xlsx","csv","pdf","json","txt")]
    [string]$Format,
    
    [ValidateSet("SA","AE","KW","BH","OM","QA","ALL")]
    [string]$Region,
    
    [string]$WorkflowName = "flow-report-export",
    
    [ValidateSet("ar","en","auto")]
    [string]$Lang = "auto"
)

Set-StrictMode -Version 3.0
$ErrorActionPreference = 'Stop'

#region ─── Messages ───────────────────────────────────────────────────────────

$Messages = @{
    ar = @{
        Title         = "🔧 تحديث صفحة الهوية"
        IdentityPath  = "📄 مسار الملف: {0}"
        NotFound      = "❌ ملف الهوية غير موجود: {0}"
        Updating      = "⚙️ جارٍ التحديث..."
        FormatSet     = "✅ تم ضبط التنسيق الافتراضي: {0}"
        RegionSet     = "✅ تم ضبط المنطقة الافتراضية: {0}"
        WorkflowSet   = "✅ تم تحديث رابط PAD: {0}"
        Complete      = "🎉 تم تحديث الملف بنجاح"
        NoChanges     = "ℹ️ لا تغييرات مطلوبة"
        GeneratingLink = "🔗 إنشاء رابط PAD..."
        LinkGenerated = "✅ الرابط: {0}"
    }
    en = @{
        Title         = "🔧 Update Identity Page"
        IdentityPath  = "📄 File path: {0}"
        NotFound      = "❌ Identity file not found: {0}"
        Updating      = "⚙️ Updating..."
        FormatSet     = "✅ Default format set: {0}"
        RegionSet     = "✅ Default region set: {0}"
        WorkflowSet   = "✅ PAD link updated: {0}"
        Complete      = "🎉 File updated successfully"
        NoChanges     = "ℹ️ No changes required"
        GeneratingLink = "🔗 Generating PAD link..."
        LinkGenerated = "✅ Link: {0}"
    }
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

#region ─── Helper Functions ───────────────────────────────────────────────────

function Write-Log {
    param([string]$Message, [string]$Level = "INFO")
    $ts = Get-Date -Format "HH:mm:ss"
    $color = switch($Level) {
        "ERROR" { "Red" }
        "WARN"  { "Yellow" }
        "OK"    { "Green" }
        default { "Cyan" }
    }
    Write-Host "[$ts] " -NoNewline -ForegroundColor DarkGray
    Write-Host $Message -ForegroundColor $color
}

function New-PADLink {
    param(
        [string]$Workflow,
        [string]$Fmt = "xlsx",
        [string]$Rgn = "SA"
    )
    
    $today = (Get-Date).ToString("yyyy-MM-dd")
    $args = @{
        date = $today
        format = $Fmt
        region = $Rgn
    } | ConvertTo-Json -Compress
    
    $encoded = [System.Web.HttpUtility]::UrlEncode($args)
    $workflowEncoded = [System.Web.HttpUtility]::UrlEncode($Workflow)
    
    return "ms-powerautomate:/console/flow/run?workflowName=$workflowEncoded&inputArguments=$encoded"
}

#endregion

#region ─── Main Logic ─────────────────────────────────────────────────────────

Add-Type -AssemblyName System.Web

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host $Msg.Title -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Locate identity.html
$identityPath = Join-Path $PSScriptRoot "..\docs\identity.html"
$identityPath = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($identityPath)

Write-Log ($Msg.IdentityPath -f $identityPath)

if (-not (Test-Path $identityPath)) {
    Write-Log ($Msg.NotFound -f $identityPath) "ERROR"
    exit 1
}

$content = Get-Content $identityPath -Raw -Encoding UTF8
$changed = $false

# Update default format selection
if ($Format) {
    Write-Log $Msg.Updating
    
    # Update the selected attribute in format dropdown
    $pattern = '(<option value="' + $Format + '")>'
    $replacement = '<option value="' + $Format + '" selected>'
    
    # Remove any existing selected from format options
    $content = $content -replace '(<option value="(?:xlsx|csv|pdf|json|txt)")\s+selected>', '$1>'
    
    # Add selected to the chosen format
    $content = $content -replace $pattern, $replacement
    
    Write-Log ($Msg.FormatSet -f $Format) "OK"
    $changed = $true
}

# Update default region selection
if ($Region) {
    # Remove any existing selected from region options
    $content = $content -replace '(<option value="(?:SA|AE|KW|BH|OM|QA|ALL)"[^>]*)\s+selected>', '$1>'
    
    # Add selected to the chosen region
    $pattern = '(<option value="' + $Region + '"[^>]*)>'
    $replacement = '$1 selected>'
    $content = $content -replace $pattern, $replacement
    
    Write-Log ($Msg.RegionSet -f $Region) "OK"
    $changed = $true
}

# Generate and display PAD link
Write-Log $Msg.GeneratingLink
$fmt = if ($Format) { $Format } else { "xlsx" }
$rgn = if ($Region) { $Region } else { "SA" }
$padLink = New-PADLink -Workflow $WorkflowName -Fmt $fmt -Rgn $rgn
Write-Log ($Msg.LinkGenerated -f $padLink) "OK"

# Optionally update the workflow name in the HTML
if ($WorkflowName -ne "flow-report-export") {
    $content = $content -replace 'workflowName="[^"]*flow-report-export', ('workflowName="' + $WorkflowName)
    Write-Log ($Msg.WorkflowSet -f $WorkflowName) "OK"
    $changed = $true
}

# Save changes
if ($changed) {
    $content | Set-Content $identityPath -Encoding UTF8 -NoNewline
    Write-Log $Msg.Complete "OK"
} else {
    Write-Log $Msg.NoChanges
}

Write-Host ""
Write-Host "─── PAD Quick Link ────────────────────────────────────" -ForegroundColor DarkGray
Write-Host $padLink -ForegroundColor White
Write-Host "───────────────────────────────────────────────────────" -ForegroundColor DarkGray
Write-Host ""

# Return the link for piping
return $padLink

#endregion
