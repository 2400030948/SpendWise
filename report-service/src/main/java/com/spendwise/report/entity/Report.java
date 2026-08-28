package com.spendwise.report.entity;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "reports")
public class Report {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long reportId;

    @Column(nullable = false)
    private String userId;

    @Column(nullable = false)
    private BigDecimal totalExpense;

    @Column(nullable = false)
    private Integer expenseCount;

    @Column(nullable = false)
    private LocalDateTime generatedAt;

    public Report() {}

    public Report(String userId, BigDecimal totalExpense, Integer expenseCount, LocalDateTime generatedAt) {
        this.userId = userId;
        this.totalExpense = totalExpense;
        this.expenseCount = expenseCount;
        this.generatedAt = generatedAt;
    }

    public Long getReportId() { return reportId; }
    public void setReportId(Long reportId) { this.reportId = reportId; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public BigDecimal getTotalExpense() { return totalExpense; }
    public void setTotalExpense(BigDecimal totalExpense) { this.totalExpense = totalExpense; }

    public Integer getExpenseCount() { return expenseCount; }
    public void setExpenseCount(Integer expenseCount) { this.expenseCount = expenseCount; }

    public LocalDateTime getGeneratedAt() { return generatedAt; }
    public void setGeneratedAt(LocalDateTime generatedAt) { this.generatedAt = generatedAt; }
}
