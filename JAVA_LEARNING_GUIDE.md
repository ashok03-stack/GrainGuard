# Java Learning Guide: Grain Spoilage Detection & Early-Warning System

Welcome to **Phase 3: Java Preparation**. This guide is tailored for beginners to learn Java from the ground up by connecting every concept directly to our **Grain Spoilage Detection and Early-Warning System**.

---

## 1. System Environment Check

| Component | Status | Details |
| :--- | :--- | :--- |
| **Java JDK** | **Installed** | JDK 24 (`javac` and `java` present at `C:\Program Files\Common Files\Oracle\Java\javapath`) |
| **Maven** | **Not on PATH** | Global `mvn` is not installed on PATH. In Phase 4, we will use **Maven Wrapper (`mvnw`)** provided by Spring Boot so a separate global Maven installation is optional. |

---

## 2. System Architecture: The Role of Each Technology

```
+---------------------------------------------------------------+
|                      React (Vite) Frontend                    |
|             (The UI dashboard running in the browser)         |
+-------------------------------+-------------------------------+
                                | JSON over HTTP (REST API)
                                v
+---------------------------------------------------------------+
|                    Spring Boot (Java Backend)                 |
|  - Manages Batches, Sensor Readings, Users, and Roles         |
|  - Business logic, validation, transaction integrity          |
|  - Mediates between React, MySQL, and Python AI Service       |
+---------------+-------------------------------+---------------+
                |                               |
                v                               v
+-------------------------------+ +-----------------------------+
|          MySQL Database       | |      FastAPI (Python AI)    |
|   Stores tables permanently   | |   Image CNN + Tabular Model |
+-------------------------------+ +-----------------------------+
```

### Why Each Tool is Used:
1. **Java**: The robust, strongly-typed programming language powering the backend service. It ensures high performance, type safety, and maintainability for mission-critical enterprise systems.
2. **Spring Boot**: A production-ready Java framework that eliminates boilerplate configuration. It provides embedded web servers (Tomcat), automated JSON serialization, database object mapping, and security.
3. **Maven**: The build automation and dependency management tool. It downloads required Java libraries (e.g., Spring Web, Spring Data JPA, MySQL driver) and compiles our project using `pom.xml`.
4. **REST APIs**: The standardized HTTP communication protocol connecting our React frontend to our Java backend using JSON format.

---

## 3. Core Java Fundamentals

### 3.1 Variables & Data Types
In Java, every variable must have a declared type before it can store data.

```java
// Primitive types (store raw values directly in memory)
int durationDays = 45;              // Whole numbers (storage duration)
double temperature = 27.5;         // Decimals (temperature in Celsius)
double humidity = 68.4;            // Relative humidity percentage
double moisture = 13.8;            // Grain moisture percentage
boolean isSpoiled = false;         // True or false flag
char grade = 'A';                  // Single character quality grade

// Reference types (store references to objects)
String batchCode = "RCE-2408";     // Text string
String grainType = "Rice";         // Grain type name
Double uncertainty = 0.15;         // Wrapper object for double (can be null)
```

> **Why this matters for our project**: Sensor readings use `double` for precision (`27.5 °C`), batch codes use `String`, and elapsed days use `int`.

---

### 3.2 Conditions & Control Flow
Control flow statements determine what code executes based on grain risk thresholds.

```java
// If-else conditional branching
if (moisture > 15.0 || humidity > 75.0) {
    System.out.println("Warning: Environmental conditions favor mould growth!");
} else if (temperature > 30.0) {
    System.out.println("Notice: Temperature is elevated. Increase aeration.");
} else {
    System.out.println("Batch is within safe preservation thresholds.");
}

// Switch statement (useful for grain species or risk levels)
String riskLevel = "AT_RISK";

switch (riskLevel) {
    case "HEALTHY" -> System.out.println("Maintain routine 7-day monitoring.");
    case "AT_RISK" -> System.out.println("Increase aeration and inspect within 48 hours.");
    case "SPOILED" -> System.out.println("Isolate batch immediately to avoid contamination.");
    default -> System.out.println("Unknown risk status.");
}
```

---

### 3.3 Loops
Loops allow us to iterate through arrays or collections of readings.

```java
// For-loop: Print 7-day forecast or iterate with index
for (int day = 1; day <= 7; day++) {
    System.out.println("Monitoring day: " + day);
}

// Enhanced For-each loop: Process list of moisture values
double[] recentMoistureLevels = { 12.8, 13.1, 13.5, 14.2 };
for (double m : recentMoistureLevels) {
    if (m > 14.0) {
        System.out.println("High moisture reading detected: " + m + "%");
    }
}
```

