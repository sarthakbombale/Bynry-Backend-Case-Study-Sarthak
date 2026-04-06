# StockFlow: B2B Inventory Management Platform
### Candidate: Sarthak Bombale | Backend Engineering Case Study

---

## Part 1: Code Review & Debugging

### Identified Issues:
1. **Lack of Atomic Transactions:** The original code performs two separate commits. If the `Product` creation succeeds but the `Inventory` creation fails, the database is left in an inconsistent state ("Ghost Products").
2. **Missing Input Validation:** The code directly accesses `request.json` keys. If mandatory fields like `name` or `initial_quantity` are missing, the server will crash with a `KeyError` (400/500 error).
3. **SKU Uniqueness Conflict:** The code does not verify if a `SKU` already exists before attempting a commit, leading to database constraint violations in production.
4. **Data Type Integrity:** Prices are handled as standard floats; for B2B SaaS, this leads to precision errors. `Decimal` types should be enforced.
5. **No Error Handling:** There are no `try...except` blocks to handle database connection timeouts or internal server errors.

### The Professional Fix:
I have implemented the fix using **Sequelize Transactions** (Node.js) to ensure ACID compliance. This ensures that either the entire product suite is created, or the operation rolls back entirely.

---

## Part 2: Database Design (Schema Architecture)

I have designed a normalized relational schema to handle multi-warehouse complexity and product bundling.

### Proposed Entity-Relationship:
* **Companies**: `id (PK)`, `name`, `created_at`
* **Warehouses**: `id (PK)`, `company_id (FK)`, `name`, `location`
* **Products**: `id (PK)`, `sku (Unique Index)`, `name`, `price (Decimal 10,2)`, `is_bundle (Boolean)`
* **Inventory**: `product_id (FK)`, `warehouse_id (FK)`, `quantity (Int)`, `low_stock_threshold (Int)`
    * *Note: Composite Primary Key on (product_id, warehouse_id)*
* **Suppliers**: `id (PK)`, `name`, `contact_email`
* **Product_Bundles**: `parent_id (FK)`, `child_id (FK)`, `quantity_required`

### Identified Gaps & Questions for Product Team:
- **Lead Time Tracking:** Do we need to track supplier lead times to improve the "Days until stockout" accuracy?
- **Audit Trails:** Should we implement an `Inventory_Logs` table to track every stock movement (Inbound/Outbound/Adjustment)?
- **Bundle Logic:** If one component of a bundle is out of stock, should the entire bundle be flagged as "Low Stock"?

---

## Part 3: API Implementation & Assumptions

### Implementation Approach:
The low-stock alert endpoint is built using an **MVC pattern**. It utilizes an inner join across `Inventory`, `Products`, and `Suppliers` to provide a comprehensive response in a single database hit, optimizing performance.

### Assumptions Made:
1. **Recent Sales Activity:** Assumed as any product having at least one sale record within the last 30 days.
2. **Stockout Logic:** `days_until_stockout` is calculated as `(Current Stock / Average Daily Sales Volume)`.
3. **Threshold Scope:** Thresholds are managed per-warehouse to account for regional demand variations.

### Edge Cases Handled:
- **Zero Sales:** Products with no recent sales are excluded from alerts to reduce noise for the user.
- **Null Suppliers:** Handled via Left Joins to ensure the API doesn't fail if a supplier isn't yet assigned to a product.
- **Security:** The `company_id` is a required parameter, which in a live environment would be cross-verified against the User's JWT session.

---

## Tech Stack Used
- **Runtime:** Node.js
- **Framework:** Express.js
- **ORM:** Sequelize (MySQL/TiDB compatible)
- **Documentation:** Markdown