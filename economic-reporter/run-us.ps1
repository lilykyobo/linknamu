# 미국 경제 리포트 — 오전 7시 KST
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
. "$scriptDir\credentials.ps1"
$env:REPORT_MODE        = "us"
$env:CREDENTIALS_FILE   = "$scriptDir\credentials.ps1"
python "$scriptDir\reporter.py"
