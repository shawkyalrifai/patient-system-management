package com.patient.management.service.service;

import com.patient.management.service.dto.PatientDto;
import com.patient.management.service.entity.Appointment;
import com.patient.management.service.entity.Patient;
import com.patient.management.service.exception.ResourceNotFoundException;
import com.patient.management.service.mapper.PatientMapper;
import com.patient.management.service.repository.PatientRepository;
import jakarta.validation.ValidationException;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class PatientService {
    private final PatientRepository patientRepository;
    private final PatientMapper patientMapper;

    private void validatePatient(PatientDto patientDto, Long existingId) {
        Optional<Patient> existingPatientOpt = patientRepository.findByEmail(patientDto.getEmail());

        if (existingPatientOpt.isPresent()) {
            Patient existingPatient = existingPatientOpt.get();

            if (existingId == null || !existingPatient.getId().equals(existingId)) {
                throw new ValidationException("Email already exists: " + patientDto.getEmail());
            }
        }
    }

    public PatientDto createPatient(PatientDto patientDto) {

        validatePatient(patientDto, null);

        Patient patient = patientMapper.toEntity(patientDto);
        Patient savedPatient = patientRepository.save(patient);

        return patientMapper.toDto(savedPatient);
    }

    public Page<PatientDto> getAllPatients(Pageable pageable, String search) {
        Page<Patient> patientsPage;

        if (search != null && !search.trim().isEmpty()) {
            String query = search.toLowerCase();
            patientsPage = patientRepository.findByFirstNameContainingOrLastNameContainingOrEmailContaining(
                    query, query, query, pageable);
        } else {

            patientsPage = patientRepository.findAll(pageable);
        }

        return patientsPage.map(patientMapper::toDto);
    }

    public PatientDto getPatientById(Long id) {
        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with ID: " + id));

        return patientMapper.toDto(patient);
    }

    public PatientDto updatePatient(Long id, PatientDto patientDto) {
        Patient existingPatient = patientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with ID: " + id));

        validatePatient(patientDto, id);

        existingPatient.setFirstName(patientDto.getFirstName());
        existingPatient.setLastName(patientDto.getLastName());
        existingPatient.setDateOfBirth(patientDto.getDateOfBirth());
        existingPatient.setEmail(patientDto.getEmail());
        existingPatient.setPhone(patientDto.getPhone());

        Patient updatedPatient = patientRepository.save(existingPatient);
        return patientMapper.toDto(updatedPatient);
    }

    public void deletePatient(Long id) {
        if (!patientRepository.existsById(id)) {
            throw new ResourceNotFoundException("Patient not found with ID: " + id);
        }
        patientRepository.deleteById(id);
    }

    public List<PatientDto> getAllPatientsForExport(String search) {
        List<Patient> patients;

        if (search != null && !search.trim().isEmpty()) {
            patients = patientRepository.findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCaseOrEmailContainingIgnoreCase(
                    search, search, search
            );
        } else {
            patients = patientRepository.findAll();
        }
        return patients.stream()
                .map(patientMapper::toDto)
                .collect(Collectors.toList());
    }
}
