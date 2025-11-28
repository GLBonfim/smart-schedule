package com.smart.schedule.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
public class Appointment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDateTime dateTime;

    private String customerName;

    private String customerPhone;

    @ManyToOne
    private ServiceEntity service;

    @Enumerated(EnumType.STRING)
    private Status status = Status.SCHEDULED;

    public enum Status {
        SCHEDULED,
        CANCELLED,
        DONE
    }

    public Appointment() {}

    public Appointment(LocalDateTime dateTime, ServiceEntity service, String customerName, String customerPhone) {
        this.dateTime = dateTime;
        this.service = service;
        this.customerName = customerName;
        this.customerPhone = customerPhone;
        this.status = Status.SCHEDULED;
    }

    // Getters and Setters
    public Long getId() { return id; }

    public LocalDateTime getDateTime() { return dateTime; }
    public void setDateTime(LocalDateTime dateTime) { this.dateTime = dateTime; }

    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }

    public String getCustomerPhone() { return customerPhone; }
    public void setCustomerPhone(String customerPhone) { this.customerPhone = customerPhone; }

    public ServiceEntity getService() { return service; }
    public void setService(ServiceEntity service) { this.service = service; }

    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
}
