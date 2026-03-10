import React, { useState, useEffect } from "react";
import { Select, Typography } from "antd";
import { Icon } from "@iconify/react";
import styled from "styled-components";
import { MakeApiCall } from "../../../../apis";

const { Text } = Typography;

// --- Styled Components ---

const Container = styled.div`
  margin: 0 auto;
`;

const HeaderRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
`;

const ColumnHeaderRow = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
`;

const ColumnHeaderText = styled(Text)`
  font-size: 12px;
  font-weight: 700;
  color: #8c8c8c;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const MappingRow = styled.div`
  display: flex;
  align-items: stretch;
  background: #fff;
  border: 1px solid #f0f0f0;
  border-radius: 10px;
  margin-bottom: 12px;
  overflow: hidden;
  transition: all 0.2s;

  &:hover {
    border-color: #d9d9d9;
    box-shadow: 0 2px 4px rgba(0,0,0,0.02);
  }
`;

const CsvSide = styled.div`
  flex: 1;
  padding: 9px 10px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  overflow: hidden;
  min-width: 0;
`;

const ArrowConnector = styled.div`
  width: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: ${props => props.active ? "#083B4C" : "#F5F7F8"};
  color: ${props => props.active ? "#fff" : "#BFBFBF"};
  transition: all 0.3s;
`;

const SystemSide = styled.div`
  flex: 1;
  padding: 10px 10px;
  display: flex;
  align-items: center;
`;

const StyledSelect = styled(Select)`
  width: 100%;
  
  .ant-select-selector {
    border: none !important;
    box-shadow: none !important;
    padding: 0 !important;
    background: transparent !important;
  }

  .ant-select-selection-placeholder {
    color: #BFBFBF !important;
    font-weight: 500;
  }

  .ant-select-selection-item {
    font-weight: 700;
    color: #000;
  }

  &.ant-select-open {
    z-index: 1;
  }
`;

const MappedTag = styled.div`
  background: #F5F7F8;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  color: #595959;
  border: 1px solid #e8e8e8;
`;

// Default system fields (fallback)
const DEFAULT_SYSTEM_OPTIONS = [
  { value: "brand", label: "Brand" },
  { value: "sku", label: "SKU" },
  { value: "variation", label: "Variation" },
  { value: "price", label: "Price" },
  { value: "description", label: "Description" },
  { value: "product_id", label: "Product ID" },
  { value: "product_name", label: "Product Name" },
  { value: "category", label: "Category" },
  { value: "stock", label: "Stock Quantity" },
  { value: "image_url", label: "Image URL" },
  { value: "weight", label: "Weight" },
  { value: "status", label: "Status" },
];

function MapColumnsStep({ data, onUpdate, userData }) {
  // Initialize mappings from saved data or empty
  const [mappings, setMappings] = useState(data?.columnMappings || {});
  const [systemOptions, setSystemOptions] = useState(DEFAULT_SYSTEM_OPTIONS);
  const [loading, setLoading] = useState(false);

  // Fetch system fields based on report type from API
  useEffect(() => {
    const fetchSystemFields = async () => {
      const reportType = data?.sourceData?.reportType;
      
      if (!reportType) {
        console.log("No report type selected yet");
        return;
      }

      if (!userData?.token) {
        console.log("No token available");
        return;
      }

      let apiType = "";
      if (reportType === "Product Catalog") {
        apiType = "catalog";
      } else if (reportType === "Sales Reports" || reportType === "Orders Reports") {
        apiType = "order";
      }

      if (!apiType) {
        console.log("Unknown report type:", reportType);
        return;
      }

      try {
        setLoading(true);
        console.log(`Fetching import mappings for type: ${apiType}`);
        
        const response = await MakeApiCall(
          `import-mappings?type=${apiType}`,
          "GET",
          null,
          true,
          {},
          userData.token
        );
        
        console.log("API Response:", response);
        console.log("System Fields Data:", response?.data);

        // If API returns data, format it for the select options
        if (response?.data && Array.isArray(response.data)) {
          const formattedOptions = response.data.map((field) => ({
            value: field.key || field.value,
            label: field.value || field.label,
            required: field.is_required || field.required,
          }));
          setSystemOptions(formattedOptions);
          console.log("Formatted system options:", formattedOptions);
          
          // Pass system fields to parent for validation
          onUpdate({ systemFields: formattedOptions });
        }
      } catch (error) {
        console.error("Error fetching system fields:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSystemFields();
  }, [data?.sourceData?.reportType, userData?.token, onUpdate]);

  const handleMap = (columnName, value) => {
    const newMappings = { ...mappings };
    
    if (value) {
      newMappings[columnName] = value;
    } else {
      delete newMappings[columnName];
    }
    
    setMappings(newMappings);
    onUpdate({ columnMappings: newMappings });
  };

  // Get columns and sample data from uploaded file
  const columns = data?.uploadedFile?.columns || [];
  const sampleData = data?.uploadedFile?.parsedData?.[0] || {};
  const mappedCount = Object.keys(mappings).length;

  return (
    <Container>
      <HeaderRow>
        <Text style={{ color: "#595959" }}>Match each column in your file to a system field.</Text>
        <MappedTag>
          <Text strong>{mappedCount}</Text> / {columns.length} mapped
        </MappedTag>
      </HeaderRow>

      <ColumnHeaderRow>
        <ColumnHeaderText>Your CSV Column • Sample Value</ColumnHeaderText>
        <ColumnHeaderText style={{ marginRight: "41.7%" }}>System Fields</ColumnHeaderText>
      </ColumnHeaderRow>

      {columns.map((columnName, index) => {
        const isMapped = !!mappings[columnName];
        const sample = sampleData[columnName] || "–";

        return (
          <MappingRow key={`${columnName}-${index}`}>
            <CsvSide>
              <Text strong style={{ fontSize: "14px", display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{columnName}</Text>
              <Text type="secondary" style={{ fontSize: "12px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{sample}</Text>
            </CsvSide>

            <ArrowConnector active={isMapped}>
              <Icon icon="solar:arrow-right-linear" width={20} />
            </ArrowConnector>

            <SystemSide>
              <StyledSelect
                placeholder="Select"
                allowClear
                value={mappings[columnName]}
                onChange={(val) => handleMap(columnName, val)}
                suffixIcon={!isMapped && <Icon icon="iconamoon:arrow-down-2-light" />}
                loading={loading}
                dropdownStyle={{ zIndex: 999 }}
              >
                {systemOptions.map(opt => (
                  <Select.Option key={opt.value} value={opt.value}>
                    {opt.label}
                  </Select.Option>
                ))}
              </StyledSelect>
            </SystemSide>
          </MappingRow>
        );
      })}
    </Container>
  );
}

export default MapColumnsStep;