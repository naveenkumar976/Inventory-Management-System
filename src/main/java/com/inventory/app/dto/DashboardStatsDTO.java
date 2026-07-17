package com.inventory.app.dto;

import java.math.BigDecimal;
import java.util.List;

/**
 * Aggregated dashboard statistics returned by the dashboard endpoint.
 */
public record DashboardStatsDTO(
        long totalProducts,
        long totalCategories,
        long totalSuppliers,
        long lowStockCount,
        BigDecimal totalInventoryValue,
        long totalTransactions,
        List<ProductDTO> lowStockProducts,
        List<StockTransactionDTO> recentTransactions
) {}
