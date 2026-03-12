import React from "react";
import { Card, Table, Button, Space } from "antd";
import { Icon } from "@iconify/react";
import { useTranslation } from "react-i18next";
import { PaginationConfig } from "../../../../config";

function ExportFilesTable({ 
  dataSource, 
  loading, 
  currentPage, 
  pageSize, 
  totalCount, 
  setCurrentPage, 
  setPageSize,
  sortField,
  sortOrder,
  setSortField,
  setSortOrder,
  onDownload,
  onDelete
}) {
  const { t } = useTranslation();

  const getStatusTag = (status) => {
    const statusConfig = {
      pending: { text: t("importedReports.statuses.pending", "Pending") },
      in_progress: { text: t("importedReports.statuses.inProgress", "In Progress") },
      completed: { text: t("importedReports.statuses.completed", "Completed") },
      failed: { text: t("importedReports.statuses.failed", "Failed") },
    };

    const config = statusConfig[status] || statusConfig.pending;
    
    return (
      <span 
        style={{ 
          fontSize: '14px', 
          border: '1px solid #d9d9d9',
          borderRadius: '4px',
          padding: '2px 6px',
          display: 'inline-block'
        }}
      >
        {config.text}
      </span>
    );
  };

  const columns = [
    {
      title: '#',
      key: 'index',
      width: 60,
      align: 'center',
      render: (text, record, index) => (
        <span style={{ fontSize: '14px', fontWeight: 500 }}>
          {(currentPage - 1) * pageSize + index + 1}
        </span>
      ),
    },
    {
      title: t('importedReports.table.fileName', 'File Name'),
      dataIndex: 'fileName',
      key: 'fileName',
      width: 200,
      render: (text) => <span style={{ fontSize: '14px', fontWeight: 500 }}>{text}</span>,
    },
    {
      title: t('importedReports.table.fileType', 'File Type'),
      dataIndex: 'fileType',
      key: 'fileType',
      width: 150,
      render: (text) => <span style={{ fontSize: '14px' }}>{text}</span>,
    },
    {
      title: t('importedReports.table.fileSize', 'File Size'),
      dataIndex: 'fileSize',
      key: 'fileSize',
      width: 120,
      render: (text) => <span style={{ fontSize: '14px' }}>{text}</span>,
    },
    {
      title: t('importedReports.table.createdAt', 'Created At'),
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      sorter: true,
      sortOrder: sortField === 'createdAt' ? sortOrder : null,
      render: (text) => <span style={{ fontSize: '14px' }}>{text}</span>,
    },
    {
      title: t('importedReports.table.totalRecords', 'Total Records'),
      dataIndex: 'totalRecords',
      key: 'totalRecords',
      width: 130,
      align: 'center',
      render: (text) => <span style={{ fontSize: '14px', fontWeight: 500 }}>{text}</span>,
    },
    {
      title: t('importedReports.table.successful', 'Successful'),
      dataIndex: 'successful',
      key: 'successful',
      width: 120,
      align: 'center',
      render: (text) => <span style={{ fontSize: '14px', fontWeight: 500 }}>{text}</span>,
    },
    {
      title: t('importedReports.table.failed', 'Failed'),
      dataIndex: 'failed',
      key: 'failed',
      width: 100,
      align: 'center',
      render: (text) => <span style={{ fontSize: '14px', fontWeight: 500 }}>{text}</span>,
    },
    {
      title: t('importedReports.table.status', 'Status'),
      dataIndex: 'status',
      key: 'status',
      width: 150,
      sorter: true,
      sortOrder: sortField === 'status' ? sortOrder : null,
      render: (status) => getStatusTag(status),
    },
    {
      title: t('importedReports.table.actions', 'Actions'),
      key: 'actions',
      width: 180,
      render: (text, record) => (
        <Space size="middle">
          <Button 
            type="link" 
            icon={<Icon icon="solar:download-outline" style={{ fontSize: 16 }} />}
            onClick={() => onDownload(record)}
            style={{ padding: '4px 8px', display: 'flex', alignItems: 'center', gap: '4px' }}
          >
            {t('importedReports.table.download', 'Download')}
          </Button>
          <Button 
            type="link" 
            danger
            icon={<Icon icon="solar:trash-bin-trash-outline" style={{ fontSize: 16 }} />}
            onClick={() => onDelete(record)}
            style={{ padding: '4px 8px', display: 'flex', alignItems: 'center', gap: '4px' }}
          >
            {t('importedReports.table.delete', 'Delete')}
          </Button>
        </Space>
      ),
    },
  ];

  const handleTableChange = (pagination, filters, sorter) => {
    if (sorter.field) {
      setSortField(sorter.field);
      setSortOrder(sorter.order || null);
      setCurrentPage(1);
    } else {
      setSortField(null);
      setSortOrder(null);
    }
  };

  return (
    <Card 
      bordered={false}
      title={<span style={{ fontSize: '16px', fontWeight: 600 }}>{t('importedReports.table.title', 'Export Files')}</span>}
      style={{ marginTop: '16px' }}
    >
      <Table 
        dataSource={dataSource} 
        columns={columns} 
        loading={loading}
        onChange={handleTableChange}
        rowKey={(record) => record.id}
        pagination={PaginationConfig({
          perPage: pageSize,
          page: currentPage,
          totalPage: totalCount,
          onChange: (page, pageSize) => {
            setCurrentPage(page);
            setPageSize(pageSize);
          },
        })}
        bordered
        scroll={{ x: "max-content" }}
      />
    </Card>
  );
}

export default ExportFilesTable;