---

### 3.4 Methods
Methods encapsulate reusable logic with explicit parameter inputs and return types.

```java
public class SpoilageRiskCalculator {

    // Method with parameters and a return value
    public static String calculateRiskCategory(double moisture, double humidity) {
        if (moisture >= 16.0 || humidity >= 80.0) {
            return "SPOILED";
        } else if (moisture >= 14.0 || humidity >= 70.0) {
            return "AT_RISK";
        }
        return "HEALTHY";
    }

    public static void main(String[] args) {
        String result = calculateRiskCategory(14.8, 72.0);
        System.out.println("Assessed Risk: " + result); // Outputs: AT_RISK
    }
}
```

---

### 3.5 Arrays and Strings
Arrays hold fixed-size collections of items. Strings represent immutable text with rich inspection methods.

```java
// Fixed-size array of grain types
String[] availableGrains = { "Rice", "Wheat", "Maize", "Barley", "Sorghum" };
System.out.println("Primary grain: " + availableGrains[0]);

// String operations
String code = " rce-2408 ";
String normalizedCode = code.trim().toUpperCase(); // "RCE-2408"
boolean isWheat = normalizedCode.startsWith("WHT");
```

---

### 3.6 Exception Handling
Prevents server crashes by safely catching validation and runtime errors.

```java
public class SensorValidator {

    public static void validateMoisture(double moisture) throws IllegalArgumentException {
        if (moisture < 0.0 || moisture > 40.0) {
            throw new IllegalArgumentException("Moisture content must be between 0% and 40%.");
        }
    }

    public static void main(String[] args) {
        try {
            validateMoisture(52.0); // Invalid reading
        } catch (IllegalArgumentException ex) {
            System.err.println("Validation Error: " + ex.getMessage());
        } finally {
            System.out.println("Validation check completed.");
        }
    }
}
```

---

## 4. Object-Oriented Programming (OOP)

OOP organizes code around real-world agricultural entities: batches, readings, and predictions.

### 4.1 Classes, Objects & Constructors
A **Class** is the blueprint; an **Object** is an actual instance created in memory.

```java
public class GrainBatch {
    // Fields (Attributes)
    private String id;
    private String code;
    private String grainType;
    private String location;

    // Default Constructor
    public GrainBatch() {}

    // Parameterized Constructor
    public GrainBatch(String id, String code, String grainType, String location) {
        this.id = id;
        this.code = code;
        this.grainType = grainType;
        this.location = location;
    }

    // Getters and Setters (Encapsulation)
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getGrainType() { return grainType; }
    public void setGrainType(String grainType) { this.grainType = grainType; }
}
```

### 4.2 Encapsulation
Restricting direct field access using `private` variables and exposing controlled `getters` and `setters`. This prevents setting negative moisture or blank codes.

### 4.3 Inheritance
Reusing common fields (like database IDs and audit timestamps) across entities.

```java
// Base class for shared database entity properties
public abstract class BaseEntity {
    private String id;
    private String createdAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
}

// Child class inherits id and createdAt
public class SensorReading extends BaseEntity {
    private double temperature;
    private double humidity;
    private double moisture;
    // ...
}
```

### 4.4 Polymorphism & Interfaces
Interfaces define a contract of what an action must do, leaving the implementation to specific classes.

```java
public interface AlertService {
    void sendAlert(String batchCode, String riskLevel);
}

// Email implementation
public class EmailAlertService implements AlertService {
    @Override
    public void sendAlert(String batchCode, String riskLevel) {
        System.out.println("Email sent to facility manager: Batch " + batchCode + " is " + riskLevel);
    }
}

// SMS implementation
public class SmsAlertService implements AlertService {
    @Override
    public void sendAlert(String batchCode, String riskLevel) {
        System.out.println("SMS sent to silo operator: Batch " + batchCode + " is " + riskLevel);
    }
}
```

---

## 5. Advanced Basics for Backend Development

### 5.1 Collections Framework
- **`List` / `ArrayList`**: Ordered, indexed list of elements (e.g. list of historical readings).
- **`Map` / `HashMap`**: Key-value pairs (e.g. mapping batch ID to its latest risk prediction).
- **`Set` / `HashSet`**: Unique set with no duplicates (e.g. unique grain types in storage).

