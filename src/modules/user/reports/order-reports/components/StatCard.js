import React from "react";
import { Card, Typography } from "antd";
import { useTranslation } from "react-i18next";
import styled from "styled-components";
import TotalOrdersIcon from "../../../../../components/icons/total_orders.svg";
import CompletedOrdersIcon from "../../../../../components/icons/completed_orders.svg";
import CancelledOrdersIcon from "../../../../../components/icons/cancelled_orders.svg";
import RejectedOrdersIcon from "../../../../../components/icons/rejected_orders.svg";
import TimeoutOrdersIcon from "../../../../../components/icons/timeout_orders.svg";

const { Text } = Typography;

const StyledCard = styled(Card)`
  * {
    font-family: 'Inter', sans-serif !important;
  }
`;

function StatCard({ stat }) {
  const { i18n, t } = useTranslation();
  const isRTL = i18n.language === 'ar';
  
  // Map stat IDs to icons and colors
  const iconMap = {
    total_orders: { icon: TotalOrdersIcon, color: "#F59F5F", bg: "#FFFAEE" },
    completed_orders: { icon: CompletedOrdersIcon, color: "#2793AF", bg: "#E3FAF4" },
    cancelled_orders: { icon: CancelledOrdersIcon, color: "#E9AB1D", bg: "#FFE5E5" },
    rejected_orders: { icon: RejectedOrdersIcon, color: "#FF4D4F", bg: "#FFE5E5" },
    timeout_orders: { icon: TimeoutOrdersIcon, color: "#078C01", bg: "#E8E8E8" },
  };

  // Map stat IDs to translation keys
  const titleMap = {
    total_orders: t('orderReports.stats.totalOrders', 'Total Orders'),
    completed_orders: t('orderReports.stats.completedOrders', 'Completed Orders'),
    cancelled_orders: t('orderReports.stats.cancelledOrders', 'Cancelled Orders'),
    rejected_orders: t('orderReports.stats.rejectedOrders', 'Rejected Orders'),
    timeout_orders: t('orderReports.stats.timeoutOrders', 'Timeout Orders'),
  };

  const iconConfig = iconMap[stat.id] || { icon: TotalOrdersIcon, color: "#3699FF", bg: "#E1F0FF" };
  const statTitle = titleMap[stat.id] || stat.title;
  
  // Normalize currency and check if it's SAR
  const normalizedCurrency = stat.currency?.toLowerCase().trim();
  const isSAR = normalizedCurrency === 'sar' || normalizedCurrency === 'riyal';

  // Determine change color
  const getChangeColor = () => {
    if (!stat.change) return '#666';
    if (stat.changeType === 'positive') return '#00D69F';
    if (stat.changeType === 'negative') return '#E84A4A';
    return '#666';
  };

  return (
    <StyledCard bordered={false} style={{ borderRadius: '8px', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", paddingTop: "18px", paddingBottom: "18px", paddingLeft: "14px", paddingRight: "14px" }}>
        <div style={{ flex: 1 }}>
          <Text style={{ fontSize: '12px', fontWeight: 500, color: '#757575', display: 'block', lineHeight: '22px', marginBottom: '14px' }}>
            {statTitle}
          </Text>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '4px' }}>
            <span style={{ fontSize: '18px', fontWeight: 600, color: '#101828', lineHeight: '25.2px' }}>
              {stat.value}
            </span>
            {stat.change && (
              <span style={{ 
                fontSize: '10px', 
                fontWeight: 500, 
                color: getChangeColor(),
                display: 'flex',
                alignItems: 'center',
                gap: '2px',
                lineHeight: '22.4px'
              }}>
                {stat.changeType === 'positive' ? '↑' : '↓'} {stat.change}
              </span>
            )}
          </div>
        </div>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: '6px',
            background: iconConfig.bg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            padding: '4px'
          }}
        >
          <img src={iconConfig.icon} alt="" style={{ width: 24, height: 24 }} />
        </div>
      </div>
    </StyledCard>
  );
}

export default StatCard;
