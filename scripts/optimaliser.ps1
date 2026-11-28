# Lager nettbildene i src/illustrasjoner/ fra originalene i illustrasjoner/original/.
# Figurer og ting beholder gjennomsiktighet (PNG, mindre), kart og bakgrunner blir JPEG.
# Klistremerkearkene ting-1..4 deles i 3x3 enkeltbilder.
# Kjør: powershell -ExecutionPolicy Bypass -File scripts/optimaliser.ps1

Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$src = Join-Path $root 'illustrasjoner\original'
$dst = Join-Path $root 'src\illustrasjoner'
New-Item -ItemType Directory -Force $dst | Out-Null

function Get-Encoder([string]$mime) {
  [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq $mime }
}

function Resize-Image([System.Drawing.Bitmap]$bmp, [int]$w, [int]$h, [bool]$alpha) {
  $fmt = if ($alpha) { [System.Drawing.Imaging.PixelFormat]::Format32bppPArgb } else { [System.Drawing.Imaging.PixelFormat]::Format24bppRgb }
  $out = New-Object System.Drawing.Bitmap $w, $h, $fmt
  $g = [System.Drawing.Graphics]::FromImage($out)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
  if (-not $alpha) { $g.Clear([System.Drawing.Color]::White) }
  $attr = New-Object System.Drawing.Imaging.ImageAttributes
  $attr.SetWrapMode([System.Drawing.Drawing2D.WrapMode]::TileFlipXY)
  $rect = New-Object System.Drawing.Rectangle 0, 0, $w, $h
  $g.DrawImage($bmp, $rect, 0, 0, $bmp.Width, $bmp.Height, [System.Drawing.GraphicsUnit]::Pixel, $attr)
  $g.Dispose()
  return $out
}

function Save-Png([System.Drawing.Bitmap]$bmp, [string]$path) {
  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
}

function Save-Jpeg([System.Drawing.Bitmap]$bmp, [string]$path, [int]$quality) {
  $enc = Get-Encoder 'image/jpeg'
  $params = New-Object System.Drawing.Imaging.EncoderParameters 1
  $params.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), $quality
  $bmp.Save($path, $enc, $params)
}

function Convert-Png([string]$name, [int]$size, [bool]$alpha) {
  $in = Join-Path $src "$name.png"
  if (-not (Test-Path $in)) { Write-Host "mangler: $name"; return }
  $bmp = [System.Drawing.Bitmap]::FromFile($in)
  $scale = $size / [Math]::Max($bmp.Width, $bmp.Height)
  $w = [int][Math]::Round($bmp.Width * $scale); $h = [int][Math]::Round($bmp.Height * $scale)
  $out = Resize-Image $bmp $w $h $alpha
  Save-Png $out (Join-Path $dst "$name.png")
  $out.Dispose(); $bmp.Dispose()
  Write-Host "png  $name ${w}x${h}"
}

function Convert-Jpeg([string]$name, [int]$width, [int]$quality) {
  $in = Join-Path $src "$name.png"
  if (-not (Test-Path $in)) { Write-Host "mangler: $name"; return }
  $bmp = [System.Drawing.Bitmap]::FromFile($in)
  $scale = $width / $bmp.Width
  $w = [int][Math]::Round($bmp.Width * $scale); $h = [int][Math]::Round($bmp.Height * $scale)
  $out = Resize-Image $bmp $w $h $false
  Save-Jpeg $out (Join-Path $dst "$name.jpg") $quality
  $out.Dispose(); $bmp.Dispose()
  Write-Host "jpeg $name ${w}x${h}"
}

