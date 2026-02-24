import React from "react";
import { Card, Typography } from "antd";
import { useTranslation } from "react-i18next";
import styled from "styled-components";
import { saudiCurrencyBase64 } from "../../../../../config/fakeData";
import TotalOrdersIcon from "../../../../../components/icons/total_orders.svg";
import CompletedOrdersIcon from "../../../../../components/icons/total_revenue.svg";
import CancelledOrdersIcon from "../../../../../components/icons/total_net_sale.svg";
import TimeoutOrdersIcon from "../../../../../components/icons/unit_sold.svg";

const { Text } = Typography;

const StyledCard = styled(Card)`
  * {
    font-family: 'Inter', sans-serif !important;
  }
`;

function StatCard({ stat, activeTab }) {
  const { i18n, t } = useTranslation();
  const isRTL = i18n.language === 'ar';
  
  // Get dynamic title for top_performer based on active tab
  const getTopPerformerTitle = () => {
    if (activeTab === 'product') {
      return t('salesReports.stats.topProduct', 'Top Product');
    } else if (activeTab === 'category') {
      return t('salesReports.stats.topCategory', 'Top Category');
    } else if (activeTab === 'brand') {
      return t('salesReports.stats.topBrand', 'Top Brand');
    }
    return t('salesReports.stats.top_performer', 'Top Performer');
  };
  
  // Map stat IDs to icons and colors
  const iconMap = {
    top_performer: { icon: TotalOrdersIcon, color: "#F59F5F", bg: "#FFFAEE" },
    total_revenue: { icon: CompletedOrdersIcon, color: "#2793AF", bg: "#FFF4EC" },
    total_net_sale: { icon: CancelledOrdersIcon, color: "#078C01", bg: "#E3E9EB" },
    total_units_sold: { icon: TimeoutOrdersIcon, color: "#E9AB1D", bg: "#E3FAF4" },
  };

  // Map stat IDs to translation keys
  const titleMap = {
    top_performer: getTopPerformerTitle(),
    total_revenue: t('salesReports.stats.total_revenue', 'Total Revenue'),
    total_net_sale: t('salesReports.stats.total_net_sale', 'Net Revenue'),
    total_units_sold: t('salesReports.stats.total_units_sold', 'Total Units Sold'),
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
          <div style={{ display: 'flex', gap: '8px', marginTop: '4px', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', direction: 'ltr' }}>
              {isSAR && (
                <img 
                  src={saudiCurrencyBase64} 
                  style={{ width: 12, height: 'auto' }} 
                  alt="SAR" 
                />
              )}
              <span style={{ fontSize: '18px', fontWeight: 600, color: '#101828', lineHeight: '25.2px' }}>
                {stat.value}
              </span>
            </div>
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
