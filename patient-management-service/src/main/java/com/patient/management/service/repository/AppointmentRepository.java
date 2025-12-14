package com.patient.management.service.repository;

import com.patient.management.service.entity.Appointment;
import com.patient.management.service.enums.Status;
import org.springframework.data.domain.Page;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AppointmentRepository  extends JpaRepository<Appointment, Long> , JpaSpecificationExecutor<Appointment> {

    /**
     * Fetches all appointments for a specific patient ID, supporting pagination. [cite: 18, 67]
     */
    Page<Appointment> findByPatientId(Long patientId, Pageable pageable);



}

