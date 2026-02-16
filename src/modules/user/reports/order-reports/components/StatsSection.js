import React from "react";
import { Row, Col } from "antd";
import StatCard from "./StatCard";

function StatsSection({ stats }) {
  return (
    <div style={{
      display: 'grid',
      // This creates 5 equal columns on large screens
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '10px',
      marginBottom: '12px'
    }}>
      {stats.map((stat) => (
        <StatCard key={stat.id} stat={stat} />
      ))}
    </div>
  );
}

export default StatsSection;