import React, { useState, useEffect } from "react";
import { Select, Typography, Tag, Skeleton } from "antd";
import { Icon } from "@iconify/react";
import styled, { createGlobalStyle } from "styled-components";
import { MakeApiCall } from "../../../../apis";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../../../../contexts/LanguageContext";

const { Text } = Typography;

// --- Styled Components ---

const DropdownGlobalStyle = createGlobalStyle`
  .map-columns-dropdown {
    .ant-select-item-option:hover .ant-typography {
      color: #fff !important;
    }
  }
`;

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

const SystemSide = styled.div`
  flex: 1;
  padding: 10px 12px;
  display: flex;
  align-items: center;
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

const CsvSide = styled.div`
  flex: 1;
  padding: 10px 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  min-width: 0;
`;

const StyledSelect = styled(Select)`
  width: 100%;
  max-width: 100%;
  
  .ant-select-selector {
    border: none !important;
    box-shadow: none !important;
    padding: 0 !important;
    background: transparent !important;
    max-width: 100%;
  }

  .ant-select-selection-placeholder {
    color: #BFBFBF !important;
    font-weight: 500;
  }

  .ant-select-selection-item {
    font-weight: 700;
    color: #000;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 100%;
    padding-right: 24px !important;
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
  margin-inline-start: 8px;
  font-size: 11px;
  padding: 0 6px;
  border-radius: 4px;
  background: red;
  color: white;
  border-color: red;
  font-weight: 600;
`;

function MapColumnsStep({ data, onUpdate, userData }) {
  const { t } = useTranslation();
  const { isRTL } = useLanguage();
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
        return;
      }

      if (!userData?.token) {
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

        
        const response = await MakeApiCall(
          `import-mappings?type=${apiType}`,
          "GET",
          null,
          true,
          {},
          userData.token
        );
        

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

  const handleMap = (csvColumn, systemField, newMappings) => {
    setMappings(newMappings);
    
    // Format output according to new structure
    const formattedMapping = formatMappingForAPI(newMappings);
    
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

  if (loading && systemOptions.length === 0) {
    return (
      <Container>
        <DropdownGlobalStyle />
        <HeaderRow>
          <Text style={{ color: "#595959" }}>{t("manualUpload.matchColumnsHint")}</Text>
          <MappedTag>
            <Text strong>0</Text> / 0 {t("manualUpload.mapped")}
          </MappedTag>
        </HeaderRow>
        <ColumnHeaderRow>
          <ColumnHeaderText>{t("manualUpload.systemFields")}</ColumnHeaderText>
          <ColumnHeaderText>{t("manualUpload.csvColumnSample")}</ColumnHeaderText>
        </ColumnHeaderRow>
        {[1, 2, 3, 4, 5].map((item) => (
          <MappingRow key={item}>
            <Skeleton.Input active style={{ width: '100%', height: 40 }} block />
          </MappingRow>
        ))}
      </Container>
    );
  }

  return (
    <Container>
      <DropdownGlobalStyle />
      <HeaderRow>
        <Text style={{ color: "#595959" }}>{t("manualUpload.matchColumnsHint")}</Text>
        <MappedTag>
          <Text strong>{mappedCount}</Text> / {systemOptions.length} {t("manualUpload.mapped")}
        </MappedTag>
      </HeaderRow>

      <ColumnHeaderRow>
        <ColumnHeaderText>{t("manualUpload.systemFields")}</ColumnHeaderText>
        <ColumnHeaderText>{t("manualUpload.csvColumnSample")}</ColumnHeaderText>
      </ColumnHeaderRow>

      {systemOptions.map((systemField, index) => {
        // Find which CSV column is mapped to this system field
        const mappedCsvColumn = Object.entries(mappings).find(
          ([, fieldName]) => fieldName === systemField.value
        )?.[0];
        
        const isMapped = !!mappedCsvColumn;

        // Get all mapped CSV columns except the current one
        const mappedCsvColumns = Object.keys(mappings).filter(
          csvCol => mappings[csvCol] !== systemField.value
        );

        // Filter out already mapped CSV columns
        const availableColumns = columns.filter(
          col => !mappedCsvColumns.includes(col)
        );

        return (
          <MappingRow key={`${systemField.category}-${systemField.value}-${index}`}>
            <SystemSide>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <Text strong style={{ fontSize: "14px" }}>{systemField.label}</Text>
                {systemField.required && <RequiredTag>{t("manualUpload.required")}</RequiredTag>}
              </div>
            </SystemSide>

            <ArrowConnector active={isMapped}>
              <Icon icon={isRTL ? "solar:arrow-left-linear" : "solar:arrow-right-linear"} width={20} />
            </ArrowConnector>

            <CsvSide>
              <StyledSelect
                placeholder={t("manualUpload.select")}
                allowClear
                value={mappedCsvColumn}
                onChange={(csvColumn) => {
                  // Clear previous mapping if exists
                  const newMappings = { ...mappings };
                  if (mappedCsvColumn) {
                    delete newMappings[mappedCsvColumn];
                  }
                  // Set new mapping (keeping same data structure: mappings[csvColumn] = systemField)
                  if (csvColumn) {
                    newMappings[csvColumn] = systemField.value;
                  }
                  handleMap(csvColumn, systemField.value, newMappings);
                }}
                suffixIcon={!isMapped && <Icon icon="iconamoon:arrow-down-2-light" />}
                loading={loading}
                dropdownClassName="map-columns-dropdown"
                dropdownStyle={{ zIndex: 8, maxWidth: '500px' }}
                showSearch={!isMapped}
                filterOption={(input, option) => {
                  const col = option.value || '';
                  const sample = sampleData[col] || '';
                  return col.toLowerCase().includes(input.toLowerCase()) || 
                         sample.toString().toLowerCase().includes(input.toLowerCase());
                }}
              >
                {availableColumns.map((col, idx) => {
                  const colSample = sampleData[col] || "–";
                  return (
                    <Select.Option key={`${col}-${idx}`} value={col}>
                      <div style={{ display: 'flex', flexDirection: 'column', maxWidth: '100%', overflow: 'hidden' }}>
                        <Text strong style={{ fontSize: "13px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", display: "block" }}>{col}</Text>
                        <Text type="secondary" style={{ fontSize: "12px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", display: "block" }}>{colSample}</Text>
                      </div>
                    </Select.Option>
                  );
                })}
              </StyledSelect>
            </CsvSide>
          </MappingRow>
        );
      })}
    </Container>
  );
}

export default MapColumnsStep;