$ErrorActionPreference = 'Stop'
$checks = @(
  @{ Name = 'Web'; Url = 'http://localhost:3031' },
  @{ Name = 'API health'; Url = 'http://localhost:4031/api/v1/health' },
  @{ Name = 'Media health'; Url = 'http://localhost:8031/health' },
  @{ Name = 'Demo MP4'; Url = 'http://localhost:4031/media/demo.mp4' }
)
foreach ($check in $checks) {
  try {
    $response = Invoke-WebRequest -Uri $check.Url -Method Get -TimeoutSec 15 -UseBasicParsing
    Write-Host "PASS $($check.Name): HTTP $([int]$response.StatusCode)" -ForegroundColor Green
  } catch {
    Write-Host "FAIL $($check.Name): $($_.Exception.Message)" -ForegroundColor Red
    throw
  }
}
Write-Host 'Smoke checks completed. Sign in with viewer@streamsphere.test / StreamSphere123!.' -ForegroundColor Cyan
