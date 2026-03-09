import styled from "styled-components";

export const Wrapper = styled.div`
  background: #f8fafc;
  min-height: 100vh;
  padding: 24px;
`;

export const ComparisonCard = styled.div`
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  padding: 24px;
  margin-top: 24px;
`;

export const StatCard = styled.div`
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 16px;
  border-left: 4px solid ${props => props.color || '#1890ff'};
`;
