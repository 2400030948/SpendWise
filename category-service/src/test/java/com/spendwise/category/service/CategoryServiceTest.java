package com.spendwise.category.service;

import com.spendwise.category.dto.CategoryDto;
import com.spendwise.category.entity.Category;
import com.spendwise.category.repository.CategoryRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CategoryServiceTest {

    @Mock
    private CategoryRepository categoryRepository;

    private CategoryService categoryService;

    @BeforeEach
    void setUp() {
        categoryService = new CategoryService(categoryRepository);
    }

    @Test
    void create_savesAndReturnsNewCategory() {
        Category saved = new Category("Food");
        saved.setCategoryId(1L);
        when(categoryRepository.save(any(Category.class))).thenReturn(saved);

        CategoryDto request = new CategoryDto();
        request.name = "Food";

        CategoryDto result = categoryService.create(request);

        assertEquals(1L, result.categoryId);
        assertEquals("Food", result.name);
        verify(categoryRepository, times(1)).save(any(Category.class));
    }

    @Test
    void getById_returnsCategory_whenExists() {
        Category existing = new Category("Travel");
        existing.setCategoryId(2L);
        when(categoryRepository.findById(2L)).thenReturn(Optional.of(existing));

        CategoryDto result = categoryService.getById(2L);

        assertEquals(2L, result.categoryId);
        assertEquals("Travel", result.name);
    }

    @Test
    void getById_throws_whenNotFound() {
        when(categoryRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class, () -> categoryService.getById(99L));
    }

    @Test
    void getAll_returnsAllCategories() {
        Category food = new Category("Food");
        food.setCategoryId(1L);
        Category travel = new Category("Travel");
        travel.setCategoryId(2L);
        when(categoryRepository.findAll()).thenReturn(List.of(food, travel));

        List<CategoryDto> result = categoryService.getAll();

        assertEquals(2, result.size());
    }

    @Test
    void delete_throws_whenCategoryDoesNotExist() {
        when(categoryRepository.existsById(5L)).thenReturn(false);

        assertThrows(IllegalArgumentException.class, () -> categoryService.delete(5L));
        verify(categoryRepository, never()).deleteById(any());
    }

    @Test
    void delete_removesCategory_whenExists() {
        when(categoryRepository.existsById(1L)).thenReturn(true);

        categoryService.delete(1L);

        verify(categoryRepository, times(1)).deleteById(1L);
    }
}
