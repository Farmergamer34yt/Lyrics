# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
# Puts the newest Lyrics on Windows. In the Terminal or in PowerShell:
#   irm {{address}}install.ps1 | iex
# It downloads the installer from the releases of the project, compares it with the published checksum, and starts it.
# It installs for you alone and needs no administrator.
& {
    $ErrorActionPreference = 'Stop'
    # (without this, old versions of PowerShell download very slowly)
    $ProgressPreference = 'SilentlyContinue'
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12

    $from = if ($env:LYRICS_FROM) { $env:LYRICS_FROM } else { 'https://github.com/{{repo}}/releases/latest/download' }
    $file = 'Lyrics-Windows-setup.exe'
    $work = Join-Path ([IO.Path]::GetTempPath()) ('lyrics-' + [Guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $work | Out-Null

    function Get-Part([string]$name) {
        $to = Join-Path $work $name
        if ($from -like 'https://*') { Invoke-WebRequest -UseBasicParsing -Uri "$from/$name" -OutFile $to }
        else { Copy-Item (Join-Path $from $name) $to }
        return $to
    }

    try {
        Write-Host "Getting $file"
        $sums = Get-Part 'SHA256SUMS.txt'
        $setup = Get-Part $file
        $line = Get-Content $sums | Where-Object { $_ -match ('^([0-9a-f]{64})\s+\*?' + [Regex]::Escape($file) + '$') } | Select-Object -First 1
        $want = if ($line) { $line.Substring(0, 64) } else { '' }
        $have = (Get-FileHash -Algorithm SHA256 -LiteralPath $setup).Hash.ToLowerInvariant()
        if ($want -ne $have) { throw 'The file is not the one that was published, so nothing was installed. Try again in a few minutes.' }
        Write-Host 'The checksum is right. Installing'
        $done = Start-Process -FilePath $setup -ArgumentList '/S' -Wait -PassThru
        if ($done.ExitCode -ne 0) { throw "The installer stopped with the number $($done.ExitCode)." }
        # (so that the app knows where its next version comes from)
        $data = Join-Path $env:LOCALAPPDATA 'Lyrics'
        New-Item -ItemType Directory -Force -Path $data | Out-Null
        Set-Content -Encoding ascii -Path (Join-Path $data 'origin') -Value '{{repo}}'
        $app = Join-Path $env:LOCALAPPDATA 'Programs\Lyrics\Lyrics.exe'
        Write-Host 'Done. Lyrics is in the Start menu.'
        if ((Test-Path $app) -and -not $env:LYRICS_QUIET) { Start-Process $app }
    }
    finally {
        Remove-Item -Recurse -Force $work -ErrorAction SilentlyContinue
    }
}
