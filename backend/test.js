// ============================================================
// test.js — Quick Test Script for Phase 2
// ============================================================
// Run this with: node test.js
// Make sure server.js is running in another terminal first!
// ============================================================

const BASE_URL = "http://localhost:4000/api/auth";

// Helper function to make requests
async function makeRequest(method, url, body = null, token = null) {
  const options = {
    method,
    headers: { "Content-Type": "application/json" },
  };

  if (body) options.body = JSON.stringify(body);
  if (token) options.headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(url, options);
  const data = await response.json();
  return { status: response.status, data };
}

// Run all tests
async function runTests() {
  console.log("\n🧪 Testing Phase 2 — Authentication\n");
  console.log("=".repeat(50));

  // ─── Test 1: Register ───
  console.log("\n📝 Test 1: Register a new user");
  try {
    const reg = await makeRequest("POST", `${BASE_URL}/register`, {
      username: "testuser",
      email: "test@gmail.com",
      password: "password123",
    });
    console.log(`   Status: ${reg.status}`);
    console.log(`   Success: ${reg.data.success}`);
    console.log(`   User: ${reg.data.user?.username}`);
    console.log(`   Token: ${reg.data.token ? reg.data.token.substring(0, 30) + "..." : "NONE"}`);

    if (reg.data.success) {
      console.log("   ✅ PASSED!");
    } else {
      console.log(`   ❌ FAILED: ${reg.data.message}`);
    }
  } catch (err) {
    console.log(`   ❌ ERROR: ${err.message}`);
  }

  // ─── Test 2: Register duplicate (should fail) ───
  console.log("\n📝 Test 2: Register same email again (should fail)");
  try {
    const dup = await makeRequest("POST", `${BASE_URL}/register`, {
      username: "testuser2",
      email: "test@gmail.com",
      password: "password123",
    });
    console.log(`   Status: ${dup.status}`);
    console.log(`   Message: ${dup.data.message}`);

    if (dup.status === 409) {
      console.log("   ✅ PASSED! (correctly rejected duplicate)");
    } else {
      console.log("   ❌ FAILED: should have been rejected");
    }
  } catch (err) {
    console.log(`   ❌ ERROR: ${err.message}`);
  }

  // ─── Test 3: Login ───
  console.log("\n🔑 Test 3: Login with correct credentials");
  let token = null;
  try {
    const login = await makeRequest("POST", `${BASE_URL}/login`, {
      email: "test@gmail.com",
      password: "password123",
    });
    console.log(`   Status: ${login.status}`);
    console.log(`   Success: ${login.data.success}`);
    console.log(`   User: ${login.data.user?.username}`);
    token = login.data.token;

    if (login.data.success) {
      console.log("   ✅ PASSED!");
    } else {
      console.log(`   ❌ FAILED: ${login.data.message}`);
    }
  } catch (err) {
    console.log(`   ❌ ERROR: ${err.message}`);
  }

  // ─── Test 4: Login with wrong password ───
  console.log("\n🔑 Test 4: Login with wrong password (should fail)");
  try {
    const bad = await makeRequest("POST", `${BASE_URL}/login`, {
      email: "test@gmail.com",
      password: "wrongpassword",
    });
    console.log(`   Status: ${bad.status}`);
    console.log(`   Message: ${bad.data.message}`);

    if (bad.status === 401) {
      console.log("   ✅ PASSED! (correctly rejected)");
    } else {
      console.log("   ❌ FAILED: should have been rejected");
    }
  } catch (err) {
    console.log(`   ❌ ERROR: ${err.message}`);
  }

  // ─── Test 5: Access /me WITHOUT token ───
  console.log("\n🔒 Test 5: Access /me without token (should fail)");
  try {
    const noAuth = await makeRequest("GET", `${BASE_URL}/me`);
    console.log(`   Status: ${noAuth.status}`);
    console.log(`   Message: ${noAuth.data.message}`);

    if (noAuth.status === 401) {
      console.log("   ✅ PASSED! (correctly blocked)");
    } else {
      console.log("   ❌ FAILED: should have been blocked");
    }
  } catch (err) {
    console.log(`   ❌ ERROR: ${err.message}`);
  }

  // ─── Test 6: Access /me WITH token ───
  console.log("\n🔓 Test 6: Access /me with valid token");
  try {
    if (!token) {
      console.log("   ⚠️  SKIPPED: No token from login test");
    } else {
      const me = await makeRequest("GET", `${BASE_URL}/me`, null, token);
      console.log(`   Status: ${me.status}`);
      console.log(`   User: ${me.data.user?.username} (${me.data.user?.email})`);

      if (me.data.success) {
        console.log("   ✅ PASSED!");
      } else {
        console.log(`   ❌ FAILED: ${me.data.message}`);
      }
    }
  } catch (err) {
    console.log(`   ❌ ERROR: ${err.message}`);
  }

  // ─── Summary ───
  console.log("\n" + "=".repeat(50));
  console.log("🏁 All tests completed!");
  console.log("   If all show ✅, Phase 2 is working perfectly!");
  console.log("\n💡 TIP: To start fresh, open mongosh and run:");
  console.log('   use realtime-chat');
  console.log('   db.users.deleteMany({})');
  console.log("   Then run this test again.\n");
}

runTests();