<#
.SYNOPSIS
تشغيل Power Automate Desktop flow بالاسم أو الـID مع دعم:
- لغات متعددة للرسائل (-Lang ar|en|fr|tr|de|es|auto)
- معاملات إدخال JSON
- تحقق من وجود ملف ناتج
- رفع تلقائي إلى Azure Blob Storage (AzCopy أو Az أو Azure CLI)

.DESCRIPTION
يبني Run URL تلقائيًا ويمرّر inputArguments بعد URL-encoding.
يحاول تشغيل PAD.Console.Host.exe؛ وإن لم يجده يستخدم Start-Process على الـURI.
يسجّل الطلب في artifacts/logs/ مع ختم زمني.

ملاحظة: يلزم Premium/Pay-as-you-go ومعرّف بيئة/اسم/ID صحيح.

.PARAMETER WorkflowName
اسم الـDesktop flow (بديل عن WorkflowId).

.PARAMETER WorkflowId
GUID الخاص بالـDesktop flow (بديل عن WorkflowName).

.PARAMETER EnvironmentId
معرّف البيئة (اختياري؛ إذا لم يُحدّد تُستخدم البيئة المحدّدة في Console).

.PARAMETER InputJson
نص JSON لسجل الإدخالات (أولوية أعلى من InputFile وInputObject).

.PARAMETER InputFile
مسار ملف JSON للمدخلات.

.PARAMETER InputObject
Hashtable/PSCustomObject للمدخلات وسيتم تحويله إلى JSON.

.PARAMETER TimeoutSec
مهلة انتظار لعملية PAD.Console.Host.exe (إن استُخدمت). الافتراضي 120 ثانية.

.PARAMETER Lang
لغة رسائل الإخراج: ar|en|fr|tr|de|es|auto (auto = حسب لغة النظام).

.PARAMETER RequiredArtifactPath
ملف ناتج محدّد يجب أن يوجد بعد التنفيذ.

.PARAMETER ArtifactGlob
نمط بحث بديل لاختيار أحدث ملف ناتج.

.PARAMETER UploadToAzure
فعّل الرفع التلقائي إلى Azure Blob Storage.

.PARAMETER StorageAccountName
اسم حساب التخزين في Azure.

.PARAMETER ContainerName
اسم الحاوية (الافتراضي: reports).

.PARAMETER DestPath
المسار داخل الحاوية.

.PARAMETER UseAzCopy
استخدم AzCopy بدلاً من Az PowerShell أو Azure CLI.

.PARAMETER TenantId
معرّف المستأجر لـ AzCopy login.

.EXAMPLE
.\scripts\run-pad.ps1 -WorkflowName "flow-report-export" -InputObject @{ date="2025-12-21"; format="xlsx" }

.EXAMPLE
.\scripts\run-pad.ps1 -WorkflowId "4d474acc-774b-..." -Lang de -UploadToAzure -StorageAccountName "cometxstgprod"
#>

[CmdletBinding()]
param(
  # --- تشغيل PAD ---
  [Parameter(ParameterSetName='ByName', Mandatory=$true)]
  [string]$WorkflowName,

  [Parameter(ParameterSetName='ById', Mandatory=$true)]
  [string]$WorkflowId,

  [string]$EnvironmentId,
  [string]$InputJson,
  [string]$InputFile,
  [object]$InputObject,
  [int]$TimeoutSec = 120,

  # --- اللغة ---
  [ValidateSet('ar','en','fr','tr','de','es','auto')]
  [string]$Lang = 'auto',

  # --- تحقق من وجود ملف ناتج ---
  [string]$RequiredArtifactPath,
  [string]$ArtifactGlob,

  # --- رفع إلى Azure ---
  [switch]$UploadToAzure,
  [string]$StorageAccountName,
  [string]$ContainerName = "reports",
  [string]$DestPath,
  [switch]$UseAzCopy,
  [string]$TenantId,
  [string]$SasToken,
  [string]$ConnectionString
)

$ErrorActionPreference = 'Stop'

