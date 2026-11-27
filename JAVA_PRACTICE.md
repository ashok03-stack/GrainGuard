# Java Practice Exercises: Grain Spoilage System

These practical coding exercises are designed to solidify your understanding of Java before we build the Spring Boot backend in Phase 4. Each exercise includes a problem statement, starter code, and the complete verified solution.

---

## Exercise 1: Environmental Risk Evaluator (Core Java)

### Problem:
Write a method `evaluateRisk(double moisture, double humidity, double temperature)` that returns:
- `"SPOILED"` if moisture $\ge 16.0$ OR humidity $\ge 85.0$ OR temperature $\ge 35.0$.
- `"AT_RISK"` if moisture $\ge 14.0$ OR humidity $\ge 70.0$ OR temperature $\ge 30.0$.
- `"HEALTHY"` otherwise.

### Starter Code:
```java
public class Exercise1 {
    public static String evaluateRisk(double moisture, double humidity, double temperature) {
        // Your code here
        return "";
    }

    public static void main(String[] args) {
        System.out.println(evaluateRisk(13.2, 62.0, 24.5)); // Expected: HEALTHY
        System.out.println(evaluateRisk(14.8, 68.0, 26.0)); // Expected: AT_RISK
        System.out.println(evaluateRisk(16.5, 82.0, 31.0)); // Expected: SPOILED
    }
}
```

<details>
<summary><strong>View Solution</strong></summary>

```java
public class Exercise1 {
    public static String evaluateRisk(double moisture, double humidity, double temperature) {
        if (moisture >= 16.0 || humidity >= 85.0 || temperature >= 35.0) {
            return "SPOILED";
        } else if (moisture >= 14.0 || humidity >= 70.0 || temperature >= 30.0) {
            return "AT_RISK";
        } else {
            return "HEALTHY";
        }
    }

    public static void main(String[] args) {
        System.out.println(evaluateRisk(13.2, 62.0, 24.5)); // HEALTHY
        System.out.println(evaluateRisk(14.8, 68.0, 26.0)); // AT_RISK
        System.out.println(evaluateRisk(16.5, 82.0, 31.0)); // SPOILED
    }
}
```
</details>

---

## Exercise 2: Encapsulated SensorReading Class (OOP)

### Problem:
Create a `SensorReading` class with:
- Private fields: `batchId` (String), `temperature` (double), `humidity` (double), `moisture` (double).
- A constructor that initializes all 4 fields.
- Public getter methods.
- A method `boolean isDangerous()` that returns `true` if moisture > 14.5% or humidity > 75.0%.

<details>
<summary><strong>View Solution</strong></summary>

```java
public class SensorReading {
    private String batchId;
    private double temperature;
    private double humidity;
    private double moisture;

    public SensorReading(String batchId, double temperature, double humidity, double moisture) {
        this.batchId = batchId;
        this.temperature = temperature;
        this.humidity = humidity;
        this.moisture = moisture;
    }

    public boolean isDangerous() {
        return this.moisture > 14.5 || this.humidity > 75.0;
    }

    public String getBatchId() { return batchId; }
    public double getTemperature() { return temperature; }
    public double getHumidity() { return humidity; }
    public double getMoisture() { return moisture; }

    public static void main(String[] args) {
        SensorReading reading1 = new SensorReading("b1", 24.0, 60.0, 12.5);
        SensorReading reading2 = new SensorReading("b2", 31.0, 78.0, 15.2);

        System.out.println("Reading 1 dangerous? " + reading1.isDangerous()); // false
        System.out.println("Reading 2 dangerous? " + reading2.isDangerous()); // true
    }
}
```
</details>

---

## Exercise 3: Validation and Custom Exception Handling

### Problem:
Create a custom `InvalidSensorDataException`. Write a method `validateReading(double temp, double humidity, double moisture)` that throws `InvalidSensorDataException` if:
- Temperature is not between -10.0 and 60.0 °C.
- Humidity is not between 0.0 and 100.0 %.
- Moisture is not between 0.0 and 40.0 %.

<details>
<summary><strong>View Solution</strong></summary>

