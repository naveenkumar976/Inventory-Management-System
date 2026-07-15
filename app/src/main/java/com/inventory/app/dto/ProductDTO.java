package com.inventory.app.dto;

import com.inventory.app.entity.TransactionType;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Response DTO for Product — flattens the Category and Supplier associations.
 */
public record ProductDTO(
        Long id,
        String name,
        String description,
        String sku,
        BigDecimal price,
        Integer quantity,
        Integer minStockLevel,
        Long categoryId,
        String categoryName,
        Long supplierId,
        String supplierName,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        boolean lowStock
) {}
