import React from "react";
import { Card, Typography } from "antd";
import { useTranslation } from "react-i18next";
import TotalRevenueIcon from "../../../../components/icons/totalRevenue.svg";
import GrossSalesIcon from "../../../../components/icons/gorssSales.svg";
import TotalOrdersIcon from "../../../../components/icons/totalOrders.svg";
import CancelledOrdersIcon from "../../../../components/icons/cancelledOrders.svg";
import UnitSoldIcon from "../../../../components/icons/UnitSold.svg";
import ProfitIcon from "../../../../components/icons/Profit.svg";
import { saudiCurrencyBase64 } from "../../../../config/fakeData";

const { Text } = Typography;

function StatCard({ stat }) {
  const { t } = useTranslation();
  
  // Map stat IDs to icons and colors
  const iconMap = {
    total_revenue: { icon: TotalRevenueIcon, color: "#F59F5F", bg: "#FFF4EE" },
    gross_sales: { icon: GrossSalesIcon, color: "#2793AF", bg: "#E8F1F7" },
    total_orders: { icon: TotalOrdersIcon, color: "#E9AB1D", bg: "#FBF5E5" },
    cancelled_orders: { icon: CancelledOrdersIcon, color: "#FF4D4F", bg: "#FFF1F0" },
    units_sold: { icon: UnitSoldIcon, color: "#078C01", bg: "#E3F4E3" },
    profit: { icon: saudiCurrencyBase64, color: "#2E485D", bg: "#E6E9EB" },
  };

  // Map stat IDs to translation keys
  const titleMap = {
    total_revenue: t('dashboard.stats.totalRevenue'),
    gross_sales: t('dashboard.stats.grossSales'),
    total_orders: t('dashboard.stats.totalOrders'),
    cancelled_orders: t('dashboard.stats.cancelledOrders'),
    units_sold: t('dashboard.stats.unitsSold'),
    profit: t('dashboard.stats.profit'),
  };

  const iconConfig = iconMap[stat.id] || { icon: ProfitIcon, color: "#3699FF", bg: "#E1F0FF" };
  const statTitle = titleMap[stat.id] || stat.title;
  
  // Normalize currency and check if it's SAR
  const normalizedCurrency = stat.currency?.toLowerCase().trim();
  const isSAR = normalizedCurrency === 'sar' || normalizedCurrency === 'riyal';

  return (
    <Card bordered={false}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "18px 14px 18px 14px", fontFamily: 'Inter, sans-serif' }}>
        <div>
          <Text type="secondary" style={{ fontSize: 12 }}>{statTitle}</Text>
          <div style={{ marginTop: 14, fontSize: 18, fontWeight: 700, display: 'flex', alignItems: 'center', direction: 'ltr' }}>
            {stat.currency && (
              isSAR ? (
                <img 
                  src={saudiCurrencyBase64} 
                  style={{ height: 14, marginInlineEnd: 6 }} 
                  alt="SAR" 
                />
              ) : (
                <span style={{ marginInlineEnd: 4 }}>{stat.currency}</span>
              )
            )}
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
          <img 
            src={iconConfig.icon} 
            alt="" 
            style={{ 
              width: stat.id === 'profit' ? 16 : 32, 
              height: stat.id === 'profit' ? 16 : 32 
            }} 
          />
        </div>
      </div>
    </Card>
  );
}

export default StatCard;
