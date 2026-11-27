package com.grainspoilage;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * GrainSpoilageApplication — the entry point of our Spring Boot application.
 *
 * @SpringBootApplication is a shortcut that combines three annotations:
 *
 *   @Configuration      — marks this class as a source of Spring bean definitions
 *   @EnableAutoConfiguration — tells Spring Boot to auto-configure beans based on
 *                              what's on the classpath (e.g. if spring-web is present,
 *                              Spring MVC is configured automatically)
 *   @ComponentScan      — scans the current package (com.grainspoilage) and all
 *                          sub-packages for @Component, @Service, @Repository,
 *                          @RestController, etc.
 *
 * SpringApplication.run() boots the embedded Tomcat server and starts the app.
 */
@SpringBootApplication
public class GrainSpoilageApplication {

    public static void main(String[] args) {
        SpringApplication.run(GrainSpoilageApplication.class, args);
    }
}
