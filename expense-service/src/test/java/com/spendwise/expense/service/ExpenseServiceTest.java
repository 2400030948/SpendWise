package com.spendwise.expense.service;

import com.spendwise.expense.client.CategoryClient;
import com.spendwise.expense.dto.CategoryResponse;
import com.spendwise.expense.dto.ExpenseDto;
import com.spendwise.expense.entity.Expense;
import com.spendwise.expense.repository.ExpenseRepository;
import feign.FeignException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ExpenseServiceTest {

    @Mock
    private ExpenseRepository expenseRepository;

    @Mock
    private CategoryClient categoryClient;

    private ExpenseService expenseService;

    private static final String AUTH_HEADER = "Bearer test-token";

    @BeforeEach
    void setUp() {
        expenseService = new ExpenseService(expenseRepository, categoryClient);
    }

    @Test
    void create_callsCategoryService_andPersistsExpense_whenCategoryExists() {
        // Arrange: Category Service says category 1 ("Food") exists.
        CategoryResponse category = new CategoryResponse();
        category.categoryId = 1L;
        category.name = "Food";
        when(categoryClient.getCategoryById(eq(1L), eq(AUTH_HEADER))).thenReturn(category);

        Expense saved = new Expense("krishna", new BigDecimal("250.00"), LocalDate.of(2026, 8, 26), 1L, "Lunch");
        saved.setExpenseId(10L);
        when(expenseRepository.save(any(Expense.class))).thenReturn(saved);

        ExpenseDto request = new ExpenseDto();
        request.userId = "krishna";
        request.amount = new BigDecimal("250.00");
        request.date = LocalDate.of(2026, 8, 26);
        request.categoryId = 1L;
        request.description = "Lunch";

        // Act
        ExpenseDto result = expenseService.create(request, AUTH_HEADER);

        // Assert: this is the key proof of the inter-service contract -
        // the category name came from the (mocked) Category Service call.
        assertEquals(10L, result.expenseId);
        assertEquals("Food", result.categoryName);
        verify(categoryClient, times(1)).getCategoryById(1L, AUTH_HEADER);
        verify(expenseRepository, times(1)).save(any(Expense.class));
    }

    @Test
    void create_propagatesException_whenCategoryDoesNotExist() {
        // Arrange: Category Service returns 404 for a nonexistent category -
        // this mirrors the real Feign behavior we observed against the
        // live services (FeignException.NotFound).
        when(categoryClient.getCategoryById(eq(999L), eq(AUTH_HEADER)))
                .thenThrow(mock(FeignException.NotFound.class));

        ExpenseDto request = new ExpenseDto();
        request.userId = "krishna";
        request.amount = new BigDecimal("100.00");
        request.date = LocalDate.now();
        request.categoryId = 999L;

        // Act + Assert: the expense must NOT be saved if the category lookup fails.
        assertThrows(FeignException.NotFound.class, () -> expenseService.create(request, AUTH_HEADER));
        verify(expenseRepository, never()).save(any(Expense.class));
    }

    @Test
    void getRawByUser_doesNotCallCategoryService() {
        Expense expense = new Expense("krishna", new BigDecimal("50.00"), LocalDate.now(), 1L, "Coffee");
        expense.setExpenseId(1L);
        when(expenseRepository.findByUserId("krishna")).thenReturn(List.of(expense));

        List<ExpenseDto> result = expenseService.getRawByUser("krishna");

        assertEquals(1, result.size());
        assertNull(result.get(0).categoryName);
        // This is the lightweight internal path Report Service calls -
        // it must never trigger a Category Service lookup.
        verifyNoInteractions(categoryClient);
    }

    @Test
    void delete_throws_whenExpenseNotFound() {
        when(expenseRepository.existsById(404L)).thenReturn(false);

        assertThrows(IllegalArgumentException.class, () -> expenseService.delete(404L));
    }
}
