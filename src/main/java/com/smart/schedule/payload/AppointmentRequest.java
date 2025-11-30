package com.smart.schedule.payload;

/**
 * Request payload para criar/atualizar um agendamento.
 * dateTime deve ser uma string ISO-local (ex: 2025-12-01T10:00 ou 2025-12-01T10:00:00).
 */
public class AppointmentRequest {

    private String dateTime;

    private String customerName;

    private String customerPhone;

    public AppointmentRequest() {}

    public String getDateTime() { return dateTime; }
    public void setDateTime(String dateTime) { this.dateTime = dateTime; }

    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }

    public String getCustomerPhone() { return customerPhone; }
    public void setCustomerPhone(String customerPhone) { this.customerPhone = customerPhone; }
}
