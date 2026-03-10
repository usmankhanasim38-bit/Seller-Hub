import React, { useState } from "react";
import { Form, Select, Input, Typography, Space, Tag } from "antd";
import styled from "styled-components";

const { Text } = Typography;

// --- Styled Components for the Screenshot UI ---

const StepDescription = styled(Text)`
  display: block;
  margin-bottom: 24px;
  color: #666;
  font-size: 14px;
`;

const SectionCard = styled.div`
  background: #ffffff;
  border: 1px solid #e0e0e0;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 16px;
  transition: all 0.2s ease;

  &:hover {
    border-color: #d0d0d0;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  }
`;

const LabelContainer = styled.div`
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 16px;
`;

const FieldLabel = styled.span`
  font-weight: 700;
  font-size: 15px;
  color: #000;
`;

const SubLabel = styled.span`
  font-size: 12px;
  color: #999;
`;

const OrDivider = styled.span`
  color: #999;
  font-size: 14px;
  padding: 0 12px;
  align-self: center;
`;

const SelectGrid = styled.div`
  display: flex;
  align-items: center;
  max-width: 800px;
`;

const StyledTag = styled(Tag.CheckableTag)`
  padding: 8px 16px;
  font-size: 13px;
  border-radius: 20px;
  background-color: ${(props) => (props.checked ? "#1e3a4a" : "#e8eff2")} !important;
  color: ${(props) => (props.checked ? "#ffffff" : "#1e3a4a")} !important;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    opacity: 0.8;
  }
`;

function SourceStep({ data, onUpdate }) {
  const [form] = Form.useForm();
  const [selectedReport, setSelectedReport] = useState(data?.sourceData?.reportType || "");

  const reportTypes = ["Product Catalog", "Sales Reports", "Orders Reports"];

  const handleValuesChange = (changedValues, allValues) => {
    // Handle mutual exclusivity between dropdown and text input
    let updatedValues = { ...allValues };

    // If marketplace dropdown changes, clear newMarketplace
    if (changedValues.hasOwnProperty('marketplace')) {
      if (changedValues.marketplace) {
        updatedValues.newMarketplace = null;
        form.setFieldsValue({ newMarketplace: null });
      }
    }

    // If newMarketplace input changes, clear marketplace dropdown
    if (changedValues.hasOwnProperty('newMarketplace')) {
      if (changedValues.newMarketplace) {
        updatedValues.marketplace = null;
        form.setFieldsValue({ marketplace: null });
      }
    }

    // If sellerAccount dropdown changes, clear newSellerAccount
    if (changedValues.hasOwnProperty('sellerAccount')) {
      if (changedValues.sellerAccount) {
        updatedValues.newSellerAccount = null;
        form.setFieldsValue({ newSellerAccount: null });
      }
    }

    // If newSellerAccount input changes, clear sellerAccount dropdown
    if (changedValues.hasOwnProperty('newSellerAccount')) {
      if (changedValues.newSellerAccount) {
        updatedValues.sellerAccount = null;
        form.setFieldsValue({ sellerAccount: null });
      }
    }

    onUpdate({
      sourceData: {
        ...updatedValues,
        reportType: selectedReport,
      },
    });
  };

  const handleReportSelect = (type) => {
    setSelectedReport(type);
    onUpdate({
      sourceData: {
        ...form.getFieldsValue(),
        reportType: type,
      },
    });
  };

  return (
    <div style={{fontFamily: "Inter, sans-serif"}}>
      <StepDescription style={{marginBottom: 6, fontFamily: "Inter, sans-serif", fontSize: "14px"}}>
        These labels will be stored with every record so you can trace the data source later.
      </StepDescription>

      <Form
        form={form}
        layout="vertical"
        onValuesChange={handleValuesChange}
        initialValues={{
          marketplace: data?.sourceData?.marketplace,
          newMarketplace: data?.sourceData?.newMarketplace,
          sellerAccount: data?.sourceData?.sellerAccount,
          newSellerAccount: data?.sourceData?.newSellerAccount,
        }}
      >
        {/* Marketplace Section */}
        <SectionCard>
          <LabelContainer>
            <FieldLabel>Marketplace</FieldLabel>
            <SubLabel>Which Marketplace does this file come from?</SubLabel>
          </LabelContainer>
          <SelectGrid>
            <Form.Item name="marketplace" style={{ marginBottom: 0, flex: 1 }}>
              <Select 
                placeholder="Select marketplace" 
                style={{ width: "100%" }}
                allowClear
              >
                <Select.Option value="amazon_us">Amazon US</Select.Option>
                <Select.Option value="walmart">Walmart</Select.Option>
                <Select.Option value="shopify">Shopify</Select.Option>
              </Select>
            </Form.Item>
            <OrDivider>or</OrDivider>
            <Form.Item name="newMarketplace" style={{ marginBottom: 0, flex: 1 }}>
              <Input placeholder="Add new marketplace..." />
            </Form.Item>
          </SelectGrid>
        </SectionCard>

        {/* Seller Account Section */}
        <SectionCard>
          <LabelContainer>
            <FieldLabel>Seller Account</FieldLabel>
            <SubLabel>Which account does this data belong to?</SubLabel>
          </LabelContainer>
          <SelectGrid>
            <Form.Item name="sellerAccount" style={{ marginBottom: 0, flex: 1 }}>
              <Select 
                placeholder="Select seller account" 
                style={{ width: "100%" }}
                allowClear
              >
                <Select.Option value="acc_1">Alpha Trading</Select.Option>
                <Select.Option value="acc_2">Beta Exports</Select.Option>
              </Select>
            </Form.Item>
            <OrDivider>or</OrDivider>
            <Form.Item name="newSellerAccount" style={{ marginBottom: 0, flex: 1 }}>
              <Input placeholder="Add new seller account" />
            </Form.Item>
          </SelectGrid>
        </SectionCard>

        {/* Report Type Section */}
        <SectionCard>
          <LabelContainer>
            <FieldLabel>Report Type</FieldLabel>
            <SubLabel>What kind of data is in this file?</SubLabel>
          </LabelContainer>
          <Space size={[8, 16]} wrap>
            {reportTypes.map((type) => (
              <StyledTag
                key={type}
                checked={selectedReport === type}
                onChange={() => handleReportSelect(type)}
                style={{borderRadius: 10, backgroundColor: "#E3E9EB"}}
              >
                {type}
              </StyledTag>
            ))}
          </Space>
          {/* Invisible field for validation if needed */}
          <Form.Item name="reportType" hidden>
            <Input value={selectedReport} />
          </Form.Item>
        </SectionCard>
      </Form>
    </div>
  );
}

export default SourceStep;