import React, { useEffect } from 'react';
import { Spin, Typography } from 'antd';
import styled from 'styled-components';

const { Text } = Typography;

const RedirectContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
`;

const RedirectContent = styled.div`
  text-align: center;
  max-width: 400px;
  padding: 2rem;
`;

const ZidRedirect = () => {
  const zidOAuthUrl = 'https://oauth.zid.sa/oauth/authorize?client_id=4923&redirect_uri=https://sellerhub.staging.loops.sa/callback-zid&response_type=code';

  useEffect(() => {
    // Add a small delay to show the loading state
    const timer = setTimeout(() => {
      window.location.href = zidOAuthUrl;
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <RedirectContainer>
      <RedirectContent>
        <Spin size="large" style={{ marginBottom: '1rem' }} />
        <Text style={{ color: 'white', fontSize: '1.2rem', display: 'block', marginBottom: '0.5rem' }}>
          Redirecting to Zid...
        </Text>
        <Text style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '0.9rem' }}>
          Please wait while we redirect you to Zid for authentication.
        </Text>
      </RedirectContent>
    </RedirectContainer>
  );
};

export default ZidRedirect;