```java
// Custom Exception
class InvalidSensorDataException extends Exception {
    public InvalidSensorDataException(String message) {
        super(message);
    }
}

public class Exercise3 {
    public static void validateReading(double temp, double humidity, double moisture) throws InvalidSensorDataException {
        if (temp < -10.0 || temp > 60.0) {
            throw new InvalidSensorDataException("Temperature out of valid range (-10°C to 60°C): " + temp);
        }
        if (humidity < 0.0 || humidity > 100.0) {
            throw new InvalidSensorDataException("Relative humidity must be 0% to 100%: " + humidity);
        }
        if (moisture < 0.0 || moisture > 40.0) {
            throw new InvalidSensorDataException("Moisture must be 0% to 40%: " + moisture);
        }
    }

    public static void main(String[] args) {
        try {
            validateReading(25.0, 105.0, 13.0); // Invalid humidity
        } catch (InvalidSensorDataException ex) {
            System.err.println("Caught Expected Error: " + ex.getMessage());
        }
    }
}
```
</details>

---

## Exercise 4: Batch Registry with Collections (List & Map)

### Problem:
Create a `BatchRegistry` that stores a list of `GrainBatch` objects:
- Implement `addBatch(GrainBatch batch)`.
- Implement `findByCode(String code)` using a `Map<String, GrainBatch>` for $O(1)$ fast lookup.

<details>
<summary><strong>View Solution</strong></summary>

```java
import java.util.*;

class GrainBatch {
    private String id;
    private String code;
    private String grainType;

    public GrainBatch(String id, String code, String grainType) {
        this.id = id;
        this.code = code;
        this.grainType = grainType;
    }

    public String getCode() { return code; }
    public String getGrainType() { return grainType; }
}

public class BatchRegistry {
    private Map<String, GrainBatch> codeIndex = new HashMap<>();

    public void addBatch(GrainBatch batch) {
        codeIndex.put(batch.getCode().toUpperCase(), batch);
    }

    public GrainBatch findByCode(String code) {
        return codeIndex.get(code.toUpperCase());
    }

    public static void main(String[] args) {
        BatchRegistry registry = new BatchRegistry();
        registry.addBatch(new GrainBatch("1", "RCE-2408", "Rice"));
        registry.addBatch(new GrainBatch("2", "WHT-2411", "Wheat"));

        GrainBatch found = registry.findByCode("rce-2408");
        if (found != null) {
            System.out.println("Located Grain: " + found.getGrainType()); // Rice
        }
    }
}
```
</details>

---

## Exercise 5: Telemetry Stream Analysis (Java Streams)

### Problem:
Given a list of `SensorReading` objects:
1. Use Java Streams to filter all readings with moisture $\ge 14.0\%$.
2. Calculate the average temperature across all readings.

<details>
<summary><strong>View Solution</strong></summary>

```java
import java.util.List;

public class Exercise5 {
    public static void main(String[] args) {
        List<SensorReading> readings = List.of(
            new SensorReading("b1", 24.5, 62.0, 12.8),
            new SensorReading("b2", 28.0, 72.0, 14.5),
            new SensorReading("b3", 31.5, 82.0, 16.2),
            new SensorReading("b4", 26.0, 65.0, 13.4)
        );

        // 1. Filter critical moisture readings (>= 14.0%)
        List<SensorReading> criticalReadings = readings.stream()
            .filter(r -> r.getMoisture() >= 14.0)
            .toList();

        System.out.println("Critical readings count: " + criticalReadings.size()); // 2

        // 2. Compute average temperature
        double avgTemp = readings.stream()
            .mapToDouble(SensorReading::getTemperature)
            .average()
            .orElse(0.0);

        System.out.printf("Average Temperature: %.2f °C%n", avgTemp); // 27.50 °C
    }
}
```
</details>

---

## Exercise 6: Optional Safety Check (Handling Missing Records)

### Problem:
Write a method `Optional<GrainBatch> search(String code)` that safely wraps the search result in an `Optional` to avoid `NullPointerException`. Demonstrate how to use `orElseThrow` and `ifPresent`.

<details>
<summary><strong>View Solution</strong></summary>

```java
import java.util.Optional;

public class Exercise6 {
    public static Optional<String> findLocationForBatch(String batchCode) {
        if ("WHT-2411".equalsIgnoreCase(batchCode)) {
            return Optional.of("Nashik — Warehouse B");
        }
        return Optional.empty();
    }

    public static void main(String[] args) {
        // Safe access with ifPresent
        findLocationForBatch("WHT-2411").ifPresent(loc ->
            System.out.println("Location: " + loc)
        );

        // Fallback default with orElse
        String loc = findLocationForBatch("UNKNOWN-99").orElse("Unassigned Storage Bay");
        System.out.println("Resolved Location: " + loc);
    }
}
```
</details>

---

## Ready for Phase 4?

Review your solutions against the checklist in the main learning guide. Once comfortable with these exercises, you are fully prepared to start **Phase 4: Spring Boot Backend Development**!
