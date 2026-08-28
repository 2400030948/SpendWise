package com.spendwise.report.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

// Mirrors the fields of expense-service's ExpenseDto that Report Service needs.
public class ExpenseResponse {
    public Long expenseId;
    public String userId;
    public BigDecimal amount;
    public LocalDate date;
    public Long categoryId;
    public String categoryName;
    public String description;

    public ExpenseResponse() {}
}
