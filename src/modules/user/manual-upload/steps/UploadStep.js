import React, { useState } from "react";
import { Card, Upload, message, Typography, Space, Alert, Row, Col } from "antd";
import { Icon } from "@iconify/react/dist/iconify.js";
import { useTranslation } from "react-i18next";
import Papa from "papaparse";
import * as XLSX from "xlsx";

const { Dragger } = Upload;
const { Text } = Typography;

function UploadStep({ data, onUpdate }) {
  const { t } = useTranslation();
  const [uploading, setUploading] = useState(false);

  // Parse CSV file
  const parseCSVFile = (file) => {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const dataRows = results.data;
          const columns =
            results.meta.fields ||
            (dataRows.length > 0 ? Object.keys(dataRows[0]) : []);
          resolve({
            recordCount: dataRows.length,
            columns,
            data: dataRows,
            sheetName: null, // CSV files don't have sheets
          });
        },
        error: (error) => {
          reject(error);
        },
      });
    });
  };

  // Parse XLSX file
  const parseXLSXFile = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: "array" });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

          if (jsonData.length === 0) {
            resolve({ recordCount: 0, columns: [], data: [], sheetName: firstSheetName });
            return;
          }

          // Get headers from first row
          const headers = jsonData[0].map((h) => String(h).trim());

          // Parse data rows
          const dataRows = jsonData
            .slice(1)
            .filter((row) =>
              row.some(
                (cell) => cell !== null && cell !== undefined && cell !== ""
              )
            )
            .map((row) => {
              const rowData = {};
              headers.forEach((header, index) => {
                rowData[header] =
                  row[index] !== undefined && row[index] !== null
                    ? String(row[index])
                    : "";
              });
              return rowData;
            });

          resolve({
            recordCount: dataRows.length,
            columns: headers,
            data: dataRows,
            sheetName: firstSheetName, // Include sheet name
          });
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = (error) => reject(error);
      reader.readAsArrayBuffer(file);
    });
  };

  // Handle file upload
  const handleUpload = async (file) => {
    const isValidType =
      file.name.endsWith(".csv") || file.name.endsWith(".xlsx");
    if (!isValidType) {
      message.error(
        t("manualUpload.invalidFileType", "Only CSV and XLSX files are supported")
      );
      return false;
    }

    const isLt10M = file.size / 1024 / 1024 < 10;
    if (!isLt10M) {
      message.error(
        t("manualUpload.fileTooLarge", "File must be smaller than 10MB")
      );
      return false;
    }

    setUploading(true);
    try {
      let parseResult;
      if (file.name.endsWith(".csv")) {
        parseResult = await parseCSVFile(file);
      } else if (file.name.endsWith(".xlsx")) {
        parseResult = await parseXLSXFile(file);
      }

      const fileData = {
        name: file.name,
        size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
        type: file.name.endsWith(".csv") ? "csv" : "xlsx",
        uploadDate: new Date().toLocaleString(),
        recordCount: parseResult.recordCount,
        columns: parseResult.columns,
        parsedData: parseResult.data,
        rawFile: file, // Store the raw file object for API upload
        fileName: file.name, // Store filename
        sheetName: parseResult.sheetName || null, // Store actual sheet name from Excel
      };

      onUpdate({ uploadedFile: fileData });
      message.success(
        t("manualUpload.uploadSuccess", {
          fileName: file.name,
          recordCount: parseResult.recordCount,
        }) || `${file.name} uploaded successfully with ${parseResult.recordCount} records`
      );
    } catch (error) {
      console.error("Error parsing file:", error);
      message.error(
        t("manualUpload.parseError", "Error parsing file. Please check the file format.")
      );
    } finally {
      setUploading(false);
    }

    return false; // Prevent automatic upload
  };

  const uploadProps = {
    name: "file",
    multiple: false,
    accept: ".csv,.xlsx",
    beforeUpload: handleUpload,
    showUploadList: false,
    disabled: uploading,
  };

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      {/* Header */}
      <Row style={{ marginBottom: 6 }}>
        <Col span={24}>
          <Text type="secondary">
            {t(
              "manualUpload.description",
              "Upload CSV or XLSX files for visualization and analysis."
            )}
          </Text>
        </Col>
      </Row>

      {/* Upload Section */}
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card
            title={
              <Space>
                <Icon icon="solar:upload-linear" width={24} />
                <span>{t("manualUpload.uploadFile", "Upload File")}</span>
              </Space>
            }
          >
            <Dragger {...uploadProps}>
              <p className="ant-upload-drag-icon">
                <Icon
                  icon="solar:cloud-upload-linear"
                  width={48}
                  color="#1890ff"
                />
              </p>
              <p className="ant-upload-text" style={{ fontWeight: 600 }}>
                {t(
                  "manualUpload.dragAndDrop",
                  "Click or drag file to this area to upload"
                )}
              </p>
              <p className="ant-upload-hint">
                {t(
                  "manualUpload.supportedFormats",
                  "Supports CSV and XLSX files (MAX 10MP)"
                )}
              </p>
            </Dragger>
          </Card>
        </Col>
      </Row>

      {/* Success Alert */}
      {data?.uploadedFile && (
        <Row style={{ marginTop: 20 }}>
          <Col span={24}>
            <Alert
              message={t("manualUpload.fileUploaded", "File Uploaded Successfully")}
              description={
                <Space direction="vertical" size="small">
                  <Text>
                    <strong>{t("manualUpload.fileName", "File Name")}:</strong>{" "}
                    {data.uploadedFile.name}
                  </Text>
                  <Text>
                    <strong>{t("manualUpload.fileSize", "File Size")}:</strong>{" "}
                    {data.uploadedFile.size}
                  </Text>
                  <Text>
                    <strong>{t("manualUpload.totalRecords", "Total Records")}:</strong>{" "}
                    {data.uploadedFile.recordCount?.toLocaleString()}
                  </Text>
                  <Text>
                    <strong>{t("manualUpload.columns", "Columns")}:</strong>{" "}
                    {data.uploadedFile.columns?.length}
                  </Text>
                </Space>
              }
              type="success"
              showIcon
            />
          </Col>
        </Row>
      )}
    </div>
  );
}

export default UploadStep;
