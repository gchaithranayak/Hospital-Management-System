package com.example.hospitalmanagement.service;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import com.example.hospitalmanagement.dto.PatientDTO;

public interface PatientService {
    Integer getNextPatientId();
    PatientDTO createPatient(PatientDTO dto);
    List<PatientDTO> getAllPatients();
    PatientDTO getPatientById(Integer patientId);
    PatientDTO updatePatient(Integer patientId, PatientDTO dto);
    void deletePatient(Integer patientId);
    List<PatientDTO> getAdmissionsBetween(LocalDate start, LocalDate end);
    List<PatientDTO> getByAilment(String ailment);
    List<PatientDTO> getByDoctor(String doctor);
    Map<String, Long> getPatientCountsByDoctor();
}