# -------------------------
# رسائل متعددة اللغات
# -------------------------
$MSG = @{
  ar = @{
    RUN_URI       = "رابط التشغيل (URI):"
    MODE_EXE      = "وضع التشغيل: PAD.Console.Host.exe"
    MODE_URI      = "وضع التشغيل: تشغيل عبر URI"
    TIMEOUT       = "انتهت المهلة أثناء انتظار عملية PAD بعد {0} ثانية."
    EXIT_CODE     = "رمز الخروج:"
    DISPATCHED    = "تم إرسال الطلب إلى PAD."
    ARTIFACT_REQ  = "التحقق من وجود الملف المطلوب..."
    ARTIFACT_MISS = "❌ لم يتم العثور على الملف: {0}"
    ARTIFACT_HIT  = "✅ تم العثور على الملف: {0}"
    AZ_UPLOAD     = "رفع إلى Azure Blob Storage..."
    AZ_ARGERR     = "⚠️ يلزم -StorageAccountName و -ContainerName عند التفعيل -UploadToAzure."
    AZCOPY_LOGIN  = "تفويض AzCopy عبر Azure AD..."
    AZCOPY_CMD    = "تنفيذ أمر AzCopy copy..."
    AZ_PSH_MODE   = "استخدام PowerShell Az (UseConnectedAccount/RBAC)..."
    AZ_CLI_MODE   = "استخدام Azure CLI (--auth-mode login)..."
    AZ_DONE       = "✅ تم الرفع بنجاح: {0}"
    AZ_FALLBACK   = "AzCopy غير متوفر؛ سيتم استخدام بديل (Azure CLI أو Az PowerShell)."
  }
  en = @{
    RUN_URI       = "Run URI:"
    MODE_EXE      = "Mode: PAD.Console.Host.exe"
    MODE_URI      = "Mode: Start via URI"
    TIMEOUT       = "Timeout while waiting PAD process after {0} seconds."
    EXIT_CODE     = "Exit code:"
    DISPATCHED    = "Dispatched to PAD."
    ARTIFACT_REQ  = "Checking for required artifact..."
    ARTIFACT_MISS = "❌ Required artifact not found: {0}"
    ARTIFACT_HIT  = "✅ Artifact found: {0}"
    AZ_UPLOAD     = "Uploading to Azure Blob Storage..."
    AZ_ARGERR     = "⚠️ -StorageAccountName and -ContainerName are required when -UploadToAzure is set."
    AZCOPY_LOGIN  = "Authorizing AzCopy via Azure AD..."
    AZCOPY_CMD    = "Executing AzCopy copy command..."
    AZ_PSH_MODE   = "Using PowerShell Az (UseConnectedAccount/RBAC)..."
    AZ_CLI_MODE   = "Using Azure CLI (--auth-mode login)..."
    AZ_DONE       = "✅ Upload completed: {0}"
    AZ_FALLBACK   = "AzCopy not found; will use fallback (Azure CLI or Az PowerShell)."
  }
  fr = @{
    RUN_URI       = "URI d'exécution :"
    MODE_EXE      = "Mode : PAD.Console.Host.exe"
    MODE_URI      = "Mode : démarrage via URI"
    TIMEOUT       = "Expiration du délai après {0} secondes."
    EXIT_CODE     = "Code de sortie :"
    DISPATCHED    = "Demande envoyée à PAD."
    ARTIFACT_REQ  = "Vérification du fichier requis..."
    ARTIFACT_MISS = "❌ Fichier requis introuvable : {0}"
    ARTIFACT_HIT  = "✅ Fichier trouvé : {0}"
    AZ_UPLOAD     = "Téléversement vers Azure Blob Storage..."
    AZ_ARGERR     = "⚠️ -StorageAccountName et -ContainerName sont requis avec -UploadToAzure."
    AZCOPY_LOGIN  = "Autorisation AzCopy via Azure AD..."
    AZCOPY_CMD    = "Exécution de la commande AzCopy copy..."
    AZ_PSH_MODE   = "Utilisation de PowerShell Az (UseConnectedAccount/RBAC)..."
    AZ_CLI_MODE   = "Utilisation de Azure CLI (--auth-mode login)..."
    AZ_DONE       = "✅ Téléversement réussi : {0}"
    AZ_FALLBACK   = "AzCopy introuvable ; utilisation de remplacement."
  }
  tr = @{
    RUN_URI       = "Çalıştırma URI'si:"
    MODE_EXE      = "Mod: PAD.Console.Host.exe"
    MODE_URI      = "Mod: URI ile başlat"
    TIMEOUT       = "{0} saniye sonra zaman aşımı."
    EXIT_CODE     = "Çıkış kodu:"
    DISPATCHED    = "İstek PAD'e gönderildi."
    ARTIFACT_REQ  = "Gerekli dosya kontrol ediliyor..."
    ARTIFACT_MISS = "❌ Gerekli dosya bulunamadı: {0}"
    ARTIFACT_HIT  = "✅ Dosya bulundu: {0}"
    AZ_UPLOAD     = "Azure Blob Storage'a yükleniyor..."
    AZ_ARGERR     = "⚠️ -UploadToAzure ile -StorageAccountName ve -ContainerName gerekli."
    AZCOPY_LOGIN  = "AzCopy Azure AD ile yetkilendiriliyor..."
    AZCOPY_CMD    = "AzCopy copy komutu çalıştırılıyor..."
    AZ_PSH_MODE   = "PowerShell Az kullanılıyor (UseConnectedAccount/RBAC)..."
    AZ_CLI_MODE   = "Azure CLI kullanılıyor (--auth-mode login)..."
    AZ_DONE       = "✅ Yükleme tamamlandı: {0}"
    AZ_FALLBACK   = "AzCopy bulunamadı; yedek kullanılacak."
  }
  de = @{
    RUN_URI       = "Ausführungs-URI:"
    MODE_EXE      = "Modus: PAD.Console.Host.exe"
    MODE_URI      = "Modus: Start über URI"
    TIMEOUT       = "Zeitüberschreitung nach {0} Sekunden."
    EXIT_CODE     = "Exit-Code:"
    DISPATCHED    = "Anfrage an PAD gesendet."
    ARTIFACT_REQ  = "Erforderliche Datei wird geprüft..."
    ARTIFACT_MISS = "❌ Erforderliche Datei nicht gefunden: {0}"
    ARTIFACT_HIT  = "✅ Datei gefunden: {0}"
    AZ_UPLOAD     = "Upload zu Azure Blob Storage..."
    AZ_ARGERR     = "⚠️ Bei -UploadToAzure sind -StorageAccountName und -ContainerName erforderlich."
    AZCOPY_LOGIN  = "AzCopy über Azure AD autorisieren..."
    AZCOPY_CMD    = "AzCopy copy-Befehl wird ausgeführt..."
    AZ_PSH_MODE   = "PowerShell Az wird verwendet (UseConnectedAccount/RBAC)..."
    AZ_CLI_MODE   = "Azure CLI wird verwendet (--auth-mode login)..."
    AZ_DONE       = "✅ Upload erfolgreich: {0}"
    AZ_FALLBACK   = "AzCopy nicht gefunden; Fallback wird verwendet."
  }
  es = @{
    RUN_URI       = "URI de ejecución:"
    MODE_EXE      = "Modo: PAD.Console.Host.exe"
    MODE_URI      = "Modo: inicio vía URI"
    TIMEOUT       = "Tiempo agotado después de {0} segundos."
    EXIT_CODE     = "Código de salida:"
    DISPATCHED    = "Solicitud enviada a PAD."
    ARTIFACT_REQ  = "Verificando el archivo requerido..."
    ARTIFACT_MISS = "❌ Archivo requerido no encontrado: {0}"
    ARTIFACT_HIT  = "✅ Archivo encontrado: {0}"
    AZ_UPLOAD     = "Subiendo a Azure Blob Storage..."
    AZ_ARGERR     = "⚠️ -StorageAccountName y -ContainerName son obligatorios con -UploadToAzure."
    AZCOPY_LOGIN  = "Autorizando AzCopy mediante Azure AD..."
    AZCOPY_CMD    = "Ejecutando comando AzCopy copy..."
    AZ_PSH_MODE   = "Usando PowerShell Az (UseConnectedAccount/RBAC)..."
    AZ_CLI_MODE   = "Usando Azure CLI (--auth-mode login)..."
    AZ_DONE       = "✅ Carga completada: {0}"
    AZ_FALLBACK   = "AzCopy no encontrado; se usará alternativa."
  }
}

