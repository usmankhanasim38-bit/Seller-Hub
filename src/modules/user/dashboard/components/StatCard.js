import React from "react";
import { Card, Typography } from "antd";
import { Icon } from "@iconify/react";
import { saudiCurrencyBase64 } from "../../../../config/fakeData";

const { Text } = Typography;

function StatCard({ stat }) {
  return (
    <Card bodyStyle={{ padding: '16px' }} bordered={false}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <Text type="secondary" style={{ fontSize: 12 }}>{stat.title}</Text>
          <div style={{ marginTop: 8, fontSize: 18, fontWeight: 700, display: 'flex', alignItems: 'center' }}>
            {stat.isCurrency && <img src={saudiCurrencyBase64} style={{ height: 14, marginRight: 4 }} alt="SAR" />}
            {stat.value}
          </div>
        </div>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 8,
            background: stat.bg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon icon={stat.icon} width={20} color={stat.color} />
        </div>
      </div>
    </Card>
  );
}

export default StatCard;
