@echo off
setlocal
cd /d "%~dp0"
dotnet build LedgerPay.csproj -c Release
if errorlevel 1 (
  echo Check .NET SDK and .NET Framework 4.8 Developer Pack.
  pause
  exit /b 1
)
start "" "bin\Release\net48\LedgerPay.exe"