# --- اكتشاف اللغة تلقائيًا ---
if ($Lang -eq 'auto') {
  $sysLang = [System.Globalization.CultureInfo]::CurrentUICulture.TwoLetterISOLanguageName
  if ($MSG.ContainsKey($sysLang)) {
    $Lang = $sysLang
  } else {
    $Lang = 'en'  # الافتراضي
  }
}

function M([string]$key, [array]$fmtArgs) {
  $text = $MSG[$Lang][$key]
  if ($fmtArgs -and $fmtArgs.Count -gt 0) { 
    return [string]::Format($text, $fmtArgs) 
  } else { 
    return $text 
  }
}

# --- تحضير مجلدات artifacts/logs ---
$Root = (Get-Location).Path
$ArtifactsDir = Join-Path $Root "artifacts"
$LogDir = Join-Path $ArtifactsDir "logs"
$ReportsDir = Join-Path $ArtifactsDir "reports"
$null = New-Item -ItemType Directory -Force -Path $ArtifactsDir, $LogDir, $ReportsDir

function UrlEncode([string]$s) { 
  return [System.Uri]::EscapeDataString($s) 
}

# --- إعداد inputArguments ---
$inputPayload = $null
if ($InputJson) {
  $inputPayload = $InputJson
} elseif ($InputFile) {
  if (!(Test-Path $InputFile)) { throw "InputFile not found: $InputFile" }
  $inputPayload = Get-Content $InputFile -Raw
} elseif ($InputObject) {
  $inputPayload = ($InputObject | ConvertTo-Json -Depth 10 -Compress)
}

