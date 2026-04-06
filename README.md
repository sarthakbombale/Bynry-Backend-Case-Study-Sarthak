# Bynry-Backend-Case-Study-Sarthak

# StockFlow Backend Case Study - Bynry Inc.

## Part 1: Code Review & Debugging

### Identified Issues:
1. **No Database Transactions:** The original code commits the `Product` but might fail on `Inventory`. This causes "Partial Data" (a product with no stock record).
2. **Missing Input Validation:** The code assumes `data['name']` and others exist. If they don't, the server crashes with a `KeyError`.
3. **SKU Uniqueness:** There is no check to ensure the `SKU` isn't already in the database.
4. **Security/Error Handling:** No `try...catch` blocks. If the database is down, the whole API crashes.

### The Fix:
I would implement this using **Sequelize Transactions** to ensure that either both the Product and Inventory are saved, or nothing is saved (Atomic operation).