package com.inventory.app.dto;

import com.inventory.app.entity.TransactionType;

import java.time.LocalDateTime;

/**
 * Response DTO for a StockTransaction.
 */
public record StockTransactionDTO(
        Long id,
        Long productId,
        String productName,
        String productSku,
        TransactionType transactionType,
        Integer quantity,
        String note,
        LocalDateTime createdAt
) {}
