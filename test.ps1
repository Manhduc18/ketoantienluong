$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
dotnet build LedgerPay.csproj -c Release
if ($LASTEXITCODE -ne 0) { throw 'Build failed' }
& '.\bin\Release\net48\LedgerPay.exe' --test | Out-Null
$code = $LASTEXITCODE
Get-Content '.\obj\checks.txt' -Encoding UTF8
if ($code -ne 0) { throw 'Integration test failed' }
