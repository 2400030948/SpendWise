package com.spendwise.expense.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.time.LocalDate;

public class ExpenseDto {

    public Long expenseId;

    @NotBlank
    public String userId;

    @NotNull
    @Positive
    public BigDecimal amount;

    @NotNull
    public LocalDate date;

    @NotNull
    public Long categoryId;

    // populated from Category Service on read, not stored here
    public String categoryName;

    public String description;

    public ExpenseDto() {}
}
