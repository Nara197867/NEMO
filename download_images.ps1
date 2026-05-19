Set-Location "c:\Users\ranak\Downloads\nemo-app-yassine\nemo all files"

$articles = @(
  @{id="t3";  title="Leatherback_sea_turtle"},
  @{id="t5";  title="Kemp's_ridley_sea_turtle"},
  @{id="t8";  title="Diamondback_terrapin"},
  @{id="t9";  title="Black_sea_turtle"},
  @{id="t10"; title="Green_sea_turtle"},
  @{id="f2";  title="Clownfish"},
  @{id="f3";  title="Palette_surgeonfish"},
  @{id="f5";  title="Oceanic_manta_ray"},
  @{id="f6";  title="Scalloped_hammerhead"},
  @{id="f7";  title="Lionfish"},
  @{id="f10"; title="Moray_eel"},
  @{id="m5";  title="Manatee"},
  @{id="m6";  title="Sea_otter"},
  @{id="m7";  title="California_sea_lion"},
  @{id="m8";  title="Narwhal"},
  @{id="m9";  title="Beluga_whale"},
  @{id="m10"; title="Dugong"},
  @{id="i1";  title="Giant_Pacific_octopus"},
  @{id="i2";  title="Box_jellyfish"},
  @{id="i3";  title="Giant_squid"},
  @{id="i4";  title="Caribbean_spiny_lobster"},
  @{id="i5";  title="Moon_jellyfish"},
  @{id="i7";  title="Blue-ringed_octopus"},
  @{id="i8";  title="Mantis_shrimp"},
  @{id="i9";  title="Portuguese_man_o'_war"},
  @{id="i10"; title="Crown-of-thorns_starfish"},
  @{id="c2";  title="Elkhorn_coral"},
  @{id="c3";  title="Staghorn_coral"},
  @{id="c4";  title="Pillar_coral"},
  @{id="c5";  title="Table_coral"},
  @{id="c6";  title="Sea_fan"},
  @{id="c7";  title="Plerogyra_sinuosa"},
  @{id="c8";  title="Fungiidae"},
  @{id="c9";  title="Fire_coral"},
  @{id="c10"; title="Star_coral"}
)

$headers = @{
    "User-Agent" = "NemoAppBot/1.0 (mailto:ranak@example.com)"
}

if (-not (Test-Path "public\marine")) { New-Item -ItemType Directory -Path "public\marine" -Force }

foreach ($item in $articles) {
  $outPath = "public\marine\$($item.id).jpg"
  if ((Test-Path $outPath) -and (Get-Item $outPath).Length -gt 5000) {
    Write-Host "SKIP $($item.id)"
    continue
  }
  Start-Sleep -Milliseconds 300
  try {
    $apiUrl = "https://en.wikipedia.org/api/rest_v1/page/summary/" + [Uri]::EscapeDataString($item.title)
    $resp = Invoke-RestMethod -Uri $apiUrl -Headers $headers -TimeoutSec 30 -ErrorAction Stop
    $imgUrl = $resp.originalimage.source
    if (-not $imgUrl) { $imgUrl = $resp.thumbnail.source }
    if (-not $imgUrl) {
      Write-Host "NO_IMG $($item.id) ($($item.title))"
      continue
    }
    Invoke-WebRequest -Uri $imgUrl -OutFile $outPath -Headers $headers -MaximumRedirection 5 -TimeoutSec 30 -ErrorAction Stop
    $size = (Get-Item $outPath).Length
    Write-Host "OK $($item.id) ($size bytes) from $imgUrl"
  } catch {
    Write-Host "FAIL $($item.id): $($_.Exception.Message)"
  }
}

Write-Host "`n=== FINAL CHECK ==="
$ids = "t1","t2","t3","t4","t5","t6","t7","t8","t9","t10","f1","f2","f3","f4","f5","f6","f7","f8","f9","f10","m1","m2","m3","m4","m5","m6","m7","m8","m9","m10","i1","i2","i3","i4","i5","i6","i7","i8","i9","i10","c1","c2","c3","c4","c5","c6","c7","c8","c9","c10"
$good = @(); $bad = @()
foreach ($id in $ids) {
  $p = "public\marine\$id.jpg"
  if ((Test-Path $p) -and (Get-Item $p).Length -gt 5000) { $good += $id } else { $bad += $id }
}
Write-Host "GOOD ($($good.Count)): $($good -join ', ')"
Write-Host "MISSING ($($bad.Count)): $($bad -join ', ')"
