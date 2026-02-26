import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Wrapper } from "./style";
import {
  Card,
  Row,
  Col,
  Button,
  Upload,
  Table,
  Space,
  Typography,
  message,
  Modal,
  Select,
} from "antd";
import { Icon } from "@iconify/react/dist/iconify.js";
import * as XLSX from 'xlsx';
import FileViewer from "./file-viewer";

const { Text } = Typography;
const { Dragger } = Upload;
const { Option } = Select;

function ManualUpload({ userData }) {
  const { t } = useTranslation();
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [viewingFile, setViewingFile] = useState(null);
  const [compareMode, setCompareMode] = useState(false);
  const [compareFile1, setCompareFile1] = useState(null);
  const [compareFile2, setCompareFile2] = useState(null);

  // --- Handlers ---

  const handleUpload = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      const newFile = {
        key: Date.now().toString(),
        fileName: file.name,
        fileSize: (file.size / 1024).toFixed(2) + " KB",
        uploadDate: new Date().toLocaleString(),
        totalRecords: jsonData.length,
        data: jsonData, // Storing data for viewing/comparison
      };

      setUploadedFiles((prev) => [...prev, newFile]);
      message.success(
        t("manualUpload.uploadSuccess", {
          fileName: file.name,
          recordCount: jsonData.length
        })
      );
    };
    reader.readAsArrayBuffer(file);
    return false; // Prevent auto-upload to server
  };

  const handleView = (record) => {
    setViewingFile(record);
  };

  const handleDelete = (key) => {
    setUploadedFiles(uploadedFiles.filter(file => file.key !== key));
    message.success(t("manualUpload.deleteSuccess"));
  };

  // --- Table Configuration ---

  const columns = [
    {
      title: t("manualUpload.fileName"),
      dataIndex: "fileName",
      key: "fileName",
      width: 250,
      render: (text) => (
        <Space>
          <Icon 
            icon={text.endsWith('.csv') ? "solar:document-text-linear" : "solar:file-linear"} 
            width={20} 
          />
          <Text strong>{text}</Text>
        </Space>
      ),
    },
    {
      title: t("manualUpload.fileSize"),
      dataIndex: "fileSize",
      key: "fileSize",
      width: 120,
    },
    {
      title: t("manualUpload.uploadDate"),
      dataIndex: "uploadDate",
      key: "uploadDate",
      width: 200,
    },
    {
      title: t("manualUpload.totalRecords"),
      dataIndex: "totalRecords",
      key: "totalRecords",
      align: "center",
      width: 150,
    },
    {
      title: t("manualUpload.actions"),
      key: "actions",
      width: 200,
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<Icon icon="solar:eye-linear" width={16} />}
            onClick={() => handleView(record)}
          >
            {t("manualUpload.view")}
          </Button>
          <Button
            type="link"
            size="small"
            danger
            icon={<Icon icon="solar:trash-bin-trash-linear" width={16} />}
            onClick={() => handleDelete(record.key)}
          >
            {t("manualUpload.delete")}
          </Button>
        </Space>
      ),
    },
  ];

  const uploadProps = {
    name: "file",
    multiple: true,
    accept: ".csv,.xlsx",
    beforeUpload: handleUpload,
    showUploadList: false,
  };

  // --- Render Logic ---

  if (viewingFile) {
    return <FileViewer fileData={viewingFile} onClose={() => setViewingFile(null)} />;
  }

  return (
    <Wrapper style={{ fontFamily: "Inter, sans-serif" }}>
      {/* Header */}
      <Row style={{ marginBottom: 20 }}>
        <Col span={24}>
          <Text type="secondary">
            {t("manualUpload.description")}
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
                <span>{t("manualUpload.uploadFile")}</span>
              </Space>
            }
            bordered={false}
          >
            <Dragger {...uploadProps}>
              <p className="ant-upload-drag-icon">
                <Icon icon="solar:cloud-upload-linear" width={48} color="#1890ff" />
              </p>
              <p className="ant-upload-text">{t("manualUpload.dragAndDrop")}</p>
              <p className="ant-upload-hint">{t("manualUpload.supportedFormats")}</p>
            </Dragger>
          </Card>
        </Col>
      </Row>

      {/* Uploaded Files Table */}
      <Row style={{ marginTop: 20 }}>
        <Col span={24}>
          <Card
            title={
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                <Space>
                  <Icon icon="solar:file-text-linear" width={24} />
                  <span>{t("manualUpload.uploadedFiles")}</span>
                </Space>
                <Button
                  type="primary"
                  onClick={() => setCompareMode(true)}
                  disabled={uploadedFiles.length < 2}
                >
                  {uploadedFiles.length < 2
                    ? t('manualUpload.uploadFilesForComparison', 'Upload files for comparison')
                    : t('manualUpload.compareFiles', 'Compare Files')}
                </Button>
              </div>
            }
            bordered={false}
          >
            <Table
              columns={columns}
              dataSource={uploadedFiles}
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showTotal: (total) => t("manualUpload.totalItems", { total }),
              }}
              bordered
              sticky
              scroll={{ x: "max-content" }}
              rowKey="key"
            />
          </Card>
        </Col>
      </Row>

      {/* Compare Files Modal - Moved inside the main return fragment */}
      <Modal
        title={t('manualUpload.compareFiles', 'Compare Files')}
        open={compareMode}
        onCancel={() => {
          setCompareMode(false);
          setCompareFile1(null);
          setCompareFile2(null);
        }}
        footer={null}
      >
        <div style={{ marginBottom: 16 }}>
          <span style={{ fontWeight: 500 }}>{t('manualUpload.selectFile1', 'Select first file')}</span>
          <Select
            style={{ width: '100%', marginTop: 8 }}
            placeholder={t('manualUpload.selectFile1', 'Select first file')}
            value={compareFile1}
            onChange={setCompareFile1}
            showSearch
            optionFilterProp="children"
          >
            {uploadedFiles.map(f => (
              <Option key={f.key} value={f.key}>{f.fileName}</Option>
            ))}
          </Select>
        </div>
        <div style={{ marginBottom: 16 }}>
          <span style={{ fontWeight: 500 }}>{t('manualUpload.selectFile2', 'Select second file')}</span>
          <Select
            style={{ width: '100%', marginTop: 8 }}
            placeholder={t('manualUpload.selectFile2', 'Select second file')}
            value={compareFile2}
            onChange={setCompareFile2}
            showSearch
            optionFilterProp="children"
          >
            {uploadedFiles
              .filter(f => f.key !== compareFile1)
              .map(f => (
                <Option key={f.key} value={f.key}>{f.fileName}</Option>
              ))}
          </Select>
        </div>
        <Button
          type="primary"
          block
          disabled={!compareFile1 || !compareFile2}
          onClick={() => {
            message.info('Comparison logic not implemented yet.');
          }}
        >
          {t('manualUpload.compareNow', 'Compare Now')}
        </Button>
      </Modal>
    </Wrapper>
  );
}

export default ManualUpload;