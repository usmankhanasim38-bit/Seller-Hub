import React, { useState, useEffect } from "react";
import { Form, Select, Input, Typography, Space, Tag } from "antd";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import { MakeApiCall } from "../../../../apis";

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

const RequiredAsterisk = styled.span`
  color: #ff4d4f;
  margin-inline: 2px;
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

function SourceStep({ data, onUpdate, userData }) {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [selectedReport, setSelectedReport] = useState(data?.sourceData?.reportType || "");
  const [marketplaces, setMarketplaces] = useState([]);
  const [sellerAccounts, setSellerAccounts] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch platforms and accounts data
  useEffect(() => {
    const fetchPlatforms = async () => {
      try {
        setLoading(true);
        const response = await MakeApiCall(
          'dropdowns/user-platforms',
          'GET',
          null,
          true,
          {},
          userData?.token
        );

        if (response?.status && response?.data) {
          setMarketplaces(response.marketplace || []);
          setSellerAccounts(response.seller_account || []);
        }
      } catch (error) {
        console.error("Failed to fetch platforms:", error);
      } finally {
        setLoading(false);
      }
    };

    if (userData?.token) {
      fetchPlatforms();
    }
  }, [userData?.token]);

  const reportTypes = [
    { key: "Product Catalog", label: t("manualUpload.productCatalog") },
    { key: "Sales Reports", label: t("manualUpload.salesReports") },
    { key: "Orders Reports", label: t("manualUpload.ordersReports") },
  ];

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

    // If sellerAccount dropdown changes, clear newSellerAccount and store seller_id
    if (changedValues.hasOwnProperty('sellerAccount')) {
      if (changedValues.sellerAccount) {
        updatedValues.newSellerAccount = null;
        form.setFieldsValue({ newSellerAccount: null });
        
        // Find the selected account by name and store its seller_id
        const selectedAccount = sellerAccounts.find(acc => acc.name === changedValues.sellerAccount);
        updatedValues.sellerIdValue = selectedAccount?.seller_id || "";
      }
    }

    // If newSellerAccount input changes, clear sellerAccount dropdown
    if (changedValues.hasOwnProperty('newSellerAccount')) {
      if (changedValues.newSellerAccount) {
        updatedValues.sellerAccount = null;
        updatedValues.sellerIdValue = null;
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
        {t("manualUpload.sourceDescription")}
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
            <FieldLabel><RequiredAsterisk>*</RequiredAsterisk>{t("manualUpload.marketplace")}</FieldLabel>
            <SubLabel>{t("manualUpload.marketplaceHint")}</SubLabel>
          </LabelContainer>
          <SelectGrid>
            <Form.Item name="marketplace" style={{ marginBottom: 0, flex: 1 }}>
              <Select 
                placeholder={t("manualUpload.selectMarketplace")} 
                style={{ width: "100%" }}
                allowClear
                dropdownStyle={{ zIndex: 8 }}
                loading={loading}
              >
                {marketplaces.map((marketplace) => (
                  <Select.Option key={marketplace.id} value={marketplace.display_name}>
                    {marketplace.display_name}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
            <OrDivider>{t("manualUpload.or")}</OrDivider>
            <Form.Item name="newMarketplace" style={{ marginBottom: 0, flex: 1 }}>
              <Input placeholder={t("manualUpload.addNewMarketplace")} />
            </Form.Item>
          </SelectGrid>
        </SectionCard>

        {/* Seller Account Section */}
        <SectionCard>
          <LabelContainer>
            <FieldLabel><RequiredAsterisk>*</RequiredAsterisk>{t("manualUpload.sellerAccount")}</FieldLabel>
            <SubLabel>{t("manualUpload.sellerAccountHint")}</SubLabel>
          </LabelContainer>
          <SelectGrid>
            <Form.Item name="sellerAccount" style={{ marginBottom: 0, flex: 1 }}>
              <Select 
                placeholder={t("manualUpload.selectSellerAccount")} 
                style={{ width: "100%" }}
                allowClear
                dropdownStyle={{ zIndex: 8 }}
                loading={loading}
              >
                {sellerAccounts.map((account) => (
                  <Select.Option key={account.id} value={account.name}>
                    {account.name}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
            <OrDivider>{t("manualUpload.or")}</OrDivider>
            <Form.Item name="newSellerAccount" style={{ marginBottom: 0, flex: 1 }}>
              <Input placeholder={t("manualUpload.addNewSellerAccount")} />
            </Form.Item>
          </SelectGrid>
        </SectionCard>

        {/* Report Type Section */}
        <SectionCard>
          <LabelContainer>
            <FieldLabel><RequiredAsterisk>*</RequiredAsterisk>{t("manualUpload.reportType")}</FieldLabel>
            <SubLabel>{t("manualUpload.reportTypeHint")}</SubLabel>
          </LabelContainer>
          <Space size={[8, 16]} wrap>
            {reportTypes.map((type) => (
              <StyledTag
                key={type.key}
                checked={selectedReport === type.key}
                onChange={() => handleReportSelect(type.key)}
                style={{borderRadius: 10, backgroundColor: "#E3E9EB"}}
              >
                {type.label}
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