package com.example.demo.controller;

import com.example.demo.model.Volunteer;
import com.example.demo.repository.VolunteerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:8080")
public class VolunteerController {

    @Autowired
    private VolunteerRepository volunteerRepository;

    private static final String UPLOAD_DIR = "./uploads/";

    @PostMapping(value = "/register", consumes = "multipart/form-data")
    public ResponseEntity<?> registerVolunteer(
            @RequestParam("name") String name,
            @RequestParam("phone") String phone,
            @RequestParam(value = "email", required = false) String email,
            @RequestParam("skills") String skills,
            @RequestParam(value = "availability", required = false) String availability,
            @RequestParam(value = "idFile", required = false) MultipartFile idFile) {

        String idFileUrl = null;
        if (idFile != null && !idFile.isEmpty()) {
            try {
                Path uploadPath = Paths.get(UPLOAD_DIR);
                if (!Files.exists(uploadPath)) Files.createDirectories(uploadPath);

                String originalFilename = idFile.getOriginalFilename();
                String fileExtension = "";
                if (originalFilename != null && originalFilename.contains(".")) {
                    fileExtension = originalFilename.substring(originalFilename.lastIndexOf("."));
                }
                String uniqueFileName = UUID.randomUUID().toString() + fileExtension;

                Path filePath = uploadPath.resolve(uniqueFileName);
                Files.copy(idFile.getInputStream(), filePath);

                idFileUrl = "/uploads/" + uniqueFileName;

            } catch (IOException e) {
                e.printStackTrace();
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error uploading file.");
            }
        }
        Volunteer volunteer = new Volunteer(name, phone, email, skills, availability, idFileUrl);
        return ResponseEntity.status(HttpStatus.CREATED).body(volunteerRepository.save(volunteer));
    }

    @GetMapping("/admin/volunteers")
    public ResponseEntity<List<Volunteer>> getAllVolunteers() {
        return ResponseEntity.ok(volunteerRepository.findAll());
    }


    @PutMapping("/admin/volunteers/{id}/verify")
    public ResponseEntity<Volunteer> verifyVolunteer(@PathVariable String id) {
        Optional<Volunteer> volunteerOpt = volunteerRepository.findById(id);
        if (!volunteerOpt.isPresent()) {
            return ResponseEntity.notFound().build();
        }

        Volunteer volunteer = volunteerOpt.get();
        volunteer.setVerified(true);
        Volunteer updatedVolunteer = volunteerRepository.save(volunteer);



        return ResponseEntity.ok(updatedVolunteer);
    }
}

