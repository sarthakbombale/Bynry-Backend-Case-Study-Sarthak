/**
 * GET /api/companies/:company_id/alerts/low-stock
 * Logic: Fetch products where quantity is below threshold and has recent activity.
 */
const getLowStockAlerts = async (req, res) => {
    try {
        const { company_id } = req.params;

        // Assumption: We are using a Join to get Product, Warehouse, and Supplier info
        // In a real app, we would use Sequelize: 
        // const alerts = await Inventory.findAll({ where: { quantity: { [Op.lte]: col('threshold') } } })

        // Mocking the professional response format requested by Bynry
        const mockAlerts = [
            {
                product_id: 101,
                product_name: "Smart Meter Node",
                sku: "SM-N-001",
                warehouse_id: 50,
                warehouse_name: "Pune Central",
                current_stock: 4,
                threshold: 15,
                days_until_stockout: 5,
                supplier: {
                    id: 99,
                    name: "Tech-Fab India",
                    contact_email: "orders@techfab.in"
                }
            }
        ];

        res.status(200).json({
            alerts: mockAlerts,
            total_alerts: mockAlerts.length
        });

    } catch (error) {
        console.error("Error fetching low-stock alerts:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

module.exports = { getLowStockAlerts };