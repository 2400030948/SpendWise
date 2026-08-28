package com.spendwise.report.service;

import com.spendwise.report.client.ExpenseClient;
import com.spendwise.report.dto.ExpenseResponse;
import com.spendwise.report.dto.ReportDtos.ReportResponse;
import com.spendwise.report.entity.Report;
import com.spendwise.report.repository.ReportRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ReportServiceTest {

    @Mock
    private ReportRepository reportRepository;

    @Mock
    private ExpenseClient expenseClient;

    private ReportService reportService;

    @BeforeEach
    void setUp() {
        reportService = new ReportService(reportRepository, expenseClient);
    }

    private ExpenseResponse expense(BigDecimal amount) {
        ExpenseResponse e = new ExpenseResponse();
        e.amount = amount;
        e.date = LocalDate.now();
        return e;
    }

    @Test
    void generateForUser_sumsExpenses_correctly() {
        // Arrange: Expense Service (mocked) returns two expenses for "krishna".
        when(expenseClient.getExpensesForUser("krishna")).thenReturn(List.of(
                expense(new BigDecimal("250.00")),
                expense(new BigDecimal("1200.50"))
        ));

        when(reportRepository.save(any(Report.class))).thenAnswer(invocation -> {
            Report r = invocation.getArgument(0);
            r.setReportId(1L);
            return r;
        });

        // Act
        ReportResponse result = reportService.generateForUser("krishna");

        // Assert: this is the core aggregation proof - Report Service correctly
        // summed the amounts it received from the (mocked) Expense Service call.
        assertEquals(0, new BigDecimal("1450.50").compareTo(result.totalExpense));
        assertEquals(2, result.expenseCount);
        assertEquals("krishna", result.userId);
        verify(expenseClient, times(1)).getExpensesForUser("krishna");
    }

    @Test
    void generateForUser_returnsZeroTotal_whenUserHasNoExpenses() {
        when(expenseClient.getExpensesForUser("newuser")).thenReturn(Collections.emptyList());

        when(reportRepository.save(any(Report.class))).thenAnswer(invocation -> {
            Report r = invocation.getArgument(0);
            r.setReportId(2L);
            return r;
        });

        ReportResponse result = reportService.generateForUser("newuser");

        assertEquals(0, BigDecimal.ZERO.compareTo(result.totalExpense));
        assertEquals(0, result.expenseCount);
    }

    @Test
    void getById_throws_whenReportNotFound() {
        when(reportRepository.findById(999L)).thenReturn(java.util.Optional.empty());

        assertThrows(IllegalArgumentException.class, () -> reportService.getById(999L));
    }
}