# --- بناء URI ---
$baseUri = "ms-powerautomate:/console/flow/run?"
$queryKvp = [System.Collections.Generic.List[string]]::new()

if ($PSCmdlet.ParameterSetName -eq 'ByName') {
  $queryKvp.Add("workflowName=$(UrlEncode $WorkflowName)")
} else {
  $queryKvp.Add("workflowId=$(UrlEncode $WorkflowId)")
}
if ($EnvironmentId) { $queryKvp.Add("environmentId=$(UrlEncode $EnvironmentId)") }
if ($inputPayload)  { $queryKvp.Add("inputArguments=$(UrlEncode $inputPayload)") }

$runUri = $baseUri + ($queryKvp -join "&")

# --- ملف لوج ---
$ts = (Get-Date).ToString("yyyyMMdd_HHmmss")
$logPath = Join-Path $LogDir "runpad_$ts.log"

"[$(Get-Date -Format o)] $(M 'RUN_URI') $runUri" | Out-File -FilePath $logPath -Encoding UTF8
Write-Host "$(M 'RUN_URI') $runUri" -ForegroundColor Cyan

# --- البحث عن PAD.Console.Host.exe ---
$candidates = @(
  "C:\Program Files (x86)\Power Automate Desktop\PAD.Console.Host.exe",
  "C:\Program Files (x86)\Power Automate Desktop\dotnet\PAD.Console.Host.exe",
  "$env:LOCALAPPDATA\Microsoft\Power Automate Desktop\PAD.Console.Host.exe"
)
$padExe = $candidates | Where-Object { Test-Path $_ } | Select-Object -First 1

$exitCode = 0

if ($padExe) {
  Write-Host (M 'MODE_EXE') -ForegroundColor Green
  "[$(Get-Date -Format o)] $(M 'MODE_EXE') ($padExe)" | Out-File -FilePath $logPath -Append -Encoding UTF8
  
  $psi = New-Object System.Diagnostics.ProcessStartInfo
  $psi.FileName = $padExe
  $psi.Arguments = "`"$runUri`""
  $psi.RedirectStandardOutput = $true
  $psi.RedirectStandardError  = $true
  $psi.UseShellExecute = $false
  
  $p = [System.Diagnostics.Process]::Start($psi)
  $ok = $p.WaitForExit($TimeoutSec * 1000)
  
  if (-not $ok) {
    $msg = M 'TIMEOUT' @($TimeoutSec)
    Write-Warning $msg
    "[$(Get-Date -Format o)] $msg" | Out-File -FilePath $logPath -Append -Encoding UTF8
    try { $p.Kill() } catch {}
    exit 124
  }
  
  $exitCode = $p.ExitCode
  "[$(Get-Date -Format o)] $(M 'EXIT_CODE') $exitCode" | Out-File -FilePath $logPath -Append -Encoding UTF8
  "---- STDOUT ----`n$($p.StandardOutput.ReadToEnd())" | Out-File -FilePath $logPath -Append -Encoding UTF8
  "---- STDERR ----`n$($p.StandardError.ReadToEnd())"  | Out-File -FilePath $logPath -Append -Encoding UTF8
  
  Write-Host "$(M 'EXIT_CODE') $exitCode"
} else {
  Write-Host (M 'MODE_URI') -ForegroundColor Yellow
  "[$(Get-Date -Format o)] $(M 'MODE_URI')" | Out-File -FilePath $logPath -Append -Encoding UTF8
  
  Start-Process $runUri | Out-Null
  
  "[$(Get-Date -Format o)] $(M 'DISPATCHED')" | Out-File -FilePath $logPath -Append -Encoding UTF8
  Write-Host (M 'DISPATCHED') -ForegroundColor Green
}

# -------------------------
# تحقق من وجود الملف الناتج
# -------------------------
$artifact = $null

