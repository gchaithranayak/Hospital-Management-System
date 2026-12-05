package com.example.hospitalmanagement.dto;

import java.time.LocalDate;
import java.time.Period;

import com.example.hospitalmanagement.model.Patient;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class PatientDTO {

    private Integer patientId;

    @NotBlank(message = "Patient name is required.")
    @Pattern(regexp = "^[A-Za-z]+(?:\\s+[A-Za-z]+)*$", message = "Patient name must contain alphabets only.")
    @Size(max = 100, message = "Patient name cannot exceed 100 characters.")
    private String patientName;

    @NotNull(message = "Date of birth is required.")
    @PastOrPresent(message = "Date of birth cannot be in the future.")
    private LocalDate dob;

    @NotBlank(message = "Gender is required.")
    private String gender;

    @NotNull(message = "Admission date is required.")
    @PastOrPresent(message = "Admission date cannot be in the future.")
    private LocalDate admissionDate;

    @NotBlank(message = "Ailment is required.")
    @Size(max = 255, message = "Ailment cannot exceed 255 characters.")
    private String ailment;

    @NotBlank(message = "Doctor assignment is required.")
    @Size(max = 100, message = "Doctor name cannot exceed 100 characters.")
    private String assignedDoctor;

    public PatientDTO() {}

    public static PatientDTO fromEntity(Patient patient) {
        PatientDTO dto = new PatientDTO();
        dto.setPatientId(patient.getPatientId());
        dto.setPatientName(patient.getPatientName());
        dto.setDob(patient.getDob());
        dto.setGender(patient.getGender());
        dto.setAdmissionDate(patient.getAdmissionDate());
        dto.setAilment(patient.getAilment());
        dto.setAssignedDoctor(patient.getAssignedDoctor());
        return dto;
    }

    public Patient toEntity() {
        Patient patient = new Patient();
        patient.setPatientName(patientName == null ? null : patientName.trim());
        patient.setDob(dob);
        patient.setGender(gender);
        patient.setAdmissionDate(admissionDate);
        patient.setAilment(ailment == null ? null : ailment.trim());
        patient.setAssignedDoctor(assignedDoctor == null ? null : assignedDoctor.trim());
        return patient;
    }

    public Integer getPatientId() { return patientId; }
    public void setPatientId(Integer patientId) { this.patientId = patientId; }

    public String getPatientName() { return patientName; }
    public void setPatientName(String patientName) { this.patientName = patientName; }

    public LocalDate getDob() { return dob; }
    public void setDob(LocalDate dob) { this.dob = dob; }

    public int getAge() {
        return dob == null ? 0 : Period.between(dob, LocalDate.now()).getYears();
    }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    public LocalDate getAdmissionDate() { return admissionDate; }
    public void setAdmissionDate(LocalDate admissionDate) { this.admissionDate = admissionDate; }

    public String getAilment() { return ailment; }
    public void setAilment(String ailment) { this.ailment = ailment; }

    public String getAssignedDoctor() { return assignedDoctor; }
    public void setAssignedDoctor(String assignedDoctor) { this.assignedDoctor = assignedDoctor; }
}
