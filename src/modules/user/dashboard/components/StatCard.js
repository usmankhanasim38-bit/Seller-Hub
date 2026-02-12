import React from "react";
import { Card, Typography } from "antd";
import { Icon } from "@iconify/react";
import { saudiCurrencyBase64 } from "../../../../config/fakeData";

const { Text } = Typography;

function StatCard({ stat }) {
  // Map stat IDs to icons and colors
  const iconMap = {
    total_revenue: { icon: "solar:wallet-linear", color: "#F59F5F", bg: "#FFF4EE" },
    gross_sales: { icon: "solar:bill-list-linear", color: "#2793AF", bg: "#E8F1F7" },
    total_orders: { icon: "solar:cart-large-minimalistic-linear", color: "#E9AB1D", bg: "#FBF5E5" },
    cancelled_orders: { icon: "solar:close-circle-linear", color: "#FF4D4F", bg: "#FFF1F0" },
    units_sold: { icon: "solar:check-circle-linear", color: "#078C01", bg: "#E3F4E3" },
    profit: { icon: "solar:dollar-minimalistic-linear", color: "#2E485D", bg: "#E6E9EB" },
  };

  const iconConfig = iconMap[stat.id] || { icon: "solar:chart-bold-duotone", color: "#3699FF", bg: "#E1F0FF" };

  return (
    <Card bordered={false}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "18px 14px 18px 14px" }}>
        <div>
          <Text type="secondary" style={{ fontSize: 12 }}>{stat.title}</Text>
          <div style={{ marginTop: 14, fontSize: 18, fontWeight: 700, display: 'flex', alignItems: 'center' }}>
            {stat.currency && <span style={{ marginRight: 4 }}>{stat.currency}</span>}
            {stat.value}
          </div>
        </div>
        <div
          style={{
            width: 32,
            height: 36,
            borderRadius: 8,
            background: iconConfig.bg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon icon={iconConfig.icon} width={20} color={iconConfig.color} />
        </div>
      </div>
    </Card>
  );
}

export default StatCard;
