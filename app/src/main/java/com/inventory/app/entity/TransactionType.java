package com.inventory.app.entity;

public enum TransactionType {
    IN,          // Stock received / purchase
    OUT,         // Stock dispatched / sold
    ADJUSTMENT   // Manual stock correction
}
