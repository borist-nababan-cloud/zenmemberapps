$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$rootDir = Split-Path -Parent $PSScriptRoot
$publicDir = Join-Path $rootDir "public"
$resDir = Join-Path $rootDir "android\app\src\main\res"
$storeDir = Join-Path $rootDir "store-assets"
New-Item -ItemType Directory -Force -Path $storeDir | Out-Null

$sourceLogoPath = Join-Path $publicDir "assets\icon\icon-512x512.png"
if (-not (Test-Path $sourceLogoPath)) {
  $sourceLogoPath = Join-Path $publicDir "assets\logo.png"
}
$sourceLogo = [System.Drawing.Image]::FromFile($sourceLogoPath)

$linenColor = [System.Drawing.Color]::FromArgb(255, 248, 245, 241)     # #F8F5F1
$matchaColor = [System.Drawing.Color]::FromArgb(255, 136, 157, 53)     # #889D35
$mossColor = [System.Drawing.Color]::FromArgb(255, 110, 128, 39)       # #6E8027
$sandColor = [System.Drawing.Color]::FromArgb(255, 210, 192, 167)      # #D2C0A7
$charcoalColor = [System.Drawing.Color]::FromArgb(255, 60, 60, 50)     # #3C3C32

function Save-HighQualityPng {
  param([System.Drawing.Bitmap]$Bitmap, [string]$OutPath)
  $dir = Split-Path -Parent $OutPath
  if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
  $Bitmap.Save($OutPath, [System.Drawing.Imaging.ImageFormat]::Png)
}

