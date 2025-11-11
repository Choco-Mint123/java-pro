package com.example.demo.controller;

import com.twilio.Twilio;
import com.twilio.rest.verify.v2.service.Verification;
import com.twilio.rest.verify.v2.service.VerificationCheck;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/phone")
@CrossOrigin(origins = "http://localhost:8080")
public class PhoneVerificationController {


    private static final String ACCOUNT_SID = "SKd63c38674fe4ef8703edf080686e3709";
    private static final String AUTH_TOKEN = "soxsARN9alkmqCVkZCipU9BxdDVAX9iP";
    private static final String VERIFY_SERVICE_SID = "VA7d08da7e7546ce31969308556caf10d8";

    public PhoneVerificationController() {
        Twilio.init(ACCOUNT_SID, AUTH_TOKEN);
    }

    // Send OTP to phone
    @PostMapping("/send")
    public ResponseEntity<?> sendOtp(@RequestParam String phone) {
        try {
            if (!phone.startsWith("+")) {
                phone = "+91" + phone;
            }

            Verification verification = Verification.creator(
                    VERIFY_SERVICE_SID,
                    phone,
                    "sms"
            ).create();

            return ResponseEntity.ok("OTP sent to " + phone);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Failed to send OTP: " + e.getMessage());
        }
    }
    @PostMapping("/verify")
    public ResponseEntity<?> verifyOtp(@RequestParam String phone, @RequestParam String code) {
        try {
            if (!phone.startsWith("+")) {
                phone = "+91" + phone;
            }

            VerificationCheck verificationCheck = VerificationCheck.creator(
                            VERIFY_SERVICE_SID
                    )
                    .setTo(phone)
                    .setCode(code)
                    .create();

            if ("approved".equals(verificationCheck.getStatus())) {
                return ResponseEntity.ok("Phone verified successfully!");
            } else {
                return ResponseEntity.badRequest().body("Invalid OTP");
            }
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Verification failed: " + e.getMessage());
        }
    }
}
