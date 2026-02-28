// ============================================================
// Phase 3 Test Script — Tests Rooms, Messages, User Profile
// ============================================================
//
// HOW TO RUN:
//   1. Make sure MongoDB is running (brew services start mongodb-community)
//   2. Start your server: node server.js
//   3. In a NEW terminal: node test-phase3.js
//
// WHAT THIS TESTS:
//   1.  Register User A (Alice)
//   2.  Register User B (Bob)
//   3.  Alice creates a room
//   4.  Alice gets her rooms
//   5.  Bob joins the room
//   6.  Alice sends a message
//   7.  Bob sends a message
//   8.  Get messages for the room (pagination)
//   9.  Alice edits her message
//   10. Bob tries to edit Alice's message (should FAIL)
//   11. Alice deletes her message
//   12. Get user profile
//   13. Update user profile
//   14. Get another user's profile (public)
//   15. Bob leaves the room
//
// ============================================================

const BASE = "http://localhost:4000/api";

// Helper: make HTTP requests
async function request(method, url, body = null, token = null) {
  const options = {
    method,
    headers: { "Content-Type": "application/json" },
  };

  if (token) {
    options.headers["Authorization"] = `Bearer ${token}`;
  }

  if (body) {
    options.body = JSON.stringify(body);
  }

  const res = await fetch(`${BASE}${url}`, options);
  const data = await res.json();
  return { status: res.status, data };
}

// Test runner
let passed = 0;
let failed = 0;

function test(name, condition) {
  if (condition) {
    console.log(`  ✅ ${name}`);
    passed++;
  } else {
    console.log(`  ❌ ${name}`);
    failed++;
  }
}

// ============================================================
// RUN ALL TESTS
// ============================================================

