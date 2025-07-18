import React, { useEffect, useState } from 'react';
import { Card, Typography, Tag, Space, Button } from 'antd';
import { useLocation, useNavigate } from 'react-router-dom';

const { Text, Title } = Typography;

const RoutingDebugger = ({ enabled = false }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [routeHistory, setRouteHistory] = useState([]);

  useEffect(() => {
    if (!enabled) return;

    setRouteHistory(prev => [...prev, {
      path: location.pathname,
      timestamp: new Date().toISOString(),
      search: location.search,
      hash: location.hash
    }]);
  }, [location, enabled]);

  const testRedirectZid = () => {
    console.log('Testing /redirect-zid navigation...');
    navigate('/redirect-zid');
  };

  const clearHistory = () => {
    setRouteHistory([]);
  };

  if (!enabled) {
    return null;
  }

  return (
    <Card 
      title="🔍 Routing Debugger" 
      style={{ 
        position: 'fixed', 
        top: 20, 
        right: 20, 
        width: 400, 
        zIndex: 9999,
        backgroundColor: '#f0f8ff',
        border: '2px solid #1890ff'
      }}
      size="small"
    >
      <Space direction="vertical" style={{ width: '100%' }}>
        <div>
          <Text strong>Current Path: </Text>
          <Tag color="blue">{location.pathname}</Tag>
        </div>
        
        <div>
          <Text strong>Search: </Text>
          <Tag color="green">{location.search || 'none'}</Tag>
        </div>
        
        <div>
          <Text strong>Hash: </Text>
          <Tag color="orange">{location.hash || 'none'}</Tag>
        </div>

        <Button 
          type="primary" 
          size="small" 
          onClick={testRedirectZid}
          style={{ marginTop: 8 }}
        >
          Test /redirect-zid
        </Button>

        <Button 
          size="small" 
          onClick={clearHistory}
          style={{ marginTop: 4 }}
        >
          Clear History
        </Button>

        <div style={{ marginTop: 8 }}>
          <Text strong>Route History:</Text>
          <div style={{ maxHeight: 200, overflowY: 'auto', marginTop: 4 }}>
            {routeHistory.slice(-5).map((route, index) => (
              <div key={index} style={{ fontSize: '12px', marginBottom: 2 }}>
                <Tag size="small" color="purple">
                  {new Date(route.timestamp).toLocaleTimeString()}
                </Tag>
                <Text code>{route.path}</Text>
              </div>
            ))}
          </div>
        </div>
      </Space>
    </Card>
  );
};

export default RoutingDebugger; 