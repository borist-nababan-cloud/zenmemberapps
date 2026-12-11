param (
    [Parameter(Mandatory = $false)]
    [ValidateSet('prod', 'stag')]
    [string]$Env = 'prod'
)

$ErrorActionPreference = 'Stop'
$rootDir = Split-Path -Parent $PSScriptRoot
$envFile = Join-Path $rootDir '.env'

if (-not (Test-Path $envFile)) {
    Write-Error ".env file not found at $envFile"
    exit 1
}

# Parse .env without modifying the file on disk and without printing any secret keys
$profiles = @{
    stag = @{ URL = ''; KEY = '' }
    prod = @{ URL = ''; KEY = '' }
}
$currentSection = ''

foreach ($rawLine in Get-Content $envFile) {
    $line = $rawLine.Trim()
    if ($line -match 'Staging Environment') {
        $currentSection = 'stag'
        continue
    }
    if ($line -match 'Production Environment') {
        $currentSection = 'prod'
        continue
    }
    $clean = $line -replace '^#\s*', ''
    if ($clean -match '^(VITE_SUPABASE_URL|VITE_SUPABASE_ANON_KEY)\s*=\s*(.+)$') {
        $varName = $Matches[1]
        $varVal = $Matches[2].Trim().Trim('"').Trim("'")
        if ($varName -eq 'VITE_SUPABASE_URL') {
            if ($varVal -match 'ihdlwogvjfgawgsalgng') {
                $profiles.prod.URL = $varVal
                $currentSection = 'prod'
            } elseif ($varVal -match 'okchlapizmhoueeeldrh') {
                $profiles.stag.URL = $varVal
                $currentSection = 'stag'
            } elseif ($currentSection) {
                $profiles[$currentSection].URL = $varVal
            }
        } elseif ($varName -eq 'VITE_SUPABASE_ANON_KEY' -and $currentSection) {
            $profiles[$currentSection].KEY = $varVal
        }
    }
}

$expectedRef = if ($Env -eq 'prod') { 'ihdlwogvjfgawgsalgng' } else { 'okchlapizmhoueeeldrh' }
$forbiddenRef = if ($Env -eq 'prod') { 'okchlapizmhoueeeldrh' } else { 'ihdlwogvjfgawgsalgng' }
$targetUrl = $profiles[$Env].URL
$targetKey = $profiles[$Env].KEY

if (-not $targetUrl -or $targetUrl -notmatch $expectedRef) {
    Write-Error "Missing or invalid Supabase URL for environment '$Env' in .env (expected $expectedRef)."
    exit 1
}
if (-not $targetKey -or $targetKey.Length -lt 20) {
    Write-Error "Missing or invalid VITE_SUPABASE_ANON_KEY for environment '$Env' in .env."
    exit 1
}

# Inject process-scoped environment variables (never alters .env on disk)
$env:VITE_SUPABASE_URL = $targetUrl
$env:VITE_SUPABASE_ANON_KEY = $targetKey
$env:VITE_APP_MODE = if ($Env -eq 'prod') { 'PROD' } else { 'STAG' }
$env:VITE_SITE_URL = if ($Env -eq 'prod') { 'https://zenfamilyspa.com' } else { 'https://home.zenfamilyspa.id' }

$androidStudioJbr = 'C:\Program Files\Android\Android Studio\jbr'
if (Test-Path $androidStudioJbr) {
    $env:JAVA_HOME = $androidStudioJbr
    $env:PATH = "$androidStudioJbr\bin;$env:PATH"
}

Write-Host "=== Zen Members Android Release Build ===" -ForegroundColor Cyan
Write-Host "Target Mode   : $($env:VITE_APP_MODE)"
Write-Host "Supabase Host : $targetUrl"
Write-Host "Site URL      : $($env:VITE_SITE_URL)"

Push-Location $rootDir
try {
    Write-Host "`n[1/4] TypeScript check (npx tsc --noEmit)..." -ForegroundColor Yellow
    & npx tsc --noEmit
    if ($LASTEXITCODE -ne 0) { throw "TypeScript check failed with exit code $LASTEXITCODE" }

    Write-Host "`n[2/4] Vite web bundle (npm run build)..." -ForegroundColor Yellow
    & npm run build
    if ($LASTEXITCODE -ne 0) { throw "Vite build failed with exit code $LASTEXITCODE" }

    $distJs = Get-ChildItem (Join-Path $rootDir 'dist\assets') -Filter '*.js' -File
    $expectedHits = ($distJs | Select-String -Pattern $expectedRef -SimpleMatch | Measure-Object).Count
    $forbiddenHits = ($distJs | Select-String -Pattern $forbiddenRef -SimpleMatch | Measure-Object).Count
    if ($expectedHits -eq 0 -or $forbiddenHits -gt 0) {
        throw "Bundle environment mismatch! expectedRef($expectedRef)=$expectedHits, forbiddenRef($forbiddenRef)=$forbiddenHits"
    }
    Write-Host "Verified dist bundle points to $expectedRef ($expectedHits matches, 0 forbidden)." -ForegroundColor Green

    Write-Host "`n[3/4] Capacitor sync (npx cap sync android)..." -ForegroundColor Yellow
    & npx cap sync android
    if ($LASTEXITCODE -ne 0) { throw "Capacitor sync failed with exit code $LASTEXITCODE" }

    Write-Host "`n[4/4] Gradle clean bundleRelease assembleRelease..." -ForegroundColor Yellow
    Push-Location (Join-Path $rootDir 'android')
    try {
        & .\gradlew.bat clean bundleRelease assembleRelease
        if ($LASTEXITCODE -ne 0) { throw "Gradle build failed with exit code $LASTEXITCODE" }
    } finally {
        Pop-Location
    }

    $aabPath = Join-Path $rootDir 'android\app\build\outputs\bundle\release\app-release.aab'
    $apkPath = Join-Path $rootDir 'android\app\build\outputs\apk\release\app-release.apk'

    if (-not (Test-Path $aabPath)) { throw "Missing AAB output: $aabPath" }
    if (-not (Test-Path $apkPath)) { throw "Missing APK output: $apkPath" }

    $aabMB = [math]::Round((Get-Item $aabPath).Length / 1MB, 2)
    $apkMB = [math]::Round((Get-Item $apkPath).Length / 1MB, 2)

    $jarsigner = Get-Command jarsigner.exe -ErrorAction SilentlyContinue
    $sigStatus = 'SKIPPED (jarsigner not found)'
    if ($jarsigner) {
        & $jarsigner.Source -verify $aabPath | Out-Null
        if ($LASTEXITCODE -ne 0) { throw "jarsigner verification failed for $aabPath" }
        $sigStatus = 'VERIFIED'
    }

    Write-Host "`n=== BUILD SUMMARY ===" -ForegroundColor Green
    Write-Host "Mode      : $($env:VITE_APP_MODE) ($expectedRef)"
    Write-Host "AAB       : $aabPath ($aabMB MB)"
    Write-Host "APK       : $apkPath ($apkMB MB)"
    Write-Host "Signature : $sigStatus"
} finally {
    Pop-Location
}
