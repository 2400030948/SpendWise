package com.spendwise.expense.controller;

import com.spendwise.expense.dto.ExpenseDto;
import com.spendwise.expense.service.ExpenseService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/expenses")
public class ExpenseController {

    private final ExpenseService expenseService;

    public ExpenseController(ExpenseService expenseService) {
        this.expenseService = expenseService;
    }

    @PostMapping
    public ResponseEntity<ExpenseDto> create(@Valid @RequestBody ExpenseDto dto,
                                              @RequestHeader("Authorization") String authHeader) {
        return ResponseEntity.status(HttpStatus.CREATED).body(expenseService.create(dto, authHeader));
    }

    @GetMapping
    public ResponseEntity<List<ExpenseDto>> getAll() {
        return ResponseEntity.ok(expenseService.getAll());
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<ExpenseDto>> getByUser(@PathVariable("userId") String userId,
                                                        @RequestHeader("Authorization") String authHeader) {
        return ResponseEntity.ok(expenseService.getByUser(userId, authHeader));
    }

    // Internal endpoint used by Report Service - no category name resolution,
    // kept lightweight since Report Service only needs amounts.
    @GetMapping("/internal/user/{userId}")
    public ResponseEntity<List<ExpenseDto>> getRawByUser(@PathVariable("userId") String userId) {
        return ResponseEntity.ok(expenseService.getRawByUser(userId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable("id") Long id) {
        expenseService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<String> handleNotFound(IllegalArgumentException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ex.getMessage());
    }
}
