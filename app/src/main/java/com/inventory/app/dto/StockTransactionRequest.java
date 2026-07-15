package com.inventory.app.dto;

import com.inventory.app.entity.TransactionType;
import jakarta.validation.constraints.*;

/**
 * Request DTO for creating a StockTransaction.
 */
public record StockTransactionRequest(
        @NotNull(message = "Product ID is required")
        Long productId,

        @NotNull(message = "Transaction type is required")
        TransactionType transactionType,

        @NotNull(message = "Quantity is required")
        @Min(value = 1, message = "Quantity must be at least 1")
        Integer quantity,

        String note
) {}
