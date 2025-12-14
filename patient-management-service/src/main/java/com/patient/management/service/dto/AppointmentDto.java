package com.patient.management.service.dto;

import com.patient.management.service.enums.Status;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDateTime;
@Data
public class AppointmentDto {

    private Long id;

    @NotNull(message = "Appointment date is required")
    private LocalDateTime appointmentDate;

    @NotBlank(message = "Reason is required")
    @Size(min = 5, message = "Reason must be at least 5 characters long")
    private String reason;

    @NotNull(message = "Status is required")
    private Status status;

    @NotNull(message = "Patient ID is required")
    private Long patientId;
}
