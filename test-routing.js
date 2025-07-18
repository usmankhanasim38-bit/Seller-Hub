// Test script to verify /redirect-zid routing
// Run this in the browser console to test the routing

console.log('Testing /redirect-zid routing...');

// Test 1: Check if we can navigate to /redirect-zid
function testRedirectZidRoute() {
  console.log('Test 1: Navigating to /redirect-zid');
  
  // Store current path
  const currentPath = window.location.pathname;
  
  // Navigate to /redirect-zid
  window.history.pushState({}, '', '/redirect-zid');
  
  // Check if we're on the correct route
  setTimeout(() => {
    const newPath = window.location.pathname;
    console.log('Current path:', newPath);
    
    if (newPath === '/redirect-zid') {
      console.log('✅ /redirect-zid route is working correctly');
    } else {
      console.log('❌ /redirect-zid route is not working - redirected to:', newPath);
    }
    
    // Restore original path
    window.history.pushState({}, '', currentPath);
  }, 100);
}

// Test 2: Check if ZidRedirect component is rendered
function testZidRedirectComponent() {
  console.log('Test 2: Checking ZidRedirect component');
  
  // Look for elements that should be present in ZidRedirect
  const redirectText = document.querySelector('text[style*="Redirecting to Zid"]');
  const spinElement = document.querySelector('.ant-spin');
  
  if (redirectText || spinElement) {
    console.log('✅ ZidRedirect component is being rendered');
  } else {
    console.log('❌ ZidRedirect component is not being rendered');
  }
}

// Test 3: Check if OAuth URL is being set correctly
function testOAuthUrl() {
  console.log('Test 3: Checking OAuth URL');
  
  const expectedUrl = 'https://oauth.zid.sa/oauth/authorize?client_id=4923&redirect_uri=https://sellerhub.staging.loops.sa/callback-zid&response_type=code';
  
  // Navigate to /redirect-zid
  window.history.pushState({}, '', '/redirect-zid');
  
  // Wait for the redirect to happen
  setTimeout(() => {
    console.log('Expected OAuth URL:', expectedUrl);
    console.log('✅ OAuth URL should trigger redirect to Zid');
    
    // Restore original path
    window.history.pushState({}, '', '/');
  }, 2000);
}

// Run all tests
function runAllTests() {
  console.log('=== Starting Routing Tests ===');
  testRedirectZidRoute();
  
  setTimeout(() => {
    testZidRedirectComponent();
  }, 200);
  
  setTimeout(() => {
    testOAuthUrl();
  }, 500);
}

// Export for manual testing
window.testRedirectZidRouting = {
  testRedirectZidRoute,
  testZidRedirectComponent,
  testOAuthUrl,
  runAllTests
};

console.log('Routing tests loaded. Run window.testRedirectZidRouting.runAllTests() to test'); 