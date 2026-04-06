const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    return sequelize.define('Inventory', {
        quantity: { type: DataTypes.INTEGER, defaultValue: 0 },
        low_stock_threshold: { type: DataTypes.INTEGER, defaultValue: 10 },
        // Foreign Keys (product_id, warehouse_id) would be added via associations
    });
};