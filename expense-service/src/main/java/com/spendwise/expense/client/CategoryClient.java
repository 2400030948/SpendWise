package com.spendwise.expense.client;

import com.spendwise.expense.dto.CategoryResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;

// "category-service" is the Eureka application name that service registers under.
// Feign + the load balancer resolve this name to an actual host:port at call time.
@FeignClient(name = "category-service")
public interface CategoryClient {

    @GetMapping("/api/categories/{id}")
    CategoryResponse getCategoryById(@PathVariable("id") Long id,
                                      @RequestHeader("Authorization") String authHeader);
}
