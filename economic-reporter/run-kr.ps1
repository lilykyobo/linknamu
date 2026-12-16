# 한국 경제 리포트 — 오후 4시 KST
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
. "$scriptDir\credentials.ps1"
$env:REPORT_MODE = "kr"
python "$scriptDir\reporter.py"
