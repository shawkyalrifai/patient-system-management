package com.patient.management.service.service;

import com.patient.management.service.dto.AppointmentDto;
import com.patient.management.service.entity.Appointment;
import com.patient.management.service.entity.Patient;
import com.patient.management.service.enums.Status;
import com.patient.management.service.exception.ResourceNotFoundException;
import com.patient.management.service.mapper.AppointmentMapper;
import com.patient.management.service.repository.AppointmentRepository;
import com.patient.management.service.repository.PatientRepository;
import jakarta.validation.ValidationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final AppointmentMapper appointmentMapper;

    /**
     * Helper method to validate appointment business rules.
     */
    private void validateAppointment(AppointmentDto dto) {
        if (dto.getStatus() == Status.SCHEDULED && dto.getAppointmentDate().isBefore(LocalDateTime.now())) {
            throw new ValidationException("Scheduled appointments must be set for a future date.");
        }
    }

    /**
     * Creates a new appointment for a specific patient.
     * @param dto Appointment data including patientId.
     * @return The created AppointmentDto.
     */
    public AppointmentDto createAppointment(AppointmentDto dto) {
        validateAppointment(dto);

        Patient patient = patientRepository.findById(dto.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with ID: " + dto.getPatientId()));

        Appointment appointment = appointmentMapper.toEntity(dto);
        appointment.setPatient(patient);

        Appointment savedAppointment = appointmentRepository.save(appointment);
        return appointmentMapper.toDto(savedAppointment);
    }

    /**
     * Fetches a single appointment by ID.
     */
    public AppointmentDto getAppointmentById(Long id) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with ID: " + id));
        return appointmentMapper.toDto(appointment);
    }

    /**
     * Fetches all appointments for a specific patient, supporting pagination.
     * Mapped to the endpoint /patients/{id}/appointments.
     */
    /**
     * Updates an existing appointment.
     */
    public AppointmentDto updateAppointment(Long id, AppointmentDto dto) {
        validateAppointment(dto);

        Appointment existingAppointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with ID: " + id));

        if (!existingAppointment.getPatient().getId().equals(dto.getPatientId())) {
            throw new ValidationException("Cannot change patient for an existing appointment.");
        }

        existingAppointment.setAppointmentDate(dto.getAppointmentDate());
        existingAppointment.setReason(dto.getReason());
        existingAppointment.setStatus(dto.getStatus());

        Appointment updatedAppointment = appointmentRepository.save(existingAppointment);
        return appointmentMapper.toDto(updatedAppointment);
    }

    /**
     * Deletes an appointment by ID.
     */
    public void deleteAppointment(Long id) {
        if (!appointmentRepository.existsById(id)) {
            throw new ResourceNotFoundException("Appointment not found with ID: " + id);
        }
        appointmentRepository.deleteById(id);
    }

    public Page<AppointmentDto> getAppointmentsByPatient(Long patientId, Pageable pageable) {

        if (!patientRepository.existsById(patientId)) {
            throw new ResourceNotFoundException("Patient not found with ID: " + patientId);
        }

        Page<Appointment> appointmentsPage = appointmentRepository.findByPatientId(patientId, pageable);

        return appointmentsPage.map(appointmentMapper::toDto);
    }
}

