package com.bnt.iso.tango.config;

import com.bnt.iso.tango.repository.DataElementRepository;
import com.bnt.iso.tango.services.DataElementService;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.DependsOn;

@Configuration
@RequiredArgsConstructor
@Slf4j
@DependsOn("liquibase")
public class DataElementSeeder {

    private final DataElementRepository repository;
    private final DataElementService service;

    @PersistenceContext
    private EntityManager entityManager;

    @Bean
    public CommandLineRunner seedDataElements() {
        return args -> {
            // Check if the table exists before querying it
            boolean tableExists = tableExists("data_elements");
            if (!tableExists) {
                log.warn("⚠️ Skipping DataElement seeding — table 'data_elements' not found. Liquibase may not have created it yet.");
                return;
            }

            long count = repository.count();
            if (count == 0) {
                service.seedFromConstants();
                log.info("✅ Data Elements seeded on startup.");
            } else if (count < 128) {
                service.seedFromConstants();
                log.info("✅ Data Elements reseeded to ensure completeness.");
            } else {
                log.info("ℹ️ Data Elements already seeded.");
            }
        };
    }

    private boolean tableExists(String tableName) {
        try {
            Object result = entityManager.createNativeQuery(
                            "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = :tableName")
                    .setParameter("tableName", tableName)
                    .getSingleResult();
            return ((Number) result).intValue() > 0;
        } catch (Exception e) {
            log.error("Error checking if table exists: {}", e.getMessage());
            return false;
        }
    }
}
