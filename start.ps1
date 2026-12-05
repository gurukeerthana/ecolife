$ErrorActionPreference = "Stop"

$phpExe = "C:\xampp\php\php.exe"
$mysqlExe = "C:\xampp\mysql\bin\mysql.exe"
$mysqldExe = "C:\xampp\mysql\bin\mysqld.exe"

if (-not (Test-Path $phpExe)) {
    $cmd = Get-Command php -ErrorAction SilentlyContinue
    if ($cmd) {
        $phpExe = $cmd.Source
    } else {
        Write-Error "PHP was not found at C:\xampp\php\php.exe or in PATH. Install XAMPP or PHP 8+."
    }
}

# Ensure uploads directory exists
$uploadsDir = Join-Path $PSScriptRoot "uploads"
if (-not (Test-Path $uploadsDir)) {
    New-Item -ItemType Directory -Path $uploadsDir | Out-Null
}

# Start MySQL if port 3306 is not listening
$mysqlListening = Get-NetTCPConnection -LocalPort 3306 -ErrorAction SilentlyContinue
if (-not $mysqlListening -and (Test-Path $mysqldExe)) {
    Write-Host "Starting XAMPP MySQL..."
    Start-Process -FilePath $mysqldExe -WindowStyle Hidden
    Start-Sleep -Seconds 2
}

# Initialize database schema if mysql CLI is available
if (Test-Path $mysqlExe) {
    $schemaPath = Join-Path $PSScriptRoot "backend\schema.sql"
    Get-Content $schemaPath -Raw | & $mysqlExe -u root
}

Write-Host "Starting EcoLife PHP server at http://127.0.0.1:8080/index.html"
& $phpExe -S 127.0.0.1:8080 -t $PSScriptRoot
