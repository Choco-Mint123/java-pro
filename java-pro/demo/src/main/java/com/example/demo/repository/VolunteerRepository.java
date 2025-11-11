// src/main/java/com/example/demo/repository/VolunteerRepository.java

package com.example.demo.repository;

import com.example.demo.model.Volunteer;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface VolunteerRepository extends MongoRepository<Volunteer, String> {
}