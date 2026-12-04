package com.example.hospitalmanagement.controller;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.hospitalmanagement.dto.PatientDTO;
import com.example.hospitalmanagement.service.PatientService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/patients")
public class PatientController {

    private final PatientService service;

    public PatientController(PatientService service) {
        this.service = service;
    }

    @GetMapping("/next-id")
    public ResponseEntity<Integer> getNextPatientId() {
        Integer nextId = service.getNextPatientId();
        return ResponseEntity.ok(nextId);
    }

    @PostMapping
    public ResponseEntity<PatientDTO> createPatient(@Valid @RequestBody PatientDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createPatient(dto));
    }

    @GetMapping
    public ResponseEntity<List<PatientDTO>> getAllPatients() {
        return ResponseEntity.ok(service.getAllPatients());
    }

    @GetMapping("/{patientId}")
    public ResponseEntity<PatientDTO> getPatientById(@PathVariable Integer patientId) {
        return ResponseEntity.ok(service.getPatientById(patientId));
    }

    @PutMapping("/{patientId}")
    public ResponseEntity<PatientDTO> updatePatient(
            @PathVariable Integer patientId, @Valid @RequestBody PatientDTO dto) {
        return ResponseEntity.ok(service.updatePatient(patientId, dto));
    }

    @DeleteMapping("/{patientId}")
    public ResponseEntity<Void> deletePatient(@PathVariable Integer patientId) {
        service.deletePatient(patientId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/reports/admissions")
    public ResponseEntity<List<PatientDTO>> admissionsReport(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return ResponseEntity.ok(service.getAdmissionsBetween(start, end));
    }

    @GetMapping("/reports/ailment")
    public ResponseEntity<List<PatientDTO>> ailmentReport(@RequestParam String ailment) {
        return ResponseEntity.ok(service.getByAilment(ailment));
    }

    @GetMapping("/reports/doctor")
    public ResponseEntity<List<PatientDTO>> doctorReport(@RequestParam String doctor) {
        return ResponseEntity.ok(service.getByDoctor(doctor));
    }

    @GetMapping("/reports/doctor-counts")
    public ResponseEntity<Map<String, Long>> doctorCounts() {
        return ResponseEntity.ok(service.getPatientCountsByDoctor());
    }
}