```java
import java.util.*;

// 1. ArrayList of readings
List<Double> temperatures = new ArrayList<>();
temperatures.add(26.5);
temperatures.add(27.8);
temperatures.add(31.2);

// 2. HashMap for quick batch lookup by code
Map<String, String> batchGrainMap = new HashMap<>();
batchGrainMap.put("RCE-2408", "Rice");
batchGrainMap.put("WHT-2411", "Wheat");

// 3. HashSet for distinct grains stored
Set<String> uniqueGrains = new HashSet<>(batchGrainMap.values());
```

---

### 5.2 Lambdas & Streams
Streams provide declarative data manipulation (filtering, sorting, averaging) without writing verbose for-loops.

```java
List<Double> moistures = List.of(12.5, 13.8, 15.2, 16.4, 11.9);

// Filter readings above critical threshold (>14%)
List<Double> highMoisture = moistures.stream()
    .filter(m -> m > 14.0)
    .toList();

// Calculate average temperature across readings
List<Double> temps = List.of(25.0, 28.0, 31.0);
double avgTemp = temps.stream()
    .mapToDouble(Double::doubleValue)
    .average()
    .orElse(0.0);
```

---

### 5.3 Optional Type
Avoids `NullPointerException` when a record might not exist in the database.

```java
public Optional<GrainBatch> findBatchByCode(String code) {
    if ("RCE-2408".equals(code)) {
        return Optional.of(new GrainBatch("b1", "RCE-2408", "Rice", "Bay 3"));
    }
    return Optional.empty(); // No batch found
}

// Usage
Optional<GrainBatch> result = findBatchByCode("UNKNOWN-01");
if (result.isPresent()) {
    System.out.println("Found batch: " + result.get().getCode());
} else {
    System.out.println("Batch not found in registry.");
}
```

---

## 6. Backend Architecture & Spring Boot

### 6.1 Controller-Service-Repository Pattern
Spring Boot splits backend responsibilities into three distinct layers:

```
[ HTTP Request: GET /api/batches ]
             |
             v
+-------------------------------+
|     BatchController           |  --> Handles incoming HTTP requests & validates inputs
+---------------+---------------+
                | Calls method
                v
+-------------------------------+
|     BatchService              |  --> Applies business rules (e.g. checking spoilage limits)
+---------------+---------------+
                | Queries DB
                v
+-------------------------------+
|     BatchRepository           |  --> Executes SQL via JPA to read/write MySQL
+---------------+---------------+
                |
                v
         [ MySQL Database ]
```

### 6.2 Key Spring Boot Annotations
Annotations tell Spring how to manage and wire classes automatically:

| Annotation | Purpose | Example |
| :--- | :--- | :--- |
| `@RestController` | Marks a class as an HTTP REST endpoint returning JSON | `@RestController public class BatchController` |
| `@RequestMapping` | Base URL path for all endpoints in the controller | `@RequestMapping("/api/batches")` |
| `@GetMapping` | Maps an HTTP GET request | `@GetMapping("/{id}") public Batch get(...)` |
| `@PostMapping` | Maps an HTTP POST request for creating records | `@PostMapping public Batch create(...)` |
| `@Service` | Marks a class holding business logic | `@Service public class BatchService` |
| `@Repository` | Marks an interface interacting with the database | `@Repository public interface BatchRepository` |
| `@Autowired` | Injects required dependencies automatically | `@Autowired private BatchService service;` |
| `@Entity` | Maps a Java class to a MySQL database table | `@Entity @Table(name = "grain_batches")` |
| `@Id` | Marks the primary key field of an entity | `@Id private String id;` |

---

## 7. Practical Domain Models for this Project

Here is the exact structure of the three core classes we will build in Spring Boot:

### Model 1: `GrainBatch.java`
```java
package com.grainspoilage.model;

import java.time.LocalDate;

public class GrainBatch {
    private String id;
    private String code;
    private String grainType;
    private String location;
    private LocalDate storageDate;

    public GrainBatch(String id, String code, String grainType, String location, LocalDate storageDate) {
        this.id = id;
        this.code = code;
        this.grainType = grainType;
        this.location = location;
        this.storageDate = storageDate;
    }

    // Getters and Setters
    public String getId() { return id; }
    public String getCode() { return code; }
    public String getGrainType() { return grainType; }
    public String getLocation() { return location; }
    public LocalDate getStorageDate() { return storageDate; }
}
```

