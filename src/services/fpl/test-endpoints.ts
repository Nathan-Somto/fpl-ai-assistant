// FPL API endpoint testing script
// Run this to verify all endpoints are working

import { fplApiClient } from './client';

async function testAllEndpoints() {
  console.log('🏈 Testing FPL API Endpoints...\n');
  
  // Test 1: Bootstrap data (general info)
  console.log('1️⃣ Testing bootstrap-static endpoint...');
  const bootstrap = await fplApiClient.getBootstrapStatic();
  if (bootstrap.error) {
    console.log('❌ Bootstrap failed:', bootstrap.error);
  } else {
    console.log('✅ Bootstrap success - got', bootstrap.data?.elements?.length, 'players');
  }

  // Test 2: Health check
  console.log('\n2️⃣ Testing health check...');
  const healthy = await fplApiClient.healthCheck();
  console.log(healthy ? '✅ API is healthy' : '❌ API health check failed');

  // Test 3: Rate limiter status
  console.log('\n3️⃣ Testing rate limiter...');
  const rateLimitStatus = fplApiClient.getRateLimitStatus();
  console.log('✅ Rate limiter status:', rateLimitStatus);

  // Test 4: Manager entry validation (using a known good ID)
  console.log('\n4️⃣ Testing FPL ID validation...');
  const validationResult = await fplApiClient.validateFPLId(1); // ID 1 should exist
  if (validationResult.isValid) {
    console.log('✅ FPL ID validation success:', validationResult.managerName, '-', validationResult.teamName);
  } else {
    console.log('❌ FPL ID validation failed:', validationResult.error);
  }

  // Test 5: Invalid FPL ID
  console.log('\n5️⃣ Testing invalid FPL ID...');
  const invalidResult = await fplApiClient.validateFPLId(999999999);
  if (!invalidResult.isValid) {
    console.log('✅ Invalid ID correctly rejected');
  } else {
    console.log('❌ Invalid ID was accepted (unexpected)');
  }

  // Test 6: Fixtures
  console.log('\n6️⃣ Testing fixtures endpoint...');
  const fixtures = await fplApiClient.getFixtures();
  if (fixtures.error) {
    console.log('❌ Fixtures failed:', fixtures.error);
  } else {
    console.log('✅ Fixtures success - got', fixtures.data?.length, 'fixtures');
  }

  // Test 7: Current gameweek fixtures
  if (bootstrap.data) {
    const currentGW = bootstrap.data.events.find(event => event.is_current)?.id;
    if (currentGW) {
      console.log(`\n7️⃣ Testing gameweek ${currentGW} fixtures...`);
      const gwFixtures = await fplApiClient.getGameweekFixtures(currentGW);
      if (gwFixtures.error) {
        console.log('❌ GW fixtures failed:', gwFixtures.error);
      } else {
        console.log('✅ GW fixtures success - got', gwFixtures.data?.length, 'fixtures');
      }
    }
  }

  console.log('\n🏁 Endpoint testing complete!');
}

// Rate limiter specific tests
async function testRateLimiter() {
  console.log('\n🚦 Testing Rate Limiter...\n');

  const { fplRateLimiter } = await import('./rate-limiter');

  console.log('1️⃣ Testing rate limit check...');
  for (let i = 1; i <= 12; i++) {
    const allowed = await fplRateLimiter.checkLimit('test');
    const remaining = fplRateLimiter.getRemainingRequests('test');
    console.log(`Request ${i}: ${allowed ? '✅' : '❌'} (${remaining} remaining)`);
    
    if (i === 10) {
      console.log('2️⃣ Testing rate limit exceeded...');
    }
    
    if (!allowed) {
      console.log('3️⃣ Testing wait functionality...');
      break;
    }
  }

  console.log('4️⃣ Resetting rate limiter...');
  fplRateLimiter.reset('test');
  const remainingAfterReset = fplRateLimiter.getRemainingRequests('test');
  console.log(`✅ Reset complete (${remainingAfterReset} remaining)`);
}

// Export test functions
export { testAllEndpoints, testRateLimiter };

// Run tests if this file is executed directly
if (require.main === module) {
  testAllEndpoints().then(() => {
    return testRateLimiter();
  }).catch(console.error);
}