package com.grainspoilage.repository;

import com.grainspoilage.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * UserRepository - Spring Data JPA repository for User entity.
 *
 * Spring Data JPA Concept:
 * By extending JpaRepository<User, Long>, Spring automatically generates
 * implementations for standard CRUD methods:
 * - save(User entity)
 * - findById(Long id)
 * - findAll()
 * - deleteById(Long id)
 * - count(), existsById(), etc.
 *
 * Query Method Derivation:
 * Methods like findByEmail(String email) are parsed automatically by Spring Data:
 * "findBy" + property name "Email". No manual SQL/JPQL writing is needed!
 */
@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);
}
