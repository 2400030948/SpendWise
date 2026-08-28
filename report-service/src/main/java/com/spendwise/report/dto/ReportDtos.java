package com.spendwise.report.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class ReportDtos {

    public static class ReportResponse {
        public Long reportId;
        public String userId;
        public BigDecimal totalExpense;
        public Integer expenseCount;
        public LocalDateTime generatedAt;

        public ReportResponse() {}

        public ReportResponse(Long reportId, String userId, BigDecimal totalExpense,
                               Integer expenseCount, LocalDateTime generatedAt) {
            this.reportId = reportId;
            this.userId = userId;
            this.totalExpense = totalExpense;
            this.expenseCount = expenseCount;
            this.generatedAt = generatedAt;
        }
    }
}
