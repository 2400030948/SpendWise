package com.spendwise.report.controller;

import com.spendwise.report.dto.ReportDtos.ReportResponse;
import com.spendwise.report.service.ReportService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    // Triggers the Expense -> Category -> Report chain for a given user
    // and persists the resulting summary.
    @PostMapping("/generate/{userId}")
    public ResponseEntity<ReportResponse> generate(@PathVariable("userId") String userId) {
        return ResponseEntity.status(HttpStatus.CREATED).body(reportService.generateForUser(userId));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<ReportResponse>> getHistory(@PathVariable("userId") String userId) {
        return ResponseEntity.ok(reportService.getHistoryForUser(userId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ReportResponse> getById(@PathVariable("id") Long id) {
        return ResponseEntity.ok(reportService.getById(id));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<String> handleNotFound(IllegalArgumentException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ex.getMessage());
    }
}
