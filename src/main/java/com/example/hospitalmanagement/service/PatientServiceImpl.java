package com.example.hospitalmanagement.service;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.hospitalmanagement.dto.PatientDTO;
import com.example.hospitalmanagement.model.Patient;
import com.example.hospitalmanagement.repository.PatientRepository;

@Service
@Transactional
public class PatientServiceImpl implements PatientService {

    private final PatientRepository repository;

    public PatientServiceImpl(PatientRepository repository) {
        this.repository = repository;
    }

    @Override
    @Transactional(readOnly = true)
    public Integer getNextPatientId() {
        Integer nextId = repository.findNextAutoIncrementId();
        if (nextId != null) return nextId;
        return repository.findAll().stream()
                .map(Patient::getPatientId)
                .max(Integer::compareTo)
                .orElse(0) + 1;
    }

    @Override
    public PatientDTO createPatient(PatientDTO dto) {
        validatePatientDates(dto);
        Patient saved = repository.save(dto.toEntity());
        return PatientDTO.fromEntity(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PatientDTO> getAllPatients() {
        return repository.findAll().stream()
                .map(PatientDTO::fromEntity)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PatientDTO getPatientById(Integer patientId) {
        return PatientDTO.fromEntity(findPatient(patientId));
    }

    @Override
    public PatientDTO updatePatient(Integer patientId, PatientDTO dto) {
        validatePatientDates(dto);
        Patient patient = findPatient(patientId);
        patient.setPatientName(dto.getPatientName().trim());
        patient.setDob(dto.getDob());
        patient.setGender(dto.getGender());
        patient.setAdmissionDate(dto.getAdmissionDate());
        patient.setAilment(dto.getAilment().trim());
        patient.setAssignedDoctor(dto.getAssignedDoctor().trim());
        return PatientDTO.fromEntity(repository.save(patient));
    }

    @Override
    public void deletePatient(Integer patientId) {
        Patient patient = findPatient(patientId);
        repository.delete(patient);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PatientDTO> getAdmissionsBetween(LocalDate start, LocalDate end) {
        if (start == null || end == null || start.isAfter(end)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Start date must be on or before end date.");
        }
        return repository.findByAdmissionDateBetween(start, end).stream()
                .map(PatientDTO::fromEntity).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<PatientDTO> getByAilment(String ailment) {
        if (ailment == null || ailment.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ailment is required.");
        }
        return repository.findByAilmentContainingIgnoreCase(ailment.trim()).stream()
                .map(PatientDTO::fromEntity).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<PatientDTO> getByDoctor(String doctor) {
        if (doctor == null || doctor.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Doctor name is required.");
        }
        return repository.findByAssignedDoctorIgnoreCase(doctor.trim()).stream()
                .map(PatientDTO::fromEntity).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Long> getPatientCountsByDoctor() {
        return repository.findAll().stream().collect(Collectors.groupingBy(
                Patient::getAssignedDoctor, Collectors.counting()));
    }

    private Patient findPatient(Integer patientId) {
        return repository.findById(patientId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Patient not found with ID: " + patientId));
    }

    private void validatePatientDates(PatientDTO dto) {
        if (dto.getDob() != null && dto.getDob().isAfter(LocalDate.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Date of birth cannot be in the future.");
        }
        if (dto.getDob() != null && dto.getAdmissionDate() != null
                && dto.getDob().isAfter(dto.getAdmissionDate())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Date of birth cannot be after admission date.");
        }
    }
}
