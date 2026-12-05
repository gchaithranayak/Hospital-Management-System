package com.example.hospitalmanagement.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import com.example.hospitalmanagement.model.Patient;

public interface PatientRepository extends JpaRepository<Patient, Integer> {
    @Query(value = "SELECT AUTO_INCREMENT FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Patients'", nativeQuery = true)
    Integer findNextAutoIncrementId();
    List<Patient> findByAdmissionDateBetween(LocalDate startDate, LocalDate endDate);
    List<Patient> findByAilmentContainingIgnoreCase(String ailment);
    List<Patient> findByAssignedDoctorIgnoreCase(String doctorName);
}
