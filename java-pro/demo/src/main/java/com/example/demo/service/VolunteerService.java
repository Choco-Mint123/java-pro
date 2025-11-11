package com.example.demo.service;

import com.example.demo.model.Volunteer;
import com.example.demo.repository.VolunteerRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class VolunteerService {
    private final VolunteerRepository repository;

    public VolunteerService(VolunteerRepository repository) {
        this.repository = repository;
    }

    public Volunteer registerVolunteer(Volunteer volunteer) {
        return repository.save(volunteer);
    }

    public List<Volunteer> getAllVolunteers() {
        return repository.findAll();
    }
}