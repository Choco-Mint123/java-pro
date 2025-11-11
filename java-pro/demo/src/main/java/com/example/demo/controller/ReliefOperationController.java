package com.example.demo.controller;

import com.example.demo.model.ReliefOperation;
import com.example.demo.repository.ReliefOperationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:8080")
public class ReliefOperationController {

    @Autowired
    private ReliefOperationRepository operationRepository;

    @GetMapping("/operations")
    public ResponseEntity<List<ReliefOperation>> getAllOperations() {
        return ResponseEntity.ok(operationRepository.findAll());
    }

    @GetMapping("/admin/operations")
    public ResponseEntity<List<ReliefOperation>> getAdminAllOperations() {
        return ResponseEntity.ok(operationRepository.findAll());
    }


    @PostMapping("/admin/operations")
    public ResponseEntity<ReliefOperation> createOperation(@RequestBody ReliefOperation operation) {
        if (operation.getName() == null || operation.getName().trim().isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        operation.setId(UUID.randomUUID().toString());
        operation.setCreatedAt(Instant.now());
        if (operation.getStatus() == null) operation.setStatus("Planning");
        return ResponseEntity.ok(operationRepository.save(operation));
    }


    @PutMapping("/admin/operations/{id}")
    public ResponseEntity<ReliefOperation> updateOperation(@PathVariable String id, @RequestBody ReliefOperation updates) {
        return operationRepository.findById(id)
                .map(operation -> {
                    operation.setName(updates.getName());
                    operation.setLocation(updates.getLocation());
                    operation.setDescription(updates.getDescription());
                    operation.setStatus(updates.getStatus());
                    operation.setFoodRequired(updates.getFoodRequired());
                    operation.setSheltersRequired(updates.getSheltersRequired());
                    operation.setMedicalRequired(updates.getMedicalRequired());
                    operation.setFoodAvailable(updates.getFoodAvailable());
                    operation.setSheltersAvailable(updates.getSheltersAvailable());
                    operation.setMedicalAvailable(updates.getMedicalAvailable());
                    return ResponseEntity.ok(operationRepository.save(operation));
                })
                .orElse(ResponseEntity.notFound().build());
    }


    @GetMapping("/operations/summary")
    public ResponseEntity<Map<String, Map<String, Integer>>> getResourceSummary() {
        List<ReliefOperation> operations = operationRepository.findAll();

        int totalFoodNeeded = 0;
        int totalFoodAvailable = 0;
        int totalSheltersNeeded = 0;
        int totalSheltersAvailable = 0;
        int totalMedicalNeeded = 0;
        int totalMedicalAvailable = 0;

        for (ReliefOperation op : operations) {
            totalFoodNeeded += op.getFoodRequired();
            totalFoodAvailable += op.getFoodAvailable();
            totalSheltersNeeded += op.getSheltersRequired();
            totalSheltersAvailable += op.getSheltersAvailable();
            totalMedicalNeeded += op.getMedicalRequired();
            totalMedicalAvailable += op.getMedicalAvailable();
        }

        Map<String, Integer> foodSummary = Map.of("needed", totalFoodNeeded, "available", totalFoodAvailable);
        Map<String, Integer> sheltersSummary = Map.of("needed", totalSheltersNeeded, "available", totalSheltersAvailable);
        Map<String, Integer> medicalSummary = Map.of("needed", totalMedicalNeeded, "available", totalMedicalAvailable);

        Map<String, Map<String, Integer>> summary = Map.of(
                "food", foodSummary,
                "shelters", sheltersSummary,
                "medical", medicalSummary
        );

        return ResponseEntity.ok(summary);
    }
}

