# Testversion (14.12.2026): kopiert den Ordner "mathe-trainer-test" nach "test" im Repository und lädt ihn hoch.
# Die Arbeitsversion (Ordner "online") wird dabei NICHT verändert.
$src = "C:\Users\petru\Documents\Claude Code\mathe-trainer-test"
$dst = Join-Path $PSScriptRoot "test"
New-Item -ItemType Directory -Force $dst | Out-Null
Get-ChildItem $src -File | Where-Object { $_.Extension -in ".html",".js",".json" } | ForEach-Object { Copy-Item $_.FullName (Join-Path $dst $_.Name) -Force }
foreach ($d in "turm","turm\klein","logo","advent","post","rallye","heft","zoo","expedition") {
  $s = Join-Path $src ("bilder\" + $d); if (Test-Path $s) {
    New-Item -ItemType Directory -Force (Join-Path $dst ("bilder\" + $d)) | Out-Null
    Get-ChildItem $s -File | Where-Object { $_.Extension -in ".webp",".png",".jpg",".json" } | ForEach-Object { Copy-Item $_.FullName (Join-Path $dst ("bilder\" + $d + "\" + $_.Name)) -Force } } }
Set-Location $PSScriptRoot
git add -- test
git commit -m ("Testversion " + (Get-Date -Format "dd.MM.yyyy HH:mm")) -- test 2>$null
git push
"Fertig - Testversion unter .../mathe-trainer/test/ in 1-2 Minuten."
