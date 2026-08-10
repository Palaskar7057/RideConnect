# RideShareX – Step-by-Step Setup & Run Guide

> **Project:** RideShareX | **Company:** Cravita Technologies  
> **Backend:** Spring Boot 3.2 | **Database:** MySQL | **Auth:** JWT

---

## Prerequisites

| Tool | Version | Download |
|------|---------|----------|
| Java JDK | 17 or above | https://adoptium.net |
| Maven | 3.8+ | https://maven.apache.org |
| MySQL | 8.0+ | https://dev.mysql.com/downloads |
| Postman | Any | https://www.postman.com/downloads |
| Git (optional) | Any | https://git-scm.com |

---

## Step 1 — Install and Start MySQL

### Windows
1. Download MySQL Installer from https://dev.mysql.com/downloads/installer/
2. Install with default settings, set root password to `root`
3. Start MySQL via **Services** or MySQL Workbench

### macOS
```bash
brew install mysql
brew services start mysql
mysql_secure_installation  # set password to: root
```

### Ubuntu/Linux
```bash
sudo apt update && sudo apt install mysql-server -y
sudo systemctl start mysql
sudo mysql -e "ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY 'root'; FLUSH PRIVILEGES;"
```

---

## Step 2 — Create the Database

Open MySQL terminal or Workbench and run:

```sql
CREATE DATABASE IF NOT EXISTS rideshareX;
USE rideshareX;
-- Tables are auto-created by Hibernate on first run (ddl-auto=update)
```

Verify connection:
```bash
mysql -u root -proot -e "SHOW DATABASES;"
```

---

## Step 3 — Configure the Application

Open the file:
```
src/main/resources/application.properties
```

Update these lines if your MySQL credentials differ:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/rideshareX?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=root   ← change if needed
```

---

## Step 4 — Build the Project

Open terminal in the project root folder (where `pom.xml` is located):

```bash
# Clean and compile
mvn clean compile

# If you see BUILD SUCCESS, proceed to next step
```

---

## Step 5 — Run Tests

```bash
# Run all unit and integration tests (uses H2 in-memory DB)
mvn test

# Expected output:
# Tests run: 9, Failures: 0, Errors: 0, Skipped: 0
# BUILD SUCCESS
```

---

## Step 6 — Start the Application

```bash
mvn spring-boot:run
```

You should see:
```
Tomcat started on port(s): 8080
Started RideShareXApplication in X.XXX seconds
```

The application is now running at: **http://localhost:8080**

---

## Step 7 — Access Swagger UI (API Documentation)

Open your browser and go to:
```
http://localhost:8080/swagger-ui.html
```

This shows all available APIs with request/response schemas. You can test directly from the browser.

---

## Step 8 — Test APIs with Postman

### Import the Collection
1. Open **Postman**
2. Click **Import** (top left)
3. Select the file: `RideShareX_Postman_Collection.json`
4. Click **Import**

### Run the Full Flow (in order)

The collection is pre-ordered. Run these folders **in sequence**:

#### Folder 1: Authentication
| # | Request | What it does |
|---|---------|-------------|
| 1 | Register Rider | Creates a rider account, saves token automatically |
| 2 | Register Driver | Creates a driver account, saves driver token |
| 3 | Register Admin | Creates admin account, saves admin token |
| 4 | Login Rider | Tests login and refreshes token |
| 5 | Login - Wrong Password | Negative test — expects 401 |

#### Folder 2: Driver Management
| # | Request | What it does |
|---|---------|-------------|
| 1 | Register Driver Profile | Adds license & vehicle info for driver |
| 2 | Update Driver Location | Sets GPS coordinates for driver |
| 3 | Set Driver ONLINE | Makes driver available for rides |
| 4 | Get Available Drivers | Lists all online, verified drivers |
| 5 | Get Driver by ID | Fetches single driver details |

#### Folder 3: Admin Operations
| # | Request | What it does |
|---|---------|-------------|
| 1 | Get All Drivers | Admin sees all drivers |
| 2 | Verify Driver | Admin approves driver (VERIFIED) |
| 3 | Admin - Access Denied | Negative test — rider cannot access admin APIs |

#### Folder 4: Ride Management
| # | Request | What it does |
|---|---------|-------------|
| 1 | Book Ride | Rider books a ride, gets estimated fare |
| 2 | Get Ride by ID | Fetch ride status/details |
| 3 | Start Ride | Driver starts the trip |
| 4 | Complete Ride | Driver marks trip complete |
| 5 | Rate Ride | Rider gives rating (1–5) |
| 6 | Get Rider History | List all past rides |
| 7 | Cancel Ride (Negative) | Cannot cancel completed ride — expects 400 |

#### Folder 5: Payment
| # | Request | What it does |
|---|---------|-------------|
| 1 | Get Payment by Ride | View pending payment details |
| 2 | Process Payment (UPI) | Pay for completed ride, generates TXN ID |
| 3 | Duplicate Payment | Negative test — cannot pay twice |
| 4 | Get User Payment History | All payment records for user |

---

## Step 9 — Verify in MySQL

```sql
USE rideshareX;

