package com.spendwise.category.dto;

import jakarta.validation.constraints.NotBlank;

public class CategoryDto {

    public Long categoryId;

    @NotBlank
    public String name;

    public CategoryDto() {}

    public CategoryDto(Long categoryId, String name) {
        this.categoryId = categoryId;
        this.name = name;
    }
}
