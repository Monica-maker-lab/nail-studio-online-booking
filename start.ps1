$env:Path = "C:\pgsql\bin;C:\node;" + $env:Path
$env:DATABASE_URL = "postgres://nagel:nagel@localhost:5432/nagelstudio"
if (Test-Path "$PSScriptRoot\local.ps1") { . "$PSScriptRoot\local.ps1" }
pg_ctl -D C:\pgdata status | Out-Null
if ($LASTEXITCODE -ne 0) { pg_ctl -D C:\pgdata -l C:\pgdata\server.log start }
node --watch server/app.js