### Model 2: `SensorReading.java`
```java
package com.grainspoilage.model;

import java.time.LocalDate;

public class SensorReading {
    private String id;
    private String batchId;
    private double temperature;
    private double humidity;
    private double moisture;
    private int durationDays;
    private LocalDate recordedAt;

    public SensorReading(String id, String batchId, double temperature, double humidity, double moisture, int durationDays, LocalDate recordedAt) {
        this.id = id;
        this.batchId = batchId;
        this.temperature = temperature;
        this.humidity = humidity;
        this.moisture = moisture;
        this.durationDays = durationDays;
        this.recordedAt = recordedAt;
    }

    public boolean isMoistureCritical() {
        return this.moisture >= 14.5;
    }

    // Getters
    public double getTemperature() { return temperature; }
    public double getHumidity() { return humidity; }
    public double getMoisture() { return moisture; }
}
```

### Model 3: `SpoilagePrediction.java`
```java
package com.grainspoilage.model;

import java.util.List;

public class SpoilagePrediction {
    private String id;
    private String batchId;
    private double probability;
    private String riskLevel;   // "HEALTHY", "AT_RISK", "SPOILED"
    private double uncertainty;
    private String pipeline;    // "demo" or model name
    private List<String> recommendedActions;

    public SpoilagePrediction(String id, String batchId, double probability, String riskLevel, double uncertainty, String pipeline, List<String> recommendedActions) {
        this.id = id;
        this.batchId = batchId;
        this.probability = probability;
        this.riskLevel = riskLevel;
        this.uncertainty = uncertainty;
        this.pipeline = pipeline;
        this.recommendedActions = recommendedActions;
    }

    // Getters
    public double getProbability() { return probability; }
    public String getRiskLevel() { return riskLevel; }
    public double getUncertainty() { return uncertainty; }
}
```

---

## 8. Summary & Next Steps

With these foundational concepts, you understand how objects represent data, how methods process logic, and how Spring Boot layers connect our React frontend to our database. Proceed to `JAVA_PRACTICE.md` to test your knowledge with interactive coding exercises!


---

## 9. Phase 5 Deep Dive: JPA, Hibernate & Spring Data Repositories

### 9.1 What is JPA and What is Hibernate?
- **JPA (Jakarta Persistence API)**: An official specification (interface and set of standards) that describes how to manage relational data in Java applications.
- **Hibernate**: The leading, production-tested **implementation** of JPA. Spring Boot includes Hibernate under the hood when using `spring-boot-starter-data-jpa`.
- **ORM (Object-Relational Mapping)**: Converts rows in MySQL tables into Java objects (`User`, `GrainBatch`, `SensorReading`) and vice-versa, saving you from writing repetitive raw JDBC SQL queries.

### 9.2 Core Entity Annotations
- `@Entity`: Marks a Java class as a persistent database entity.
- `@Table(name = "grain_batches")`: Explicitly names the target database table.
- `@Id`: Designates the primary key.
- `@GeneratedValue(strategy = GenerationType.IDENTITY)`: Instructs MySQL to use its native `AUTO_INCREMENT` feature.
- `@Column(name = "grain_type", nullable = false, length = 50)`: Specifies column constraints, lengths, and nullability.
- `@PrePersist` / `@PreUpdate`: Lifecycle callbacks that automatically stamp timestamps like `createdAt` and `updatedAt`.

### 9.3 Entity Relationships: @OneToMany, @ManyToOne, and @JoinColumn
In our grain spoilage system, one **GrainBatch** has many **SensorReadings**, **GrainImages**, and **SpoilagePredictions**:

```
[GrainBatch (1)]  <====== (1:N) ======>  [SensorReading (N)]
```

In Java code:
```java
// In GrainBatch.java (The One side):
@OneToMany(mappedBy = "grainBatch", cascade = CascadeType.ALL, orphanRemoval = true)
@JsonManagedReference
private List<SensorReading> sensorReadings = new ArrayList<>();

// In SensorReading.java (The Many side - owns foreign key):
@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "grain_batch_id", nullable = false)
@JsonBackReference
private GrainBatch grainBatch;
```
- `mappedBy = "grainBatch"`: Declares that the child `SensorReading` class owns the relationship and database foreign key column.
- `cascade = CascadeType.ALL`: Saving, updating, or deleting a `GrainBatch` cascades down automatically to all attached readings.
- `orphanRemoval = true`: If a reading is removed from the batch's `sensorReadings` list, JPA deletes the corresponding row from the database.
- `@JoinColumn`: Defines the foreign key column name (`grain_batch_id`) in the child table.

