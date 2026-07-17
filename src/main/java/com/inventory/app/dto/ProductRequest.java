package com.inventory.app.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

/**
 * Request DTO for creating / updating a Product.
 */
public record ProductRequest(
        @NotBlank(message = "Product name is required")
        String name,

        String description,

        String sku,

        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.0", message = "Price must be non-negative")
        BigDecimal price,

        @NotNull(message = "Quantity is required")
        @Min(value = 0, message = "Quantity must be non-negative")
        Integer quantity,

        Integer minStockLevel,

        Long categoryId,

        Long supplierId
) {}