async function runTests() {
  console.log("\n🧪 PHASE 3 TESTS — Rooms, Messages, Users\n");

  // Generate unique usernames/emails for each test run
  const timestamp = Date.now();

  // ──────────────────────────────────────────────
  // 1. Register User A (Alice)
  // ──────────────────────────────────────────────
  console.log("── Register Users ──");
  const resA = await request("POST", "/auth/register", {
    username: `alice_${timestamp}`,
    email: `alice_${timestamp}@test.com`,
    password: "password123",
  });
  const tokenA = resA.data.token;
  const userA_id = resA.data.user.id;
  test("1. Register Alice", resA.status === 201 && tokenA);

  // ──────────────────────────────────────────────
  // 2. Register User B (Bob)
  // ──────────────────────────────────────────────
  const resB = await request("POST", "/auth/register", {
    username: `bob_${timestamp}`,
    email: `bob_${timestamp}@test.com`,
    password: "password123",
  });
  const tokenB = resB.data.token;
  const userB_id = resB.data.user.id;
  test("2. Register Bob", resB.status === 201 && tokenB);

  // ──────────────────────────────────────────────
  // 3. Alice creates a room
  // ──────────────────────────────────────────────
  console.log("\n── Room Tests ──");
  const createRoom = await request("POST", "/rooms", {
    name: `Test Room ${timestamp}`,
    type: "group",
  }, tokenA);
  const roomId = createRoom.data.data._id;
  test("3. Alice creates a room", createRoom.status === 201 && roomId);

  // ──────────────────────────────────────────────
  // 4. Alice gets her rooms
  // ──────────────────────────────────────────────
  const myRooms = await request("GET", "/rooms", null, tokenA);
  test("4. Alice gets her rooms", myRooms.status === 200 && myRooms.data.count >= 1);

  // ──────────────────────────────────────────────
  // 5. Bob joins the room
  // ──────────────────────────────────────────────
  const joinRoom = await request("POST", `/rooms/${roomId}/join`, null, tokenB);
  test("5. Bob joins the room", joinRoom.status === 200);

  // ──────────────────────────────────────────────
  // 6. Alice sends a message
  // ──────────────────────────────────────────────
  console.log("\n── Message Tests ──");
  const sendMsg1 = await request("POST", "/messages", {
    text: "Hello from Alice!",
    roomId: roomId,
  }, tokenA);
  const msgA_id = sendMsg1.data.data._id;
  test("6. Alice sends a message", sendMsg1.status === 201 && msgA_id);

  // ──────────────────────────────────────────────
  // 7. Bob sends a message
  // ──────────────────────────────────────────────
  const sendMsg2 = await request("POST", "/messages", {
    text: "Hey Alice! - Bob",
    roomId: roomId,
  }, tokenB);
  test("7. Bob sends a message", sendMsg2.status === 201);

  // ──────────────────────────────────────────────
  // 8. Get messages for the room
  // ──────────────────────────────────────────────
  const getMessages = await request("GET", `/messages/${roomId}?page=1&limit=50`, null, tokenA);
  test(
    "8. Get messages (pagination)",
    getMessages.status === 200 &&
    getMessages.data.data.length >= 2 &&
    getMessages.data.pagination.currentPage === 1
  );

  // ──────────────────────────────────────────────
  // 9. Alice edits her message
  // ──────────────────────────────────────────────
  const editMsg = await request("PUT", `/messages/${msgA_id}`, {
    text: "Hello from Alice! (edited)",
  }, tokenA);
  test(
    "9. Alice edits her message",
    editMsg.status === 200 && editMsg.data.data.edited === true
  );

  // ──────────────────────────────────────────────
  // 10. Bob tries to edit Alice's message (should FAIL)
  // ──────────────────────────────────────────────
  const editFail = await request("PUT", `/messages/${msgA_id}`, {
    text: "Hacked by Bob!",
  }, tokenB);
  test("10. Bob CANNOT edit Alice's message (403)", editFail.status === 403);

  // ──────────────────────────────────────────────
  // 11. Alice deletes her message
  // ──────────────────────────────────────────────
  const deleteMsg = await request("DELETE", `/messages/${msgA_id}`, null, tokenA);
  test("11. Alice deletes her message", deleteMsg.status === 200);

  // ──────────────────────────────────────────────
  // 12. Get user profile
  // ──────────────────────────────────────────────
  console.log("\n── User Profile Tests ──");
  const profile = await request("GET", "/users/profile", null, tokenA);
  test(
    "12. Get my profile",
    profile.status === 200 && profile.data.data.email === `alice_${timestamp}@test.com`
  );

  // ──────────────────────────────────────────────
  // 13. Update user profile
  // ──────────────────────────────────────────────
//   const updateProfile = await request("PUT", "/users/profile", {
//     status: "away",
//   }, tokenA);
//   test(
//     "13. Update my profile",
//     updateProfile.status === 200 && updateProfile.data.data.status === "away"
//   );

  // 13. Update user profile
  // ──────────────────────────────────────────────
  const updateProfile = await request("PUT", "/users/profile", {
    status: "online",
  }, tokenA);
  test(
    "13. Update my profile",
    updateProfile.status === 200 && updateProfile.data.data.status === "online"
  );

  // ──────────────────────────────────────────────
  // 14. Get another user's profile (public — no email)
  // ──────────────────────────────────────────────
  const publicProfile = await request("GET", `/users/${userB_id}`, null, tokenA);
  test(
    "14. Get Bob's public profile (no email)",
    publicProfile.status === 200 &&
    publicProfile.data.data.username === `bob_${timestamp}` &&
    !publicProfile.data.data.email  // email should NOT be included
  );

  // ──────────────────────────────────────────────
  // 15. Bob leaves the room
  // ──────────────────────────────────────────────
  console.log("\n── Room Leave Test ──");
  const leaveRoom = await request("POST", `/rooms/${roomId}/leave`, null, tokenB);
  test("15. Bob leaves the room", leaveRoom.status === 200);

  // ──────────────────────────────────────────────
  // RESULTS
  // ──────────────────────────────────────────────
  console.log("\n══════════════════════════════════");
  console.log(`  RESULTS: ${passed} passed, ${failed} failed out of ${passed + failed}`);
  if (failed === 0) {
    console.log("  🎉 ALL TESTS PASSED! Phase 3 complete!");
  } else {
    console.log("  ⚠️  Some tests failed. Check the output above.");
  }
  console.log("══════════════════════════════════\n");
}

// Run!
runTests().catch((err) => {
  console.error("\n💥 Test script crashed:", err.message);
  console.log("   Make sure your server is running: node server.js\n");
});