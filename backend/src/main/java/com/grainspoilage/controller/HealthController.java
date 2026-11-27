package com.grainspoilage.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * HealthController — provides a simple health-check endpoint.
 *
 * KEY ANNOTATIONS EXPLAINED:
 *
 * @RestController
 *   A specialised @Controller that automatically serialises the
 *   return value to JSON (via Jackson). No need to annotate each
 *   method with @ResponseBody.
 *
 * @RequestMapping("/api")
 *   All endpoints in this class will start with /api.
 *   So @GetMapping("/health") becomes GET /api/health.
 *
 * @GetMapping("/health")
 *   Shortcut for @RequestMapping(method = RequestMethod.GET, path="/health").
 *   Maps HTTP GET requests to this method.
 *
 * ResponseEntity<T>
 *   A wrapper that lets us control the HTTP status code AND the
 *   response body. ResponseEntity.ok(...) sets status 200 OK.
 */
@RestController
@RequestMapping("/api")
@org.springframework.web.bind.annotation.CrossOrigin(origins = "*")
public class HealthController {

    /**
     * GET /api/health
     *
     * Returns a JSON object confirming the service is running.
     * Example response:
     * {
     *   "status": "UP",
     *   "service": "grain-spoilage-backend",
     *   "phase": "4 - Spring Boot Initialization",
     *   "timestamp": "2024-01-01T00:00:00Z"
     * }
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        // LinkedHashMap preserves insertion order in the JSON output
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("status", "UP");
        response.put("service", "grain-spoilage-backend");
        response.put("phase", "4 - Spring Boot Initialization");
        response.put("version", "0.0.1-SNAPSHOT");
        response.put("timestamp", Instant.now().toString());

        // ResponseEntity.ok() = HTTP 200 OK with the map as the JSON body
        return ResponseEntity.ok(response);
    }
}