if ($RequiredArtifactPath -or $ArtifactGlob) {
  Write-Host (M 'ARTIFACT_REQ') -ForegroundColor Cyan
  
  if ($RequiredArtifactPath) {
    if (Test-Path $RequiredArtifactPath) {
      $artifact = (Resolve-Path $RequiredArtifactPath).Path
      Write-Host (M 'ARTIFACT_HIT' @($artifact)) -ForegroundColor Green
    } else {
      Write-Warning (M 'ARTIFACT_MISS' @($RequiredArtifactPath))
      exit 2
    }
  } elseif ($ArtifactGlob) {
    $files = Get-ChildItem -File -Path $ArtifactGlob -ErrorAction SilentlyContinue | 
             Sort-Object LastWriteTime -Descending
    if ($files -and $files.Count -gt 0) {
      $artifact = $files[0].FullName
      Write-Host (M 'ARTIFACT_HIT' @($artifact)) -ForegroundColor Green
    } else {
      Write-Warning (M 'ARTIFACT_MISS' @($ArtifactGlob))
      exit 2
    }
  }
}

# -------------------------
# رفع تلقائي إلى Azure
# -------------------------
if ($UploadToAzure) {
  if (-not $StorageAccountName -or -not $ContainerName) {
    Write-Warning (M 'AZ_ARGERR')
    exit 3
  }
  
  if (-not $artifact) {
    Write-Warning (M 'ARTIFACT_MISS' @("No artifact specified"))
    exit 2
  }
  
  Write-Host (M 'AZ_UPLOAD') -ForegroundColor Cyan
  
  # تحديد اسم blob الهدف
  $blobName = $DestPath
  if (-not $blobName) {
    $dt = Get-Date
    $fileName = Split-Path $artifact -Leaf
    $blobName = "reports/$($dt.ToString('yyyy'))/$($dt.ToString('MM'))/$fileName"
  }
  
  $blobUrl = "https://$StorageAccountName.blob.core.windows.net/$ContainerName/$blobName"
  
  # --- AzCopy (الأفضل للملفات الكبيرة) ---
  if ($UseAzCopy) {
    $azcopy = Get-Command azcopy -ErrorAction SilentlyContinue
    if ($azcopy) {
      Write-Host (M 'AZCOPY_LOGIN') -ForegroundColor Yellow
      
      if ($TenantId) {
        & azcopy login --tenant-id $TenantId 2>&1 | Out-Null
      } else {
        & azcopy login 2>&1 | Out-Null
      }
      
      Write-Host (M 'AZCOPY_CMD') -ForegroundColor Yellow
      & azcopy copy $artifact $blobUrl --overwrite=true
      
      if ($LASTEXITCODE -eq 0) {
        Write-Host (M 'AZ_DONE' @($blobUrl)) -ForegroundColor Green
        exit 0
      } else {
        exit $LASTEXITCODE
      }
    } else {
      Write-Host (M 'AZ_FALLBACK') -ForegroundColor Yellow
    }
  }
  
  # --- Azure CLI ---
  $azCli = Get-Command az -ErrorAction SilentlyContinue
  if ($azCli) {
    Write-Host (M 'AZ_CLI_MODE') -ForegroundColor Yellow
    
    $cliArgs = @(
      'storage', 'blob', 'upload',
      '--auth-mode', 'login',
      '--account-name', $StorageAccountName,
      '--container-name', $ContainerName,
      '--file', $artifact,
      '--name', $blobName,
      '--overwrite'
    )
    
    & az @cliArgs
    
    if ($LASTEXITCODE -eq 0) {
      Write-Host (M 'AZ_DONE' @($blobUrl)) -ForegroundColor Green
      exit 0
    } else {
      exit $LASTEXITCODE
    }
  }
  
  # --- PowerShell Az (Fallback) ---
  Write-Host (M 'AZ_PSH_MODE') -ForegroundColor Yellow
  
  try {
    $ctx = New-AzStorageContext -StorageAccountName $StorageAccountName -UseConnectedAccount
    New-AzStorageContainer -Name $ContainerName -Context $ctx -ErrorAction SilentlyContinue | Out-Null
    Set-AzStorageBlobContent -File $artifact -Container $ContainerName -Blob $blobName -Context $ctx -Force | Out-Null
    
    Write-Host (M 'AZ_DONE' @($blobUrl)) -ForegroundColor Green
    exit 0
  } catch {
    Write-Error $_
    exit 10
  }
}

exit $exitCode
