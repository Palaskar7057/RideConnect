$base = "http://localhost:8080/api"
$headers = @{ "Content-Type" = "application/json" }

function Post($url, $body, $token) {
    $h = @{ "Content-Type" = "application/json" }
    if ($token) { $h["Authorization"] = "Bearer $token" }
    try {
        $r = Invoke-RestMethod -Uri $url -Method POST -Headers $h -Body ($body | ConvertTo-Json) -ErrorAction Stop
        return $r
    } catch {
        $msg = $_.Exception.Response
        Write-Host "  ERROR: $($_.Exception.Message)" -ForegroundColor Red
        return $null
    }
}

function Put($url, $body, $token) {
    $h = @{ "Content-Type" = "application/json" }
    if ($token) { $h["Authorization"] = "Bearer $token" }
    try {
        $r = Invoke-RestMethod -Uri $url -Method PUT -Headers $h -Body ($body | ConvertTo-Json) -ErrorAction Stop
        return $r
    } catch {
        Write-Host "  ERROR: $($_.Exception.Message)" -ForegroundColor Red
        return $null
    }
}

function Get($url, $token) {
    $h = @{}
    if ($token) { $h["Authorization"] = "Bearer $token" }
    try {
        return Invoke-RestMethod -Uri $url -Method GET -Headers $h -ErrorAction Stop
    } catch {
        Write-Host "  ERROR: $($_.Exception.Message)" -ForegroundColor Red
        return $null
    }
}

Write-Host "`n============================================" -ForegroundColor Cyan
Write-Host "   RideShareX Full E2E Automation Script" -ForegroundColor Cyan
Write-Host "============================================`n" -ForegroundColor Cyan

# ─── STEP 1: Register Admin ───────────────────────────────────────────────────
Write-Host "[1/9] Registering ADMIN..." -ForegroundColor Yellow
$adminReg = Post "$base/auth/register" @{
    name = "Admin User"; email = "admin@rideshare.com"
    phone = "9876543210"; password = "admin123"; role = "ADMIN"
}
if ($adminReg) { Write-Host "  ✅ Admin registered: $($adminReg.name)" -ForegroundColor Green }

# ─── STEP 2: Register Driver ──────────────────────────────────────────────────
Write-Host "[2/9] Registering DRIVER..." -ForegroundColor Yellow
$driverReg = Post "$base/auth/register" @{
    name = "Rahul Driver"; email = "driver@rideshare.com"
    phone = "9123456780"; password = "driver123"; role = "DRIVER"
}
if ($driverReg) { Write-Host "  ✅ Driver registered: $($driverReg.name) (userId=$($driverReg.userId))" -ForegroundColor Green }

# ─── STEP 3: Register Rider ───────────────────────────────────────────────────
Write-Host "[3/9] Registering RIDER..." -ForegroundColor Yellow
$riderReg = Post "$base/auth/register" @{
    name = "Priya Rider"; email = "rider@rideshare.com"
    phone = "9000012345"; password = "rider123"; role = "RIDER"
}
if ($riderReg) { Write-Host "  ✅ Rider registered: $($riderReg.name) (userId=$($riderReg.userId))" -ForegroundColor Green }

# ─── STEP 4: Login all users ──────────────────────────────────────────────────
Write-Host "[4/9] Logging in all users..." -ForegroundColor Yellow

$adminLogin = Post "$base/auth/login" @{ email = "admin@rideshare.com"; password = "admin123" }
$adminToken = $adminLogin.token
Write-Host "  ✅ Admin token: $($adminToken.Substring(0, [Math]::Min(30,$adminToken.Length)))..." -ForegroundColor Green

$driverLogin = Post "$base/auth/login" @{ email = "driver@rideshare.com"; password = "driver123" }
$driverToken = $driverLogin.token
$driverUserId = $driverLogin.userId
Write-Host "  ✅ Driver token obtained (userId=$driverUserId)" -ForegroundColor Green

$riderLogin = Post "$base/auth/login" @{ email = "rider@rideshare.com"; password = "rider123" }
$riderToken = $riderLogin.token
$riderUserId = $riderLogin.userId
Write-Host "  ✅ Rider token obtained (userId=$riderUserId)" -ForegroundColor Green

# ─── STEP 5: Driver registers vehicle profile ─────────────────────────────────
Write-Host "[5/9] Driver registering vehicle profile..." -ForegroundColor Yellow
$driverProfile = Post "$base/drivers/register/$driverUserId" @{
    licenseNumber = "DL1234567890"
    vehicleNumber = "MH12AB1234"
    vehicleModel  = "Honda City"
    vehicleColor  = "White"
} $driverToken
if ($driverProfile) {
    $driverId = $driverProfile.id
    Write-Host "  ✅ Vehicle registered (driverId=$driverId): $($driverProfile.vehicleModel) · $($driverProfile.vehicleNumber)" -ForegroundColor Green
}

