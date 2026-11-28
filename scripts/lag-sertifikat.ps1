# Lager et selvsignert sertifikat (dev.pfx) så utviklingsserveren kan kjøre på HTTPS.
# Nettbrettet krever HTTPS for mikrofon. Kjør: npm run sertifikat   (deretter npm run dev, og åpne https://<pc-ens-ip>:5180 på nettbrettet)
# Enklere på Android: chrome://flags → «Insecure origins treated as secure» → legg inn http://<pc-ens-ip>:5180.
$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$ips = Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254.*' } | Select-Object -ExpandProperty IPAddress
$san = 'DNS=localhost' + ($ips | ForEach-Object { "&IPAddress=$_" }) -join ''
$cert = New-SelfSignedCertificate -Subject 'CN=Noellas dyrehage dev' -FriendlyName 'Noellas dyrehage dev' -CertStoreLocation 'Cert:\CurrentUser\My' -NotAfter (Get-Date).AddYears(2) -KeyAlgorithm RSA -KeyLength 2048 -TextExtension @("2.5.29.17={text}$san")
$pw = ConvertTo-SecureString -String 'dyrehagen' -Force -AsPlainText
Export-PfxCertificate -Cert $cert -FilePath (Join-Path $root 'dev.pfx') -Password $pw | Out-Null
Write-Host "dev.pfx laget for localhost og $($ips -join ', ')."
Write-Host "Start npm run dev og åpne https://$($ips | Select-Object -First 1):5180 på nettbrettet. Godta advarselen om sertifikatet (Avansert -> Fortsett)."
