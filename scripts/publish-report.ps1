<#
.SYNOPSIS
رفع آخر تقرير من artifacts/reports/ إلى Azure Blob Storage.

.DESCRIPTION
يبحث عن أحدث ملف في مجلد artifacts/reports/ ويرفعه تلقائيًا إلى Azure.
يدعم AzCopy, Azure CLI, و PowerShell Az.

.PARAMETER StorageAccountName
اسم حساب التخزين في Azure.

.PARAMETER ContainerName
اسم الحاوية (الافتراضي: reports).

.PARAMETER FilePattern
نمط البحث عن الملفات (الافتراضي: *.xlsx).

.PARAMETER Lang
لغة الرسائل: ar|en|auto.

.EXAMPLE
.\publish-report.ps1 -StorageAccountName "cometxstgprod" -ContainerName "reports"

.EXAMPLE
.\publish-report.ps1 -StorageAccountName "cometxstgdev" -FilePattern "*.pdf" -Lang en
#>

[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)]
  [string]$StorageAccountName,
  
  [string]$ContainerName = "reports",
  [string]$FilePattern = "*.xlsx",
  
  [ValidateSet('ar','en','auto')]
  [string]$Lang = 'auto',
  
  [string]$TenantId,
  [switch]$UseAzCopy
)

$ErrorActionPreference = 'Stop'

# --- رسائل متعددة اللغات ---
$MSG = @{
  ar = @{
    SEARCH     = "البحث عن أحدث ملف..."
    NOT_FOUND  = "❌ لم يتم العثور على ملفات تطابق النمط: {0}"
    FOUND      = "✅ تم العثور على: {0}"
    UPLOADING  = "⬆️ جاري الرفع إلى Azure..."
    SUCCESS    = "✅ تم الرفع بنجاح: {0}"
    ERROR      = "❌ فشل الرفع: {0}"
  }
  en = @{
    SEARCH     = "Searching for latest file..."
    NOT_FOUND  = "❌ No files found matching pattern: {0}"
    FOUND      = "✅ Found: {0}"
    UPLOADING  = "⬆️ Uploading to Azure..."
    SUCCESS    = "✅ Upload successful: {0}"
    ERROR      = "❌ Upload failed: {0}"
  }
}

if ($Lang -eq 'auto') {
  $sysLang = [System.Globalization.CultureInfo]::CurrentUICulture.TwoLetterISOLanguageName
  $Lang = if ($MSG.ContainsKey($sysLang)) { $sysLang } else { 'en' }
}

function M([string]$key, [array]$args) {
  $text = $MSG[$Lang][$key]
  if ($args) { return [string]::Format($text, $args) } else { return $text }
}

# --- البحث عن أحدث ملف ---
$reportsDir = Join-Path (Get-Location).Path "artifacts\reports"
if (-not (Test-Path $reportsDir)) {
  New-Item -ItemType Directory -Path $reportsDir -Force | Out-Null
}

Write-Host (M 'SEARCH') -ForegroundColor Cyan

$searchPath = Join-Path $reportsDir $FilePattern
$files = Get-ChildItem -File -Path $searchPath -ErrorAction SilentlyContinue | 
         Sort-Object LastWriteTime -Descending

if (-not $files -or $files.Count -eq 0) {
  Write-Warning (M 'NOT_FOUND' @($FilePattern))
  exit 1
}

$latestFile = $files[0].FullName
Write-Host (M 'FOUND' @($latestFile)) -ForegroundColor Green

# --- تحديد مسار Blob ---
$dt = Get-Date
$fileName = Split-Path $latestFile -Leaf
$blobName = "reports/$($dt.ToString('yyyy'))/$($dt.ToString('MM'))/$fileName"
$blobUrl = "https://$StorageAccountName.blob.core.windows.net/$ContainerName/$blobName"

Write-Host (M 'UPLOADING') -ForegroundColor Yellow

# --- رفع الملف ---
try {
  # AzCopy
  if ($UseAzCopy -and (Get-Command azcopy -ErrorAction SilentlyContinue)) {
    if ($TenantId) {
      & azcopy login --tenant-id $TenantId 2>&1 | Out-Null
    }
    & azcopy copy $latestFile $blobUrl --overwrite=true
    if ($LASTEXITCODE -eq 0) {
      Write-Host (M 'SUCCESS' @($blobUrl)) -ForegroundColor Green
      exit 0
    }
  }
  
  # Azure CLI
  if (Get-Command az -ErrorAction SilentlyContinue) {
    & az storage blob upload `
      --auth-mode login `
      --account-name $StorageAccountName `
      --container-name $ContainerName `
      --file $latestFile `
      --name $blobName `
      --overwrite
    
    if ($LASTEXITCODE -eq 0) {
      Write-Host (M 'SUCCESS' @($blobUrl)) -ForegroundColor Green
      exit 0
    }
  }
  
  # PowerShell Az
  $ctx = New-AzStorageContext -StorageAccountName $StorageAccountName -UseConnectedAccount
  New-AzStorageContainer -Name $ContainerName -Context $ctx -ErrorAction SilentlyContinue | Out-Null
  Set-AzStorageBlobContent -File $latestFile -Container $ContainerName -Blob $blobName -Context $ctx -Force | Out-Null
  
  Write-Host (M 'SUCCESS' @($blobUrl)) -ForegroundColor Green
  exit 0
  
} catch {
  Write-Error (M 'ERROR' @($_.Exception.Message))
  exit 1
}
