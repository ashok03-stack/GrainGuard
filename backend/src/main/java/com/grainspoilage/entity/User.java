package com.grainspoilage.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

/**
 * User Entity - represents system users (Administrators, Storage Managers, Inspectors).
 *
 * JPA Annotations Explained:
 * - @Entity: Tells JPA/Hibernate that this Java class maps directly to a relational database table.
 * - @Table(name = "users"): Customizes the database table name ("users" instead of reserved word "user").
 * - @Id: Marks the primary key field.
 * - @GeneratedValue(strategy = GenerationType.IDENTITY): Auto-increment primary key in MySQL (AUTO_INCREMENT).
 * - @Column: Maps the field to a table column and sets constraints (nullable, unique, length).
 */
@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Name cannot be blank")
    @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @NotBlank(message = "Email cannot be blank")
    @Email(message = "Invalid email format")
    @Column(name = "email", nullable = false, unique = true, length = 120)
    private String email;

    @NotBlank(message = "Password cannot be blank")
    @Size(min = 6, message = "Password hash must be at least 6 characters")
    @Column(name = "password", nullable = false, length = 255)
    private String password;

    @NotBlank(message = "Role cannot be blank")
    @Column(name = "role", nullable = false, length = 30)
    private String role; // e.g. "ROLE_ADMIN", "ROLE_STORAGE_MANAGER", "ROLE_INSPECTOR"

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // Default no-argument constructor is MANDATORY for JPA reflection
    public User() {
    }

    public User(String name, String email, String password, String role) {
        this.name = name;
        this.email = email;
        this.password = password;
        this.role = role;
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
