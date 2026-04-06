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

## Part 2: Database Design (StockFlow Schema)

To support multi-warehouse inventory and bundled products, I've designed a relational schema optimized for ACID compliance and scalability.

### Proposed Tables:
1. **Companies**: `id (PK)`, `name`, `created_at`
2. **Warehouses**: `id (PK)`, `company_id (FK)`, `name`, `location`
3. **Products**: `id (PK)`, `sku (Unique)`, `name`, `price (Decimal)`, `is_bundle (Boolean)`
4. **Inventory**: `product_id (FK)`, `warehouse_id (FK)`, `quantity`, `low_stock_threshold`
5. **Suppliers**: `id (PK)`, `name`, `contact_email`
6. **Product_Bundles**: `parent_id (FK)`, `child_id (FK)`, `quantity_required` (For "Bundle" logic)

### Identified Gaps & Questions for Product Team:
- **Currency/Localization:** Do we need to support multiple currencies for different warehouses?
- **Audit Logging:** Should we track "who" changed the stock levels for security?
- **Threshold Logic:** Is the 'Low Stock Threshold' per product globally, or specifically per warehouse?

### Design Decisions:
- **Decimal for Price:** Used `Decimal(10,2)` instead of Float to prevent rounding errors in financial transactions.
- **Composite Key:** The `Inventory` table uses a composite key of `(product_id, warehouse_id)` to ensure a product isn't duplicated in the same warehouse.
- **Indexing:** I would add a B-Tree index on `SKU` for lightning-fast lookups.

---

## Part 3: API Implementation & Assumptions

### Assumptions Made:
1. **Recent Sales Activity:** I assumed "recent sales" refers to products sold within the last 30 days. In a production environment, I would join the `Inventory` table with a `Sales_Orders` table to verify this.
2. **Low Stock Threshold:** I assumed the threshold is stored at the `Inventory` level (per warehouse) rather than a global product level, as different warehouses may have different lead times.
3. **Days Until Stockout Calculation:** I used a simple linear formula: `Current Stock / Average Daily Sales Volume`.
4. **Soft Deletes:** I assumed the system uses soft deletes for Products to maintain historical inventory logs.

### Edge Cases Handled:
- **Empty Inventory:** Returns a 200 OK with an empty array rather than a 404, as a company with no low stock is a valid state.
- **Unauthorized Access:** The `company_id` parameter should be validated against the JWT token (Auth) to prevent data leakage between different B2B clients.
- **Supplier Availability:** If a product has no assigned supplier, the `supplier` object returns `null` to avoid breaking the frontend.