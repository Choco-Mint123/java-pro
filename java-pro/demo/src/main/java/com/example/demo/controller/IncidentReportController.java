package com.example.demo.controller;

import com.example.demo.model.IncidentReport;
import com.example.demo.repository.IncidentReportRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(
        origins = "http://localhost:8080",
        allowedHeaders = "*",
        methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE, RequestMethod.OPTIONS}
)
public class IncidentReportController {

    @Autowired
    private IncidentReportRepository reportRepository;

    private static final String UPLOAD_DIR = "./uploads/incidents/";


    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<?> createIncidentReport(
            @RequestParam("issueType") String issueType,
            @RequestParam("description") String description,
            @RequestParam(value = "location", required = false) String location,
            @RequestParam(value = "urgency", required = false) String urgency,
            @RequestPart(value = "images", required = false) MultipartFile[] images) {
        //File uplaod only
        List<String> imageUrls = new ArrayList<>();
        if (images != null && images.length > 0) {
            for (MultipartFile image : images) {
                if (!image.isEmpty()) {
                    try {
                        Path uploadPath = Paths.get(UPLOAD_DIR);
                        if (!Files.exists(uploadPath)) {
                            Files.createDirectories(uploadPath);
                        }

                        String originalFilename = image.getOriginalFilename();
                        String fileExtension = "";
                        if (originalFilename != null && originalFilename.contains(".")) {
                            fileExtension = originalFilename.substring(originalFilename.lastIndexOf("."));
                        }
                        String uniqueFileName = UUID.randomUUID().toString() + fileExtension;

                        Path filePath = uploadPath.resolve(uniqueFileName);
                        Files.copy(image.getInputStream(), filePath);
                        imageUrls.add(filePath.toString());

                    } catch (IOException e) {
                        e.printStackTrace();
                        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                                .body("Error uploading images: " + e.getMessage());
                    }
                }
            }
        }

        IncidentReport report = new IncidentReport();
        report.setIssueType(issueType);
        report.setDescription(description);
        report.setLocation(location);
        report.setUrgency(urgency);
        report.setImageUrls(imageUrls);

        IncidentReport savedReport = reportRepository.save(report);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedReport);
    }


    @GetMapping
    public ResponseEntity<List<IncidentReport>> getAllReports() {
        try {
            List<IncidentReport> reports = reportRepository.findAll();
            return ResponseEntity.ok(reports);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }
}