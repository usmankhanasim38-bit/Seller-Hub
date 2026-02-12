import React from "react";
import { Card, Row, Col, Select } from "antd";

const { Option } = Select;

function FilterSection() {
  return (
    <Card bordered={false} style={{ padding: "14px 16px 14px 16px", marginBottom: 12 }}>
      <Row gutter={[10, 10]}>
        <Col xs={24} sm={5}>
          <div style={{ marginBottom: 12, fontWeight: 700, fontSize: 13 }}>Date Range</div>
          <Select placeholder="All" style={{ width: "100%" }}>
            <Option value="all">All</Option>
            <Option value="last7">Last 7 Days</Option>
          </Select>
        </Col>
        <Col xs={24} sm={5}>
          <div style={{ marginBottom: 12, fontWeight: 700, fontSize: 13 }}>Marketplace</div>
          <Select placeholder="All Marketplaces" style={{ width: "100%" }}>
            <Option value="all">All Marketplaces</Option>
          </Select>
        </Col>
        <Col xs={24} sm={5}>
          <div style={{ marginBottom: 12, fontWeight: 700, fontSize: 13 }}>Seller Account</div>
          <Select placeholder="All Seller Accounts" style={{ width: "100%" }}>
            <Option value="all">All Seller Accounts</Option>
          </Select>
        </Col>
      </Row>
    </Card>
  );
}

export default FilterSection;
