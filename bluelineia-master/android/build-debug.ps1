# Script de build Android pour Blue Line IA
# Requis : junction C:\blia -> mobile directory (creee automatiquement si absente)

param(
    [string]$Task = "assembleDebug"
)

$MobileDir = Split-Path -Parent $PSScriptRoot
$BliaJunction = "C:\blia"

# Create junction if missing
if (-not (Test-Path $BliaJunction)) {
    Write-Host "Creation junction C:\blia -> $MobileDir"
    New-Item -ItemType Junction -Path $BliaJunction -Target $MobileDir | Out-Null
}

# Set Android SDK path
$env:ANDROID_HOME = "C:\Users\wowo styve\AppData\Local\Android\Sdk"
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME

# Kill stray java processes to release file locks
$javaProcs = Get-Process -Name "java","cmake","ninja" -ErrorAction SilentlyContinue
if ($javaProcs) {
    Write-Host "Arret des processus Java/CMake residuels..."
    $javaProcs | Stop-Process -Force -Confirm:$false
    Start-Sleep -Seconds 2
}

# Run from junction path (shorter paths required for CMake on Windows)
Write-Host "Build depuis C:\blia\android ($Task)..."
Set-Location "$BliaJunction\android"
.\gradlew.bat $Task --no-daemon