# Deler et 3x3-ark i ni bilder. Hver rute beskjæres til innholdet, med litt luft rundt.
function Split-Sheet([string]$sheet, [string[]]$names, [int]$size) {
  $in = Join-Path $src "$sheet.png"
  if (-not (Test-Path $in)) { Write-Host "mangler: $sheet"; return }
  $bmp = [System.Drawing.Bitmap]::FromFile($in)
  $cw = [int]($bmp.Width / 3); $ch = [int]($bmp.Height / 3)
  for ($i = 0; $i -lt 9; $i++) {
    $cx = ($i % 3) * $cw; $cy = [int][Math]::Floor($i / 3) * $ch
    # Finn innholdets kant i ruten (alfa > 20).
    $minX = $cw; $minY = $ch; $maxX = -1; $maxY = -1
    for ($y = 0; $y -lt $ch; $y += 2) {
      for ($x = 0; $x -lt $cw; $x += 2) {
        if ($bmp.GetPixel($cx + $x, $cy + $y).A -gt 20) {
          if ($x -lt $minX) { $minX = $x }; if ($x -gt $maxX) { $maxX = $x }
          if ($y -lt $minY) { $minY = $y }; if ($y -gt $maxY) { $maxY = $y }
        }
      }
    }
    if ($maxX -lt 0) { Write-Host "tom rute $i i $sheet"; continue }
    $pad = 10
    $minX = [Math]::Max(0, $minX - $pad); $minY = [Math]::Max(0, $minY - $pad)
    $maxX = [Math]::Min($cw - 1, $maxX + $pad); $maxY = [Math]::Min($ch - 1, $maxY + $pad)
    $bw = $maxX - $minX + 1; $bh = $maxY - $minY + 1
    # Kvadratisk utsnitt rundt innholdet, så alle tingene får samme ramme.
    $side = [Math]::Max($bw, $bh)
    $ox = $cx + $minX - [int](($side - $bw) / 2); $oy = $cy + $minY - [int](($side - $bh) / 2)
    $cell = New-Object System.Drawing.Bitmap $side, $side, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($cell)
    $g.DrawImage($bmp, (New-Object System.Drawing.Rectangle 0, 0, $side, $side), $ox, $oy, $side, $side, [System.Drawing.GraphicsUnit]::Pixel)
    $g.Dispose()
    $out = Resize-Image $cell $size $size $true
    Save-Png $out (Join-Path $dst ($names[$i] + '.png'))
    $out.Dispose(); $cell.Dispose()
    Write-Host "png  $($names[$i]) ${size}x${size} (fra $sheet rute $i)"
  }
  $bmp.Dispose()
}

Convert-Jpeg 'kart' 1536 86
foreach ($b in 'hage', 'hus', 'mat', 'klinikk', 'skog', 'park') { Convert-Jpeg "bakgrunn-$b" 1536 82 }
foreach ($c in 'luther-noekkel', 'luther-sitter', 'luther-glad', 'luther-tenker', 'mina', 'mina-vindu', 'bongo', 'bongo-sjonglerer', 'selma', 'ulla') { Convert-Png $c 640 $true }
Convert-Png 'slange' 720 $true
foreach ($c in 'pokal', 'medalje', 'klistremerke-ramme') { Convert-Png $c 480 $true }

Split-Sheet 'ting-1' @('ting-kjeks', 'ting-eple', 'ting-stein', 'ting-froe', 'ting-brev', 'ting-konvolutt', 'ting-pute', 'ting-banan', 'ting-bolle') 320
Split-Sheet 'ting-2' @('ting-teppe', 'ting-plaster', 'ting-kopp', 'ting-kloss', 'ting-kongle', 'ting-lys', 'ting-stol', 'ting-ballong', 'ting-fat') 320
Split-Sheet 'ting-3' @('ting-lykt', 'ord-is', 'ord-mus', 'ord-lam', 'ord-sel', 'ord-sol', 'ord-sil', 'ord-lim', 'ord-ris') 320
Split-Sheet 'ting-4' @('ord-baal', 'ord-bil', 'ord-pil', 'ord-aal', 'ord-maane', 'ord-baer', 'ord-loev', 'ord-naal', 'ord-laas') 320

$total = (Get-ChildItem $dst -Include *.png, *.jpg -Recurse | Measure-Object Length -Sum).Sum
Write-Host ("Ferdig. Til sammen {0:N1} MB i src/illustrasjoner" -f ($total / 1MB))
