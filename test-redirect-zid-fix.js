// Test script to verify /redirect-zid routing fix
// Run this in the browser console after the app loads

console.log('🔍 Testing /redirect-zid routing fix...');

// Test 1: Check current authentication state
function checkAuthState() {
  console.log('=== Test 1: Authentication State ===');
  
  // Try to access Redux store
  if (window.__REDUX_DEVTOOLS_EXTENSION__) {
    console.log('✅ Redux DevTools available');
  } else {
    console.log('⚠️ Redux DevTools not available');
  }
  
  // Check localStorage for user data
  const userData = localStorage.getItem('persist:root');
  if (userData) {
    try {
      const parsed = JSON.parse(userData);
      const user = JSON.parse(parsed.user || '{}');
      console.log('User data found:', user);
      console.log('Login type:', user.data?.loginType);
      console.log('Is authenticated:', Object.keys(user.data || {}).length > 0);
    } catch (e) {
      console.log('Error parsing user data:', e);
    }
  } else {
    console.log('No user data in localStorage');
  }
}

// Test 2: Test route navigation
function testRouteNavigation() {
  console.log('=== Test 2: Route Navigation ===');
  
  const currentPath = window.location.pathname;
  console.log('Current path:', currentPath);
  
  // Test navigation to /redirect-zid
  console.log('Navigating to /redirect-zid...');
  window.history.pushState({}, '', '/redirect-zid');
  
  // Check if navigation worked
  setTimeout(() => {
    const newPath = window.location.pathname;
    console.log('New path:', newPath);
    
    if (newPath === '/redirect-zid') {
      console.log('✅ Navigation to /redirect-zid successful');
    } else {
      console.log('❌ Navigation failed - redirected to:', newPath);
    }
    
    // Restore original path
    window.history.pushState({}, '', currentPath);
  }, 100);
}

// Test 3: Check if ZidRedirect component renders
function testComponentRendering() {
  console.log('=== Test 3: Component Rendering ===');
  
  // Navigate to /redirect-zid
  window.history.pushState({}, '', '/redirect-zid');
  
  setTimeout(() => {
    // Look for ZidRedirect component elements
    const redirectText = document.querySelector('text[style*="Redirecting to Zid"]') || 
                        document.querySelector('div[style*="Redirecting to Zid"]') ||
                        document.querySelector('*:contains("Redirecting to Zid")');
    
    const spinElement = document.querySelector('.ant-spin');
    const styledDiv = document.querySelector('div[style*="linear-gradient"]');
    
    console.log('Redirect text found:', !!redirectText);
    console.log('Spin element found:', !!spinElement);
    console.log('Styled container found:', !!styledDiv);
    
    if (redirectText || spinElement || styledDiv) {
      console.log('✅ ZidRedirect component is rendering');
    } else {
      console.log('❌ ZidRedirect component is not rendering');
      
      // Check what's actually rendered
      const bodyText = document.body.innerText;
      console.log('Body text contains "dashboard":', bodyText.includes('dashboard'));
      console.log('Body text contains "sign-in":', bodyText.includes('sign-in'));
    }
    
    // Restore original path
    window.history.pushState({}, '', '/');
  }, 500);
}

// Test 4: Check route configuration
function testRouteConfiguration() {
  console.log('=== Test 4: Route Configuration ===');
  
  // Check if React Router is available
  if (window.ReactRouterDOM) {
    console.log('✅ React Router DOM available');
  } else {
    console.log('⚠️ React Router DOM not directly accessible');
  }
  
  // Check current route structure
  const currentPath = window.location.pathname;
  console.log('Current route:', currentPath);
  
  // Test different scenarios
  const testPaths = ['/redirect-zid', '/dashboard', '/sign-in', '/nonexistent'];
  
  testPaths.forEach(path => {
    console.log(`Testing path: ${path}`);
    window.history.pushState({}, '', path);
    
    setTimeout(() => {
      const finalPath = window.location.pathname;
      console.log(`  ${path} -> ${finalPath}`);
    }, 50);
  });
  
  // Restore original path
  setTimeout(() => {
    window.history.pushState({}, '', '/');
  }, 300);
}

// Test 5: Debug Redux state
function debugReduxState() {
  console.log('=== Test 5: Redux State Debug ===');
  
  // Try to access Redux store through window
  if (window.store) {
    const state = window.store.getState();
    console.log('Redux state:', state);
    console.log('User data:', state.user);
    console.log('Session data:', state.session);
  } else {
    console.log('⚠️ Redux store not accessible via window.store');
    
    // Try to find it in the React app
    const reactRoot = document.querySelector('#root');
    if (reactRoot && reactRoot._reactInternalFiber) {
      console.log('✅ React root found');
    } else {
      console.log('❌ React root not accessible');
    }
  }
}

// Run all tests
function runAllTests() {
  console.log('🚀 Starting comprehensive /redirect-zid tests...');
  
  checkAuthState();
  
  setTimeout(() => {
    testRouteNavigation();
  }, 200);
  
  setTimeout(() => {
    testComponentRendering();
  }, 400);
  
  setTimeout(() => {
    testRouteConfiguration();
  }, 600);
  
  setTimeout(() => {
    debugReduxState();
  }, 800);
}

// Export for manual testing
window.testRedirectZidFix = {
  checkAuthState,
  testRouteNavigation,
  testComponentRendering,
  testRouteConfiguration,
  debugReduxState,
  runAllTests
};

console.log('✅ Test functions loaded. Run window.testRedirectZidFix.runAllTests() to test'); 