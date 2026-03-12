import React from "react";
import { Card, Typography } from "antd";
import { useTranslation } from "react-i18next";
import styled from "styled-components";
import { Icon } from "@iconify/react";

const { Text } = Typography;

const StyledCard = styled(Card)`
  * {
    font-family: 'Inter', sans-serif !important;
  }
`;

function StatCard({ stat }) {
  const { t } = useTranslation();
  
  // Map stat IDs to icons and colors
  const iconMap = {
    pending: { icon: "solar:clock-circle-linear", color: "#F59F5F", bg: "#FFFAEE" },
    in_progress: { icon: "solar:refresh-linear", color: "#FF9800", bg: "#FFF4E5" },
    completed: { icon: "solar:check-circle-linear", color: "#00C853", bg: "#E8F5E9" },
    failed: { icon: "solar:close-circle-linear", color: "#FF4D4F", bg: "#FFE5E5" },
  };

  // Map stat IDs to translation keys
  const titleMap = {
    pending: t('importedReports.stats.pending', 'Pending'),
    in_progress: t('importedReports.stats.inProgress', 'In Progress'),
    completed: t('importedReports.stats.completed', 'Completed'),
    failed: t('importedReports.stats.failed', 'Failed'),
  };

  const iconConfig = iconMap[stat.id] || { icon: "solar:file-linear", color: "#3699FF", bg: "#E1F0FF" };
  const statTitle = titleMap[stat.id] || stat.title;

  return (
    <StyledCard bordered={false} style={{ borderRadius: '8px', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", paddingTop: "18px", paddingBottom: "18px", paddingLeft:"14px", paddingRight: "14px" }}>
        <div style={{ flex: 1 }}>
          <Text style={{ fontSize: '12px', fontWeight: 500, color: '#757575', display: 'block', lineHeight: '22px', marginBottom: '14px' }}>
            {statTitle}
          </Text>
          <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
            <span style={{ fontSize: '18px', fontWeight: 600, color: '#101828', lineHeight: '25.2px' }}>
              {stat.value}
            </span>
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
          }}
        >
          <Icon icon={iconConfig.icon} style={{ fontSize: 24, color: iconConfig.color }} />
        </div>
      </div>
    </StyledCard>
  );
}

export default StatCard;