### 9.4 JpaRepository & Query Method Derivation
Spring Data JPA eliminates boilerplate DAO code:
```java
public interface GrainBatchRepository extends JpaRepository<GrainBatch, Long> {
    // Spring generates: SELECT * FROM grain_batches WHERE batch_id = ?
    Optional<GrainBatch> findByBatchId(String batchId);

    // Spring generates: SELECT * FROM grain_batches WHERE LOWER(grain_type) = LOWER(?)
    List<GrainBatch> findByGrainTypeIgnoreCase(String grainType);
}
```
You get complete CRUD operations (`save`, `findById`, `findAll`, `deleteById`) out of the box with zero SQL!

### 9.5 Dependency Injection (DI) & Inversion of Control (IoC)
Instead of classes creating their own dependencies using `new`:
```java
// Without Spring (Tight coupling):
public class BatchService {
    private GrainBatchRepository repo = new GrainBatchRepositoryImpl(); // Hardcoded!
}

// With Spring Dependency Injection (Loose coupling):
@Service
public class BatchService {
    private final GrainBatchRepository batchRepository;

    // Constructor Injection (Spring provides the managed repository bean)
    public BatchService(GrainBatchRepository batchRepository) {
        this.batchRepository = batchRepository;
    }
}
```
Spring Boot manages the lifecycles, configuration, and injection of all services and repositories.


---

## 10. Phase 6 Deep Dive: REST API Architecture, DTOs & Validation

### 10.1 The Controller-Service-Repository Pattern
In modern enterprise Java applications, responsibilities are cleanly decoupled into three discrete architectural tiers:

```
 HTTP Request (JSON)
       │
       ▼
 [Controller Layer]   ➔ Handles HTTP routing, request parsing, DTO validation, status codes
       │
       ▼ (DTO / Domain models)
  [Service Layer]     ➔ Business rules, calculations, cross-repository orchestration, transactions
       │
       ▼ (JPA Entities)
 [Repository Layer]   ➔ Interacts with the database via Spring Data JPA / Hibernate
       │
       ▼
     MySQL
```

- **Controller (`@RestController`)**: Acts as the boundary facade. It receives incoming HTTP requests, maps JSON bodies into DTO objects, invokes business services, and returns HTTP responses (`ResponseEntity`).
- **Service (`@Service`, `@Transactional`)**: Encapsulates business logic. For example, verifying whether a batch ID already exists before creating it, enforcing that sensor temperature is within valid physical limits, or calculating risk metrics.
- **Repository (`@Repository`)**: Communicates with the database table using strongly-typed entity models.
- **Why Separate Them?**
  1. **Separation of Concerns**: Controllers know nothing about database queries; repositories know nothing about HTTP headers or JSON serialization.
  2. **Testability**: Services can be unit tested without starting a web server or database by using Mockito mocks.
  3. **Maintainability**: If the UI request format changes, you only update the DTO and Controller without altering core database logic.

### 10.2 Why Use Data Transfer Objects (DTOs)?
Entities represent our **database schema**. DTOs represent our **API contract**.
Never expose JPA entities directly to the client API:
1. **Security**: Entities may contain internal or sensitive fields (e.g., hashed user passwords, internal database IDs).
2. **Infinite Recursion**: Bidirectional JPA relationships (`GrainBatch` has `SensorReading`, which has `GrainBatch`) will cause Jackson JSON serialization to loop infinitely without careful handling.
3. **Decoupling**: Allows your database schema to evolve independently from the public API schema.

### 10.3 Input Validation (`@Valid`, `@NotNull`, `@NotBlank`)
Spring Boot integrates Hibernate Validator:
```java
public class GrainBatchRequestDTO {
    @NotBlank(message = "Batch identifier is required")
    private String batchId;

    @NotNull(message = "Storage date is required")
    private LocalDate storageDate;
}
```
In the controller:
```java
@PostMapping
public ResponseEntity<GrainBatchResponseDTO> createBatch(@Valid @RequestBody GrainBatchRequestDTO request) { ... }
```
If a client sends an empty string for `batchId`, Spring throws `MethodArgumentNotValidException`, which our `GlobalExceptionHandler` intercepts and translates into a structured HTTP 400 Bad Request JSON response.

### 10.4 HTTP Methods & Status Codes Summary
- `POST`: Create a new resource ➔ `201 Created`
- `GET`: Read resource(s) ➔ `200 OK`
- `PUT`: Idempotently update an existing resource ➔ `200 OK`
- `DELETE`: Remove a resource ➔ `204 No Content`
- Client Errors:
  - Missing resource ➔ `404 Not Found`
  - Validation failure ➔ `400 Bad Request`
  - Duplicate resource constraint ➔ `409 Conflict`
