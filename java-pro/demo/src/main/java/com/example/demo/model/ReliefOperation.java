package com.example.demo.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;

@Document(collection = "relief_operations")
public class ReliefOperation {

    @Id
    private String id;
    private String name;
    private String location;
    private String description;
    private String status;
    private Instant createdAt;

    private int foodRequired;
    private int sheltersRequired;
    private int medicalRequired;

    private int foodAvailable;
    private int sheltersAvailable;
    private int medicalAvailable;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public int getFoodRequired() { return foodRequired; }
    public void setFoodRequired(int foodRequired) { this.foodRequired = foodRequired; }

    public int getSheltersRequired() { return sheltersRequired; }
    public void setSheltersRequired(int sheltersRequired) { this.sheltersRequired = sheltersRequired; }

    public int getMedicalRequired() { return medicalRequired; }
    public void setMedicalRequired(int medicalRequired) { this.medicalRequired = medicalRequired; }

    public int getFoodAvailable() { return foodAvailable; }
    public void setFoodAvailable(int foodAvailable) { this.foodAvailable = foodAvailable; }

    public int getSheltersAvailable() { return sheltersAvailable; }
    public void setSheltersAvailable(int sheltersAvailable) { this.sheltersAvailable = sheltersAvailable; }

    public int getMedicalAvailable() { return medicalAvailable; }
    public void setMedicalAvailable(int medicalAvailable) { this.medicalAvailable = medicalAvailable; }
}

