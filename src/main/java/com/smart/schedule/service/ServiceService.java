package com.smart.schedule.service;

import com.smart.schedule.model.ServiceEntity;
import com.smart.schedule.repository.ServiceRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ServiceService {

    private final ServiceRepository serviceRepo;

    public ServiceService(ServiceRepository serviceRepo) {
        this.serviceRepo = serviceRepo;
    }

    public ServiceEntity create(ServiceEntity s) {
        return serviceRepo.save(s);
    }

    public List<ServiceEntity> listByCompany(Long companyId) {
        return serviceRepo.findByCompanyId(companyId);
    }

    public ServiceEntity findById(Long id) {
        return serviceRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Serviço não encontrado"));
    }

    public ServiceEntity update(Long id, ServiceEntity data) {
        ServiceEntity s = findById(id);

        s.setName(data.getName());
        s.setDurationMinutes(data.getDurationMinutes());
        s.setCompany(data.getCompany());

        return serviceRepo.save(s);
    }


    public void delete(Long id) {
        serviceRepo.deleteById(id);
    }
}
