import React from "react";
import { Card, Row, Col, Select } from "antd";

const { Option } = Select;

function FilterSection() {
  return (
    <Card bordered={false} className="mb-4" bodyStyle={{ padding: '16px 24px' }}>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <div style={{ marginBottom: 6, fontWeight: 600, fontSize: 13 }}>Date Range</div>
          <Select defaultValue="all" style={{ width: "100%" }}>
            <Option value="all">All</Option>
            <Option value="last7">Last 7 Days</Option>
          </Select>
        </Col>
        <Col xs={24} sm={8}>
          <div style={{ marginBottom: 6, fontWeight: 600, fontSize: 13 }}>Marketplace</div>
          <Select defaultValue="all" style={{ width: "100%" }}>
            <Option value="all">All Marketplaces</Option>
          </Select>
        </Col>
        <Col xs={24} sm={8}>
          <div style={{ marginBottom: 6, fontWeight: 600, fontSize: 13 }}>Seller Account</div>
          <Select defaultValue="all" style={{ width: "100%" }}>
            <Option value="all">All Seller Accounts</Option>
          </Select>
        </Col>
      </Row>
    </Card>
  );
}

export default FilterSection;
