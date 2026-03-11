import React, { useState, useEffect } from "react";
import { Select, Typography, Tag } from "antd";
import { Icon } from "@iconify/react";
import styled from "styled-components";
import { MakeApiCall } from "../../../../apis";
import { useTranslation } from "react-i18next";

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

  @media (max-width: 600px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
`;

const ColumnHeaderRow = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  align-items: center;
  gap: 48px; /* Match ArrowConnector width */

  > :first-child {
    flex: 1;
  }

  > :last-child {
    flex: 1;
  }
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

const RequiredTag = styled(Tag)`
  margin-left: 8px;
  font-size: 11px;
  padding: 0 6px;
  border-radius: 4px;
  background: #fff2e8;
  color: #fa8c16;
  border-color: #ffd591;
  font-weight: 600;
`;

function MapColumnsStep({ data, onUpdate, userData }) {
  const { t } = useTranslation();
  // Initialize mappings from saved data or empty
  const [mappings, setMappings] = useState(data?.columnMappings || {});
  const [systemOptions, setSystemOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [apiResponseData, setApiResponseData] = useState(null); // Store full API response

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

        if (response?.data) {
          setApiResponseData(response.data); // Store raw API response
          
          // Aggregate all fields from all categories
          const aggregatedOptions = [];
          
          Object.entries(response.data).forEach(([categoryKey, fieldsArray]) => {
            if (Array.isArray(fieldsArray)) {
              fieldsArray.forEach((field) => {
                aggregatedOptions.push({
                  value: field.field_name,
                  label: field.label,
                  required: field.required,
                  category: categoryKey, // Store which category this belongs to
                });
              });
            }
          });
          
          setSystemOptions(aggregatedOptions);
          console.log("Aggregated system options:", aggregatedOptions);
          
          // Pass system fields to parent for validation
          onUpdate({ systemFields: aggregatedOptions });
        }
      } catch (error) {
        console.error("Error fetching system fields:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSystemFields();
  }, [data?.sourceData?.reportType, userData?.token]); // Removed onUpdate from deps

  const handleMap = (columnName, value) => {
    const newMappings = { ...mappings };
    
    if (value) {
      newMappings[columnName] = value;
    } else {
      delete newMappings[columnName];
    }
    
    setMappings(newMappings);
    
    // Format output according to new structure
    const formattedMapping = formatMappingForAPI(newMappings);
    console.log("=== MAPPING OUTPUT ===");
    console.log("Simple Mappings:", newMappings);
    console.log("Formatted for API:", JSON.stringify(formattedMapping, null, 2));
    console.log("=== END MAPPING ===");
    
    onUpdate({ 
      columnMappings: newMappings, // Keep simple format for internal use
      formattedMapping: formattedMapping // New format for API
    });
  };

  // Convert column index to letter notation (0 -> A, 1 -> B, etc.)
  const getColumnLetter = (index) => {
    let letter = '';
    let num = index;
    while (num >= 0) {
      letter = String.fromCharCode((num % 26) + 65) + letter;
      num = Math.floor(num / 26) - 1;
    }
    return letter;
  };

  // Format mappings into the required API structure
  const formatMappingForAPI = (mappings) => {
    if (!apiResponseData) return {};
    
    const result = {};
    const columns = data?.uploadedFile?.columns || [];
    const fileName = data?.uploadedFile?.fileName || '';
    const sheetName = data?.uploadedFile?.sheetName || null; // If Excel file
    
    // Group mappings by their category
    Object.entries(mappings).forEach(([csvColumn, fieldName]) => {
      const fieldOption = systemOptions.find(opt => opt.value === fieldName);
      if (fieldOption) {
        const category = fieldOption.category;
        if (!result[category]) {
          result[category] = [];
        }
        
        // Find the column index
        const columnIndex = columns.indexOf(csvColumn);
        const columnLetter = getColumnLetter(columnIndex);
        
        // Format file_column based on file type
        let fileColumn = `[${columnLetter}]`; // Default: [A], [B], etc.
        if (sheetName) {
          fileColumn = `${sheetName}:[${columnLetter}]`; // Excel: SheetName:[A]
        }
        
        result[category].push({
          field_name: fieldName,
          file_column: fileColumn
        });
      }
    });
    
    return result;
  };

  // Get columns and sample data from uploaded file
  const columns = data?.uploadedFile?.columns || [];
  const sampleData = data?.uploadedFile?.parsedData?.[0] || {};
  const mappedCount = Object.keys(mappings).length;

  return (
    <Container>
      <HeaderRow>
        <Text style={{ color: "#595959" }}>{t("manualUpload.matchColumnsHint")}</Text>
        <MappedTag>
          <Text strong>{mappedCount}</Text> / {columns.length} {t("manualUpload.mapped")}
        </MappedTag>
      </HeaderRow>

      <ColumnHeaderRow>
        <ColumnHeaderText>{t("manualUpload.csvColumnSample")}</ColumnHeaderText>
        <ColumnHeaderText>{t("manualUpload.systemFields")}</ColumnHeaderText>
      </ColumnHeaderRow>

      {columns.map((columnName, index) => {
        const isMapped = !!mappings[columnName];
        const sample = sampleData[columnName] || "–";

        // Get all mapped values except the current column's value
        const mappedValues = Object.entries(mappings)
          .filter(([key]) => key !== columnName)
          .map(([, value]) => value);

        // Filter out already mapped options
        const availableOptions = systemOptions.filter(
          opt => !mappedValues.includes(opt.value)
        );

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
                placeholder={t("manualUpload.select")}
                allowClear
                value={mappings[columnName]}
                onChange={(val) => handleMap(columnName, val)}
                suffixIcon={!isMapped && <Icon icon="iconamoon:arrow-down-2-light" />}
                loading={loading}
                dropdownStyle={{ zIndex: 8 }}
              >
                {availableOptions.map((opt, idx) => (
                  <Select.Option key={`${opt.category}-${opt.value}-${idx}`} value={opt.value}>
                    <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span>{opt.label}</span>
                      {opt.required && <RequiredTag>{t("manualUpload.required")}</RequiredTag>}
                    </span>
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