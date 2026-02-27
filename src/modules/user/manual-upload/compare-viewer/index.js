import React, { useMemo } from "react";
import { Row, Col, Card, Button, Space, Typography, Table, Tag, Empty, Select } from "antd";
import { useTranslation } from "react-i18next";
import { Icon } from "@iconify/react/dist/iconify.js";
import Chart from "react-apexcharts";
import styled from 'styled-components';
import { Wrapper, ComparisonCard, StatCard } from "./style";

const { Text, Title } = Typography;

const ChartWrapper = styled.div`
    margin-bottom: 24px;
    .ant-card-body {
        padding: 24px;
    }
`;

function CompareViewer({ file1, file2, onClose }) {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'ar';
    const [selectedChartColumn, setSelectedChartColumn] = React.useState(null);

    // Identify numeric/percentage columns for charting
    const numericColumns = useMemo(() => {
        if (!file1.parsedData?.length || !file2.parsedData?.length) return [];

        const headers = Object.keys(file1.parsedData[0]);
        return headers.filter(header => {
            const isNumeric = (val) => {
                if (typeof val === 'number') return true;
                if (!val) return false;
                const str = String(val).replace(/,/g, '').replace('%', '').trim();
                return str !== '' && !isNaN(parseFloat(str)) && isFinite(str);
            };

            const val1 = file1.parsedData[0][header];
            const val2 = file2.parsedData[0][header];
            return isNumeric(val1) && isNumeric(val2);
        });
    }, [file1.parsedData, file2.parsedData]);

    // Set initial chart column
    React.useEffect(() => {
        if (numericColumns.length > 0 && !selectedChartColumn) {
            setSelectedChartColumn(numericColumns[0]);
        }
    }, [numericColumns, selectedChartColumn]);

    // Find common headers
    const commonHeaders = useMemo(() => {
        if (!file1 || !file2) return [];
        const headers1 = file1.columns || [];
        const headers2 = file2.columns || [];
        return headers1.filter(h => headers2.includes(h));
    }, [file1, file2]);

    // If headers don't match exactly as requested (must have same exact names)
    const isMatchPossible = useMemo(() => {
        if (!file1 || !file2) return false;
        const h1 = file1.columns || [];
        const h2 = file2.columns || [];
        // Check if they have at least one common header, or check for exact set match
        return h1.length > 0 && h2.length > 0 && h1.every(h => h2.includes(h)) && h2.every(h => h1.includes(h));
    }, [file1, file2]);

    // Identify the best column for mapping (unique identifier)
    const mappingColumn = useMemo(() => {
        if (!commonHeaders.length) return null;

        // Scores for potential unique columns
        const scores = commonHeaders.map(header => {
            let score = 0;
            const lowerHeader = header.toLowerCase();

            // Heuristics based on name
            if (lowerHeader === 'id' || lowerHeader.endsWith('_id') || lowerHeader.endsWith('id')) score += 100;
            if (lowerHeader.includes('sku')) score += 90;
            if (lowerHeader.includes('email')) score += 80;
            if (lowerHeader.includes('code')) score += 70;
            if (lowerHeader.includes('name')) score += 50;

            // Check uniqueness in data
            const vals1 = file1.parsedData.map(r => String(r[header]));
            const vals2 = file2.parsedData.map(r => String(r[header]));
            const isUnique1 = new Set(vals1).size === vals1.length;
            const isUnique2 = new Set(vals2).size === vals2.length;

            if (isUnique1 && isUnique2) score += 200;
            else if (isUnique1 || isUnique2) score += 50;

            // Check overlap
            const overlap = vals1.filter(v => vals2.includes(v)).length;
            score += (overlap / Math.max(vals1.length, vals2.length)) * 100;

            return { header, score };
        });

        // Sort by score and pick the best
        scores.sort((a, b) => b.score - a.score);
        return scores[0].header;
    }, [commonHeaders, file1, file2]);

    // Transform data for side-by-side mapping
    const mappedData = useMemo(() => {
        if (!mappingColumn || !isMatchPossible) return [];

        const map = new Map();

        // Process first file
        file1.parsedData.forEach(row => {
            const key = String(row[mappingColumn]);
            map.set(key, {
                key,
                [mappingColumn]: key,
                _file1Data: row,
                _file2Data: null
            });
        });

        // Process second file (merge)
        file2.parsedData.forEach(row => {
            const key = String(row[mappingColumn]);
            if (map.has(key)) {
                const existing = map.get(key);
                existing._file2Data = row;
            } else {
                map.set(key, {
                    key,
                    [mappingColumn]: key,
                    _file1Data: null,
                    _file2Data: row
                });
            }
        });

        return Array.from(map.values());
    }, [mappingColumn, file1, file2, isMatchPossible]);

    const chartData = useMemo(() => {
        if (!selectedChartColumn || !mappingColumn || !mappedData.length) return null;

        const categories = [];
        const series1 = [];
        const series2 = [];

        // Check if the column is percentage based on the first row
        const firstVal = (file1.parsedData[0] && file1.parsedData[0][selectedChartColumn]) || '';
        const isPercentage = String(firstVal).includes('%');

        const parseVal = (val) => {
            if (typeof val === 'number') return val;
            if (!val) return 0;
            const cleanStr = String(val).replace(/,/g, '').replace('%', '').trim();
            return parseFloat(cleanStr) || 0;
        };

        mappedData.forEach(row => {
            categories.push(row.key);
            series1.push(row._file1Data ? parseVal(row._file1Data[selectedChartColumn]) : 0);
            series2.push(row._file2Data ? parseVal(row._file2Data[selectedChartColumn]) : 0);
        });

        return {
            options: {
                chart: {
                    type: "line",
                    toolbar: { show: false },
                    zoom: { enabled: false }
                },
                stroke: { curve: "smooth", width: 2 },
                colors: ["#083B4C", "#FF9B53"],
                grid: {
                    show: true,
                    borderColor: '#e0e0e0',
                    xaxis: { lines: { show: true } },
                    yaxis: { lines: { show: true } },
                },
                markers: {
                    size: 3,
                    strokeColors: '#fff',
                    strokeWidth: 2,
                    hover: { size: 5 }
                },
                xaxis: {
                    categories: categories,
                    labels: {
                        style: { colors: "#757575", fontSize: '10px' },
                        rotate: -45,
                        trim: true,
                        maxHeight: 60
                    }
                },
                yaxis: {
                    labels: {
                        style: { colors: "#757575", fontSize: '12px' },
                        formatter: (val) => isPercentage ? `${val}%` : val
                    }
                },
                legend: {
                    position: 'bottom',
                    horizontalAlign: isRTL ? 'right' : 'left',
                    markers: { radius: 12 }
                },
                tooltip: {
                    theme: "dark",
                    y: {
                        formatter: (val) => isPercentage ? `${val}%` : val
                    }
                }
            },
            series: [
                { name: t('manualUpload.file1Label', 'File 1'), data: series1 },
                { name: t('manualUpload.file2Label', 'File 2'), data: series2 }
            ]
        };
    }, [mappedData, selectedChartColumn, mappingColumn, t, isRTL, file1.parsedData]);

    const columns = useMemo(() => {
        if (!mappingColumn) return [];

        const cols = [
            {
                title: mappingColumn,
                dataIndex: mappingColumn,
                key: mappingColumn,
                fixed: 'left',
                width: 200,
                onHeaderCell: () => ({
                    style: { background: '#ffffff', zIndex: 3 }
                }),
                render: (val) => <Text strong>{val}</Text>
            }
        ];

        commonHeaders.forEach(header => {
            if (header === mappingColumn) return;

            cols.push({
                title: (
                    <div style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                        <div style={{ marginBottom: 4 }}>{header}</div>
                        <div style={{ fontSize: 10, color: '#8c8c8c', fontWeight: 400 }}>
                            {t('manualUpload.file1', 'File 1')} | {t('manualUpload.file2', 'File 2')}
                        </div>
                    </div>
                ),
                key: header,

                render: (_, record) => {
                    const val1 = record._file1Data ? record._file1Data[header] : '-';
                    const val2 = record._file2Data ? record._file2Data[header] : '-';
                    const isDifferent = val1 !== val2 && record._file1Data && record._file2Data;

                    return (
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            gap: 12,
                            whiteSpace: 'nowrap',
                            minWidth: 200 // Ensure a minimum width for the cell content
                        }}>
                            <div
                                title={val1}
                                style={{
                                    flex: 1,
                                    padding: '4px 8px',
                                    borderRadius: 4,
                                    background: isDifferent ? '#fff1f0' : 'transparent',
                                    color: isDifferent ? '#cf1322' : 'inherit',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    border: isDifferent ? '1px solid #ffa39e' : '1px solid transparent'
                                }}
                            >
                                {val1 || <Text type="secondary" italic>{t('manualUpload.empty', 'empty')}</Text>}
                            </div>
                            <div style={{ color: '#d9d9d9', alignSelf: 'center' }}>|</div>
                            <div
                                title={val2}
                                style={{
                                    flex: 1,
                                    padding: '4px 8px',
                                    borderRadius: 4,
                                    background: isDifferent ? '#f6ffed' : 'transparent',
                                    color: isDifferent ? '#389e0d' : 'inherit',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    border: isDifferent ? '1px solid #b7eb8f' : '1px solid transparent'
                                }}
                            >
                                {val2 || <Text type="secondary" italic>{t('manualUpload.empty', 'empty')}</Text>}
                            </div>
                        </div>
                    );
                }
            });
        });

        return cols;
    }, [commonHeaders, mappingColumn, t]);

    if (!isMatchPossible) {
        return (
            <Wrapper>
                <Button
                    icon={<Icon icon="solar:arrow-left-linear" width={20} />}
                    onClick={onClose}
                    style={{ marginBottom: 20 }}
                >
                    {t('manualUpload.back', 'Back')}
                </Button>
                <Card>
                    <Empty
                        description={
                            <span>
                                {t('manualUpload.headersMismatch', 'Headers do not match exactly. Comparison requires identical column names.')}
                            </span>
                        }
                    >
                        <div style={{ marginTop: 16 }}>
                            <Text strong>{file1.fileName}:</Text> <Text type="secondary">{file1.columns?.join(', ') || t('manualUpload.na', 'N/A')}</Text>
                            <br />
                            <Text strong>{file2.fileName}:</Text> <Text type="secondary">{file2.columns?.join(', ') || t('manualUpload.na', 'N/A')}</Text>
                        </div>
                    </Empty>
                </Card>
            </Wrapper>
        );
    }

    return (
        <Wrapper style={{ fontFamily: "Inter, sans-serif" }}>
            <Row gutter={[16, 16]} align="middle" justify="space-between" style={{ marginBottom: 24 }}>
                <Col>
                    <Space>
                        <Button
                            icon={<Icon icon="solar:arrow-left-linear" width={20} />}
                            onClick={onClose}
                        >
                            {t('manualUpload.back', 'Back')}
                        </Button>
                        <Title level={4} style={{ margin: 0 }}>
                            {t('manualUpload.comparisonResult', 'Comparison Results')}
                        </Title>
                    </Space>
                </Col>
                {numericColumns.length > 0 && (
                    <Col>
                        <Space>
                            <Text strong>{t('manualUpload.visualizeColumn', 'Visualize Column')}:</Text>
                            <Select
                                style={{ width: 200 }}
                                value={selectedChartColumn}
                                onChange={setSelectedChartColumn}
                                options={numericColumns.map(col => ({ label: col, value: col }))}
                                placeholder={t('manualUpload.selectNumericColumn', 'Select column')}
                            />
                        </Space>
                    </Col>
                )}
            </Row>

            {selectedChartColumn && chartData && (
                <ChartWrapper>
                    <Card size="small">
                        <Chart
                            options={chartData.options}
                            series={chartData.series}
                            type="line"
                            height={300}
                        />
                    </Card>
                </ChartWrapper>
            )}

            <ComparisonCard>
                <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                    <Text type="secondary">
                        {t('manualUpload.comparisonHintMapping', 'Matched via: ')}
                        <Tag color="processing" style={{ marginLeft: 4 }}>{mappingColumn}</Tag>
                    </Text>
                    <Space wrap>
                        <Space size={4}>
                            <Text type="secondary" style={{ fontSize: 12 }}>{t('manualUpload.file1Label', 'File 1')}:</Text>
                            <Tag style={{ background: '#fff1f0', color: '#cf1322', borderColor: '#ffa39e', margin: 0 }}>{file1.fileName}</Tag>
                        </Space>
                        <span style={{ color: '#d9d9d9' }}>|</span>
                        <Space size={4}>
                            <Text type="secondary" style={{ fontSize: 12 }}>{t('manualUpload.file2Label', 'File 2')}:</Text>
                            <Tag style={{ background: '#f6ffed', color: '#389e0d', borderColor: '#b7eb8f', margin: 0 }}>{file2.fileName}</Tag>
                        </Space>
                    </Space>
                </div>
                <Table
                    columns={columns}
                    dataSource={mappedData}
                    pagination={{ pageSize: 15, showSizeChanger: true }}
                    bordered
                    sticky
                    scroll={{ x: 'max-content' }}
                    rowClassName={(record) => {
                        if (!record._file1Data) return 'row-only-file2';
                        if (!record._file2Data) return 'row-only-file1';
                        return '';
                    }}
                />
            </ComparisonCard>
        </Wrapper>
    );
}

export default CompareViewer;
