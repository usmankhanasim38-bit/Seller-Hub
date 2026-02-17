import React from "react";
import { Row, Col } from "antd";
import StatCard from "./StatCard";

function StatsSection({ stats, activeTab }) {
  // Don't render if no stats data
  if (!stats || stats.length === 0) {
    return null;
  }

  return (
    <div style={{
      display: 'grid',
      // This creates 5 equal columns on large screens
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '10px',
    }}>
      {stats.map((stat) => (
        <StatCard key={stat.id} stat={stat} activeTab={activeTab} />
      ))}
    </div>
  );
}

export default StatsSection;