function New-ZenIconBitmap {
  param([int]$Size, [bool]$Round = $false, [bool]$ForegroundOnly = $false)
  $bmp = New-Object System.Drawing.Bitmap($Size, $Size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

  if ($ForegroundOnly) {
    $g.Clear([System.Drawing.Color]::Transparent)
    # Adaptive icon safe zone (~60% centered)
    $pad = [int]([Math]::Round($Size * 0.20))
    $drawSize = $Size - ($pad * 2)
    $g.DrawImage($sourceLogo, $pad, $pad, $drawSize, $drawSize)
  } elseif ($Round) {
    $g.Clear([System.Drawing.Color]::Transparent)
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $path.AddEllipse(0, 0, $Size, $Size)
    $g.SetClip($path)
    $g.FillRectangle((New-Object System.Drawing.SolidBrush($linenColor)), 0, 0, $Size, $Size)
    $pad = [int]([Math]::Round($Size * 0.14))
    $drawSize = $Size - ($pad * 2)
    $g.DrawImage($sourceLogo, $pad, $pad, $drawSize, $drawSize)
    $g.ResetClip()
    $path.Dispose()
  } else {
    $g.Clear($linenColor)
    $pad = [int]([Math]::Round($Size * 0.14))
    $drawSize = $Size - ($pad * 2)
    $g.DrawImage($sourceLogo, $pad, $pad, $drawSize, $drawSize)
  }

  $g.Dispose()
  return $bmp
}

# 0. Update PWA & web public icons with official clean ZEN logo (without "Internal System")
$pwa192 = New-ZenIconBitmap -Size 192 -Round $false -ForegroundOnly $false
Save-HighQualityPng $pwa192 (Join-Path $publicDir "pwa-192x192.png")
$pwa192.Dispose()

$pwa512 = New-ZenIconBitmap -Size 512 -Round $false -ForegroundOnly $false
Save-HighQualityPng $pwa512 (Join-Path $publicDir "pwa-512x512.png")
$pwa512.Dispose()

$pwaMask = New-ZenIconBitmap -Size 512 -Round $false -ForegroundOnly $false
Save-HighQualityPng $pwaMask (Join-Path $publicDir "pwa-maskable-512x512.png")
$pwaMask.Dispose()

$apple180 = New-ZenIconBitmap -Size 180 -Round $false -ForegroundOnly $false
Save-HighQualityPng $apple180 (Join-Path $publicDir "apple-touch-icon.png")
$apple180.Dispose()

$logo150 = New-ZenIconBitmap -Size 150 -Round $true -ForegroundOnly $false
Save-HighQualityPng $logo150 (Join-Path $publicDir "Logo150x150.png")
$logo150.Dispose()

$logoPub = New-ZenIconBitmap -Size 192 -Round $true -ForegroundOnly $false
Save-HighQualityPng $logoPub (Join-Path $publicDir "logo.png")
$logoPub.Dispose()

# 1. Android Mipmap Launcher Icons
$densities = @{
  "mipmap-mdpi"    = @{ legacy = 48;  adaptive = 108 }
  "mipmap-hdpi"    = @{ legacy = 72;  adaptive = 162 }
  "mipmap-xhdpi"   = @{ legacy = 96;  adaptive = 216 }
  "mipmap-xxhdpi"  = @{ legacy = 144; adaptive = 324 }
  "mipmap-xxxhdpi" = @{ legacy = 192; adaptive = 432 }
}

foreach ($d in $densities.Keys) {
  $lSize = $densities[$d].legacy
  $aSize = $densities[$d].adaptive
  $dir = Join-Path $resDir $d

  $b1 = New-ZenIconBitmap -Size $lSize -Round $false -ForegroundOnly $false
  Save-HighQualityPng $b1 (Join-Path $dir "ic_launcher.png")
  $b1.Dispose()

  $b2 = New-ZenIconBitmap -Size $lSize -Round $true -ForegroundOnly $false
  Save-HighQualityPng $b2 (Join-Path $dir "ic_launcher_round.png")
  $b2.Dispose()

  $b3 = New-ZenIconBitmap -Size $aSize -Round $false -ForegroundOnly $true
  Save-HighQualityPng $b3 (Join-Path $dir "ic_launcher_foreground.png")
  $b3.Dispose()
}

# 2. Monochrome Notification Small Icon (96x96 transparent + white Zen circle + Z)
$notifBmp = New-Object System.Drawing.Bitmap(96, 96, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$ng = [System.Drawing.Graphics]::FromImage($notifBmp)
$ng.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$ng.Clear([System.Drawing.Color]::Transparent)
$whiteBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
$whitePen = New-Object System.Drawing.Pen([System.Drawing.Color]::White, 7)
$ng.DrawEllipse($whitePen, 12, 12, 72, 72)
$zFont = New-Object System.Drawing.Font("Georgia", 36, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$sf = New-Object System.Drawing.StringFormat
$sf.Alignment = [System.Drawing.StringAlignment]::Center
$sf.LineAlignment = [System.Drawing.StringAlignment]::Center
$ng.DrawString("Z", $zFont, $whiteBrush, (New-Object System.Drawing.RectangleF(0, 2, 96, 94)), $sf)
$ng.Dispose(); $whiteBrush.Dispose(); $whitePen.Dispose(); $zFont.Dispose(); $sf.Dispose()
Save-HighQualityPng $notifBmp (Join-Path $resDir "drawable\ic_stat_zen.png")
$notifBmp.Dispose()

# 3. Splash Screens (Linen background + centered Zen emblem)
$splashTargets = @(
  @{ path = "drawable\splash.png"; w = 1080; h = 1920 },
  @{ path = "drawable-port-mdpi\splash.png"; w = 320; h = 480 },
  @{ path = "drawable-port-hdpi\splash.png"; w = 480; h = 800 },
  @{ path = "drawable-port-xhdpi\splash.png"; w = 720; h = 1280 },
  @{ path = "drawable-port-xxhdpi\splash.png"; w = 1080; h = 1920 },
  @{ path = "drawable-port-xxxhdpi\splash.png"; w = 1440; h = 2560 },
  @{ path = "drawable-land-mdpi\splash.png"; w = 480; h = 320 },
  @{ path = "drawable-land-hdpi\splash.png"; w = 800; h = 480 },
  @{ path = "drawable-land-xhdpi\splash.png"; w = 1280; h = 720 },
  @{ path = "drawable-land-xxhdpi\splash.png"; w = 1920; h = 1080 },
  @{ path = "drawable-land-xxxhdpi\splash.png"; w = 2560; h = 1440 }
)

foreach ($sp in $splashTargets) {
  $sbmp = New-Object System.Drawing.Bitmap($sp.w, $sp.h, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $sg = [System.Drawing.Graphics]::FromImage($sbmp)
  $sg.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $sg.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $sg.Clear($linenColor)

  $minDim = [Math]::Min($sp.w, $sp.h)
  $logoSize = [int]([Math]::Round($minDim * 0.28))
  $lx = [int](($sp.w - $logoSize) / 2)
  $ly = [int](($sp.h - $logoSize) / 2)
  $sg.DrawImage($sourceLogo, $lx, $ly, $logoSize, $logoSize)
  $sg.Dispose()

  Save-HighQualityPng $sbmp (Join-Path $resDir $sp.path)
  $sbmp.Dispose()
}

# 4. Play Store Icon 512x512
$psIcon = New-ZenIconBitmap -Size 512 -Round $false -ForegroundOnly $false
Save-HighQualityPng $psIcon (Join-Path $storeDir "play-store-icon-512x512.png")
$psIcon.Dispose()

# 5. Play Store Feature Graphic 1024x500
$fgBmp = New-Object System.Drawing.Bitmap(1024, 500, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$fg = [System.Drawing.Graphics]::FromImage($fgBmp)
$fg.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$fg.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$fg.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

$bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
  (New-Object System.Drawing.Point(0, 0)),
  (New-Object System.Drawing.Point(1024, 500)),
  $linenColor,
  [System.Drawing.Color]::FromArgb(255, 241, 234, 223)
)
$fg.FillRectangle($bgBrush, 0, 0, 1024, 500)
$bgBrush.Dispose()

$softMatcha = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(28, 136, 157, 53))
$softSand = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(45, 210, 192, 167))
$fg.FillEllipse($softMatcha, 780, -80, 340, 340)
$fg.FillEllipse($softSand, -70, 310, 260, 260)
$softMatcha.Dispose(); $softSand.Dispose()

$barBrush = New-Object System.Drawing.SolidBrush($matchaColor)
$fg.FillRectangle($barBrush, 0, 0, 1024, 8)
$fg.FillRectangle($barBrush, 0, 492, 1024, 8)
$barBrush.Dispose()

# Left circular logo badge
$emblemX = 96; $emblemY = 124; $emblemSize = 252
$shadowBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(22, 60, 60, 50))
$fg.FillEllipse($shadowBrush, $emblemX - 6, $emblemY - 4, $emblemSize + 20, $emblemSize + 20)
$shadowBrush.Dispose()

$whiteCircle = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
$fg.FillEllipse($whiteCircle, $emblemX - 14, $emblemY - 14, $emblemSize + 28, $emblemSize + 28)
$whiteCircle.Dispose()

$padEmblem = 24
$fg.DrawImage($sourceLogo, $emblemX + $padEmblem, $emblemY + $padEmblem, $emblemSize - ($padEmblem * 2), $emblemSize - ($padEmblem * 2))

$borderPen = New-Object System.Drawing.Pen($sandColor, 4)
$fg.DrawEllipse($borderPen, $emblemX - 14, $emblemY - 14, $emblemSize + 28, $emblemSize + 28)
$borderPen.Dispose()

# Right typography
$badgeBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(30, 136, 157, 53))
$fg.FillRectangle($badgeBrush, 410, 124, 240, 34)
$badgeBrush.Dispose()

