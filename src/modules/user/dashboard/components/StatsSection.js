import React from "react";
import { Row, Col } from "antd";
import StatCard from "./StatCard";

function StatsSection({ stats }) {
  return (
    <Row gutter={[10, 10]} className="stats-row" style={{marginBottom: '12px'}}>
      {stats.map((stat) => (
        <Col xs={24} sm={12} md={8} lg={4} key={stat.id}>
          <StatCard stat={stat} />
        </Col>
      ))}
    </Row>
  );
}

export default StatsSection;
