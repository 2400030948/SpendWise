package com.spendwise.report.service;

import com.spendwise.report.client.ExpenseClient;
import com.spendwise.report.dto.ExpenseResponse;
import com.spendwise.report.dto.ReportDtos.ReportResponse;
import com.spendwise.report.entity.Report;
import com.spendwise.report.repository.ReportRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ReportService {

    private final ReportRepository reportRepository;
    private final ExpenseClient expenseClient;

    public ReportService(ReportRepository reportRepository, ExpenseClient expenseClient) {
        this.reportRepository = reportRepository;
        this.expenseClient = expenseClient;
    }

    // Generates a fresh summary report for a user by calling Expense Service,
    // which itself already resolved category info from Category Service.
    // This completes the Expense -> Category -> Report chain.
    public ReportResponse generateForUser(String userId) {
        List<ExpenseResponse> expenses = expenseClient.getExpensesForUser(userId);

        BigDecimal total = expenses.stream()
                .map(e -> e.amount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Report report = new Report(userId, total, expenses.size(), LocalDateTime.now());
        Report saved = reportRepository.save(report);

        return toDto(saved);
    }

    public List<ReportResponse> getHistoryForUser(String userId) {
        return reportRepository.findByUserId(userId).stream().map(this::toDto).toList();
    }

    public ReportResponse getById(Long id) {
        Report report = reportRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Report not found: " + id));
        return toDto(report);
    }

    private ReportResponse toDto(Report report) {
        return new ReportResponse(
                report.getReportId(),
                report.getUserId(),
                report.getTotalExpense(),
                report.getExpenseCount(),
                report.getGeneratedAt()
        );
    }
}
