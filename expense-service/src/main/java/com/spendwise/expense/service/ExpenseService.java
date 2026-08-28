package com.spendwise.expense.service;

import com.spendwise.expense.client.CategoryClient;
import com.spendwise.expense.dto.CategoryResponse;
import com.spendwise.expense.dto.ExpenseDto;
import com.spendwise.expense.entity.Expense;
import com.spendwise.expense.repository.ExpenseRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final CategoryClient categoryClient;

    public ExpenseService(ExpenseRepository expenseRepository, CategoryClient categoryClient) {
        this.expenseRepository = expenseRepository;
        this.categoryClient = categoryClient;
    }

    public ExpenseDto create(ExpenseDto dto, String authHeader) {
        // Inter-service call: Expense -> Category, validates the category exists
        // before the expense is persisted.
        CategoryResponse category = categoryClient.getCategoryById(dto.categoryId, authHeader);

        Expense expense = new Expense(dto.userId, dto.amount, dto.date, dto.categoryId, dto.description);
        Expense saved = expenseRepository.save(expense);
        return toDto(saved, category.name);
    }

    public List<ExpenseDto> getByUser(String userId, String authHeader) {
        return expenseRepository.findByUserId(userId).stream()
                .map(expense -> {
                    CategoryResponse category = categoryClient.getCategoryById(expense.getCategoryId(), authHeader);
                    return toDto(expense, category.name);
                })
                .toList();
    }

    public List<ExpenseDto> getAll() {
        return expenseRepository.findAll().stream()
                .map(expense -> toDto(expense, null))
                .toList();
    }

    // Used internally by Report Service via HTTP - returns raw expenses without
    // resolving category names, keeping the call cheap for aggregation.
    public List<ExpenseDto> getRawByUser(String userId) {
        return expenseRepository.findByUserId(userId).stream()
                .map(expense -> toDto(expense, null))
                .toList();
    }

    public void delete(Long id) {
        if (!expenseRepository.existsById(id)) {
            throw new IllegalArgumentException("Expense not found: " + id);
        }
        expenseRepository.deleteById(id);
    }

    private ExpenseDto toDto(Expense expense, String categoryName) {
        ExpenseDto dto = new ExpenseDto();
        dto.expenseId = expense.getExpenseId();
        dto.userId = expense.getUserId();
        dto.amount = expense.getAmount();
        dto.date = expense.getDate();
        dto.categoryId = expense.getCategoryId();
        dto.categoryName = categoryName;
        dto.description = expense.getDescription();
        return dto;
    }
}
