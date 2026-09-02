package com.smartattend.backend;

import com.smartattend.backend.model.Admin;
import com.smartattend.backend.repository.AdminRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner createAdmin(
            AdminRepository adminRepository,
            PasswordEncoder passwordEncoder
    ) {
        return args -> {

            String adminEmail = "admin@bmsce.edu.in";

            if (!adminRepository.existsByEmail(adminEmail)) {

                Admin admin = new Admin();

                admin.setName("Administrator");
                admin.setEmail(adminEmail);

                // Store HASHED password, not plain text
                admin.setPassword(
                        passwordEncoder.encode("admin123")
                );

                admin.setRole("ADMIN");

                adminRepository.save(admin);

                System.out.println("Initial admin account created.");
            }
        };
    }
}