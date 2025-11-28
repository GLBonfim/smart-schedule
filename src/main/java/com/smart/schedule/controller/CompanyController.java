package com.smart.schedule.controller;

import com.smart.schedule.model.Company;
import com.smart.schedule.repository.CompanyRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/companies")
public class CompanyController {

    private final CompanyRepository companyRepo;

    public CompanyController(CompanyRepository companyRepo) {
        this.companyRepo = companyRepo;
    }

    @PostMapping
    public Company create(@RequestBody Company company) {
        return companyRepo.save(company);
    }

    @GetMapping
    public List<Company> list() {
        return companyRepo.findAll();
    }

    @GetMapping("/{id}")
    public Company get(@PathVariable Long id) {
        return companyRepo.findById(id).orElse(null);
    }

    @PutMapping("/{id}")
    public Company update(@PathVariable Long id, @RequestBody Company data) {
        return companyRepo.findById(id)
                .map(c -> {
                    c.setName(data.getName());
                    c.setEmail(data.getEmail());
                    c.setWorkingHours(data.getWorkingHours());
                    return companyRepo.save(c);
                })
                .orElse(null);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        companyRepo.deleteById(id);
    }
}
