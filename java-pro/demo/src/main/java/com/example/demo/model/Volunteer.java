package com.example.demo.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

@Document(collection = "volunteers")
public class Volunteer {

    @Id
    private String id;

    @NotBlank
    private String name;

    @Email
    private String email;

    @NotBlank
    private String phone;

    private String skills;
    private String availability;
    private String idFileUrl;

    private boolean verified;

    public Volunteer() {
        this.verified = false;
    }

    public Volunteer(String name, String phone, String email, String skills, String availability, String idFileUrl) {
        this.name = name;
        this.phone = phone;
        this.email = email;
        this.skills = skills;
        this.availability = availability;
        this.idFileUrl = idFileUrl;
        this.verified = false;
    }


    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getSkills() { return skills; }
    public void setSkills(String skills) { this.skills = skills; }

    public String getAvailability() { return availability; }
    public void setAvailability(String availability) { this.availability = availability; }

    public String getIdFileUrl() { return idFileUrl; }
    public void setIdFileUrl(String idFileUrl) { this.idFileUrl = idFileUrl; }

    public boolean isVerified() { return verified; }
    public void setVerified(boolean verified) { this.verified = verified; }
}

