
package com.example.demo.repository;

import com.example.demo.model.IncidentReport;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface IncidentReportRepository extends MongoRepository<IncidentReport, String> {
}