-- Check created users
SELECT id, name, email, role, status FROM users;

-- Check drivers
SELECT d.id, u.name, d.vehicle_number, d.status, d.verification_status
FROM drivers d JOIN users u ON d.user_id = u.id;

-- Check rides
SELECT id, pickup_address, dropoff_address, status, estimated_fare FROM rides;

-- Check payments
SELECT p.id, r.id as ride_id, p.amount, p.payment_method, p.status, p.transaction_id
FROM payments p JOIN rides r ON p.ride_id = r.id;
```

---

## Project Structure

```
rideshareX/
├── pom.xml
├── HOW_TO_RUN.md
├── RideShareX_Postman_Collection.json
└── src/
    ├── main/
    │   ├── java/com/rideshareX/
    │   │   ├── RideShareXApplication.java      ← Entry point
    │   │   ├── config/
    │   │   │   ├── SecurityConfig.java          ← JWT Security
    │   │   │   └── OpenApiConfig.java           ← Swagger
    │   │   ├── controller/
    │   │   │   ├── AuthController.java          ← /api/auth
    │   │   │   ├── RideController.java          ← /api/rides
    │   │   │   ├── DriverController.java        ← /api/drivers
    │   │   │   ├── PaymentController.java       ← /api/payments
    │   │   │   └── AdminController.java         ← /api/admin
    │   │   ├── dto/                             ← Request/Response DTOs
    │   │   ├── entity/                          ← JPA Entities (DB tables)
    │   │   ├── exception/                       ← Global error handling
    │   │   ├── repository/                      ← JPA Repositories
    │   │   ├── security/                        ← JWT filter & utils
    │   │   └── service/impl/                    ← Business logic
    │   └── resources/
    │       └── application.properties
    └── test/
        ├── java/com/rideshareX/
        │   ├── AuthControllerTest.java          ← Integration tests
        │   └── RideServiceTest.java             ← Unit tests
        └── resources/
            └── application.properties           ← H2 test config
```

---

## API Endpoints Summary

| Method | URL | Auth | Description |
|--------|-----|------|-------------|
| POST | /api/auth/register | None | Register user |
| POST | /api/auth/login | None | Login |
| POST | /api/rides/book/{riderId} | Bearer | Book a ride |
| GET | /api/rides/{rideId} | Bearer | Get ride |
| PUT | /api/rides/{rideId}/start/{driverId} | Bearer | Start ride |
| PUT | /api/rides/{rideId}/complete/{driverId} | Bearer | Complete ride |
| PUT | /api/rides/{rideId}/cancel/{userId} | Bearer | Cancel ride |
| POST | /api/rides/{rideId}/rate/{riderId} | Bearer | Rate ride |
| POST | /api/drivers/register/{userId} | Bearer | Add driver profile |
| PUT | /api/drivers/{id}/location | Bearer | Update GPS |
| PUT | /api/drivers/{id}/status | Bearer | Go online/offline |
| GET | /api/drivers/available | Bearer | Available drivers |
| POST | /api/payments/pay/{userId} | Bearer | Pay for ride |
| GET | /api/payments/user/{userId} | Bearer | Payment history |
| GET | /api/admin/drivers | ADMIN | All drivers |
| PUT | /api/admin/drivers/{id}/verify | ADMIN | Verify driver |

---

## Common Issues & Fixes

| Problem | Fix |
|---------|-----|
| `Access denied for user 'root'` | Run `ALTER USER 'root'@'localhost' IDENTIFIED BY 'root';` in MySQL |
| Port 8080 already in use | Change `server.port=8081` in `application.properties` |
| `java.lang.UnsupportedClassVersionError` | Install Java 17 (`java -version` to check) |
| Tests fail with `Table not found` | The H2 test DB config handles this automatically |
| `Token invalid` in Postman | Re-run "Login Rider" to refresh the token |

---

## Build JAR (Production)

```bash
mvn clean package -DskipTests
java -jar target/rideshareX-1.0.0.jar
```