$badgeFont = New-Object System.Drawing.Font("Segoe UI", 14, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$mossBrush = New-Object System.Drawing.SolidBrush($mossColor)
$fg.DrawString("OFFICIAL MEMBERS APP", $badgeFont, $mossBrush, 428, 132)
$badgeFont.Dispose(); $mossBrush.Dispose()

$titleFont = New-Object System.Drawing.Font("Georgia", 52, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$charBrush = New-Object System.Drawing.SolidBrush($charcoalColor)
$fg.DrawString("Zen Family Spa", $titleFont, $charBrush, 406, 174)
$titleFont.Dispose()

$subFont = New-Object System.Drawing.Font("Georgia", 30, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$matchaBrush = New-Object System.Drawing.SolidBrush($matchaColor)
$fg.DrawString("& Reflexology", $subFont, $matchaBrush, 410, 240)
$subFont.Dispose(); $matchaBrush.Dispose()

$descFont = New-Object System.Drawing.Font("Segoe UI", 20, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$descBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(215, 60, 60, 50))
$fg.DrawString("Digital Member Card • Wellness Profile • Branch Concierge", $descFont, $descBrush, 410, 300)
$descFont.Dispose(); $descBrush.Dispose()

# Centered pill tags
$pillFont = New-Object System.Drawing.Font("Segoe UI", 15, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$pillBg = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
$pillBorder = New-Object System.Drawing.Pen($sandColor, 1.5)
$centerFmt = New-Object System.Drawing.StringFormat
$centerFmt.Alignment = [System.Drawing.StringAlignment]::Center
$centerFmt.LineAlignment = [System.Drawing.StringAlignment]::Center

$pills = @("QR Member ID", "10+ Outlets", "Serenity & Care")
$px = 410
foreach ($pill in $pills) {
  $pw = 152
  $rect = New-Object System.Drawing.RectangleF($px, 356, $pw, 38)
  $fg.FillRectangle($pillBg, $px, 356, $pw, 38)
  $fg.DrawRectangle($pillBorder, $px, 356, $pw, 38)
  $fg.DrawString($pill, $pillFont, $charBrush, $rect, $centerFmt)
  $px += $pw + 14
}
$centerFmt.Dispose(); $pillFont.Dispose(); $pillBg.Dispose(); $pillBorder.Dispose(); $charBrush.Dispose()

$fg.Dispose()
Save-HighQualityPng $fgBmp (Join-Path $storeDir "feature-graphic-1024x500.png")
$fgBmp.Dispose()

$sourceLogo.Dispose()
Write-Host "Regenerated clean ZEN PWA icons, Android launcher icons, notification icon, splash screens, and Play Store assets."
