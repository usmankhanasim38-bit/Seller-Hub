import React from "react";
import { Card, Tag } from "antd";

function PlatformsStatusChart() {
  return (
    <Card title="Platforms status" bordered={false} bodyStyle={{ padding: '10px 20px' }}>
      <div style={{ display: 'flex', height: 280, alignItems: 'center' }}>
        <div style={{ width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 15 }}>
            <span style={{ width: 60, fontSize: 12 }}>Amazon</span>
            <div style={{ flex: 1, height: 25, background: '#1B3B59', borderRadius: 4 }}></div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 15 }}>
            <span style={{ width: 60, fontSize: 12 }}>Salla</span>
            <div style={{ width: '60%', height: 25, background: '#1B3B59', borderRadius: 4 }}></div>
            <Tag style={{ marginLeft: 10 }}>Sales: ﷼ 6258</Tag>
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span style={{ width: 60, fontSize: 12 }}>Zid</span>
            <div style={{ width: '30%', height: 25, background: '#1B3B59', borderRadius: 4 }}></div>
          </div>
        </div>
      </div>
    </Card>
  );
}

export default PlatformsStatusChart;