# ─── STEP 6: Admin verifies the driver ───────────────────────────────────────
Write-Host "[6/9] Admin verifying driver..." -ForegroundColor Yellow
$verified = Put "$base/admin/drivers/$driverId/verify" @{ status = "VERIFIED" } $adminToken
if ($verified) { Write-Host "  ✅ Driver VERIFIED: $($verified.verificationStatus)" -ForegroundColor Green }

# ─── STEP 7: Driver updates location + goes ONLINE ───────────────────────────
Write-Host "[7/9] Driver updating location and going ONLINE..." -ForegroundColor Yellow
$loc = Put "$base/drivers/$driverId/location" @{ latitude = 19.0760; longitude = 72.8777 } $driverToken
if ($loc) { Write-Host "  ✅ Location set: lat=$($loc.currentLatitude), lng=$($loc.currentLongitude)" -ForegroundColor Green }

$online = Put "$base/drivers/$driverId/status" @{ status = "ONLINE" } $driverToken
if ($online) { Write-Host "  ✅ Driver is now: $($online.status)" -ForegroundColor Green }

# ─── STEP 8: Rider books a ride ──────────────────────────────────────────────
Write-Host "[8/9] Rider booking a ride..." -ForegroundColor Yellow
$ride = Post "$base/rides/book/$riderUserId" @{
    pickupAddress    = "Mumbai Central Station, Mumbai"
    pickupLatitude   = 18.9696
    pickupLongitude  = 72.8196
    dropoffAddress   = "Bandra Kurla Complex, Mumbai"
    dropoffLatitude  = 19.0596
    dropoffLongitude = 72.8656
} $riderToken
if ($ride) {
    $rideId = $ride.id
    Write-Host "  ✅ Ride booked! (rideId=$rideId) Status: $($ride.status)" -ForegroundColor Green
    Write-Host "     From: $($ride.pickupAddress)" -ForegroundColor White
    Write-Host "     To:   $($ride.dropoffAddress)" -ForegroundColor White
    Write-Host "     Estimated fare: Rs. $($ride.estimatedFare)" -ForegroundColor White
    Write-Host "     Distance: $($ride.distanceKm) km" -ForegroundColor White
}

# ─── STEP 9: Driver starts and completes the ride ────────────────────────────
Write-Host "[9/9] Driver starting and completing ride..." -ForegroundColor Yellow
Start-Sleep -Seconds 1

$started = Put "$base/rides/$rideId/start/$driverId" @{} $driverToken
if ($started) { Write-Host "  ✅ Ride STARTED: $($started.status)" -ForegroundColor Green }

Start-Sleep -Seconds 1
$completed = Put "$base/rides/$rideId/complete/$driverId" @{} $driverToken
if ($completed) {
    Write-Host "  ✅ Ride COMPLETED: $($completed.status)" -ForegroundColor Green
    Write-Host "     Actual fare: Rs. $($completed.actualFare)" -ForegroundColor White
}

# ─── STEP 10: Rider rates the ride ───────────────────────────────────────────
Write-Host "[10/10] Rider rating the ride..." -ForegroundColor Yellow
$rated = Post "$base/rides/$rideId/rate/$riderUserId" @{ rating = 5; review = "Excellent ride!" } $riderToken
if ($rated) { Write-Host "  ✅ Ride rated: $($rated.riderRating) stars" -ForegroundColor Green }

# ─── STEP 11: Rider pays ─────────────────────────────────────────────────────
Write-Host "[11/11] Rider processing payment..." -ForegroundColor Yellow
$payment = Post "$base/payments/pay/$riderUserId" @{ rideId = $rideId; paymentMethod = "UPI" } $riderToken
if ($payment) {
    Write-Host "  ✅ Payment SUCCESS!" -ForegroundColor Green
    Write-Host "     Amount: Rs. $($payment.amount)" -ForegroundColor White
    Write-Host "     Method: $($payment.paymentMethod)" -ForegroundColor White
    Write-Host "     TxnID:  $($payment.transactionId)" -ForegroundColor White
    Write-Host "     Status: $($payment.status)" -ForegroundColor White
}

Write-Host "`n============================================" -ForegroundColor Cyan
Write-Host "   ✅ E2E FLOW COMPLETE! Open the app:" -ForegroundColor Green
Write-Host "   http://localhost:5173" -ForegroundColor White
Write-Host "   Login as rider@rideshare.com / rider123" -ForegroundColor White
Write-Host "   Login as driver@rideshare.com / driver123" -ForegroundColor White
Write-Host "   Login as admin@rideshare.com / admin123" -ForegroundColor White
Write-Host "============================================`n" -ForegroundColor Cyan
