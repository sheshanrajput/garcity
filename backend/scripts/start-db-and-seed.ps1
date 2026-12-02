$ErrorActionPreference = "Continue"

$pgBin = "C:\Program Files\PostgreSQL\18\bin"
$dataDir = "d:\office\garcity\backend\postgres_data"
$port = 5433

Write-Host "1. Checking PostgreSQL on port $port..."
$ready = & "$pgBin\pg_isready.exe" -h 127.0.0.1 -p $port -U postgres 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "Starting PostgreSQL cluster..."
    & "$pgBin\pg_ctl.exe" -D $dataDir -l "$dataDir\server.log" start
    Start-Sleep -Seconds 2
}

Write-Host "2. Creating database garcity_db if not exists..."
& "$pgBin\createdb.exe" -h 127.0.0.1 -p $port -U postgres garcity_db 2>&1

Write-Host "3. Pushing Prisma schema to PostgreSQL..."
Set-Location "d:\office\garcity\backend"
npx prisma db push --skip-generate

Write-Host "4. Seeding data..."
node prisma/seed.js
