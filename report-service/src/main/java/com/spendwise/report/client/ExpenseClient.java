package com.spendwise.report.client;

import com.spendwise.report.dto.ExpenseResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

// Resolves to expense-service via Eureka + client-side load balancing.
@FeignClient(name = "expense-service")
public interface ExpenseClient {

    @GetMapping("/api/expenses/internal/user/{userId}")
    List<ExpenseResponse> getExpensesForUser(@PathVariable("userId") String userId);
}
