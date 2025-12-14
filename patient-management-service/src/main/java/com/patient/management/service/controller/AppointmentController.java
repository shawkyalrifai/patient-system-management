    package com.patient.management.service.controller;

    import com.patient.management.service.dto.AppointmentDto;
    import com.patient.management.service.service.AppointmentService;
    import jakarta.validation.Valid;
    import lombok.RequiredArgsConstructor;
    import org.springframework.http.HttpStatus;
    import org.springframework.http.ResponseEntity;
    import org.springframework.security.access.prepost.PreAuthorize;
    import org.springframework.web.bind.annotation.*;

    @RestController
    @RequestMapping("/api/appointments")
    @RequiredArgsConstructor
    public class AppointmentController {

        private final AppointmentService appointmentService;

        @PostMapping
        @PreAuthorize("hasRole('ADMIN')")
        public ResponseEntity<AppointmentDto> createAppointment(@Valid @RequestBody AppointmentDto appointmentDto) {
            AppointmentDto createdAppointment = appointmentService.createAppointment(appointmentDto);
            return new ResponseEntity<>(createdAppointment, HttpStatus.CREATED);
        }
        @GetMapping("/{id}")
        @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
        public ResponseEntity<AppointmentDto> getAppointmentById(@PathVariable Long id) {
            AppointmentDto appointment = appointmentService.getAppointmentById(id);
            return ResponseEntity.ok(appointment);
        }
        @PutMapping("/{id}")
        @PreAuthorize("hasRole('ADMIN')")
        public ResponseEntity<AppointmentDto> updateAppointment(@PathVariable Long id, @Valid @RequestBody AppointmentDto appointmentDto) {
            AppointmentDto updatedAppointment = appointmentService.updateAppointment(id, appointmentDto);
            return ResponseEntity.ok(updatedAppointment);
        }

        @DeleteMapping("/{id}")
        @PreAuthorize("hasRole('ADMIN')")
        public ResponseEntity<Void> deleteAppointment(@PathVariable Long id) {
            appointmentService.deleteAppointment(id);
            return ResponseEntity.noContent().build();
        }


    }
