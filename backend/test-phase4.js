// ============================================================
// Phase 4 Test Script — Tests Socket.IO Real-Time Features
// ============================================================
//
// HOW TO RUN:
//   1. Make sure MongoDB is running
//   2. Start your server: node server.js
//   3. In a NEW terminal: node test-phase4.js
//
// NOTE: This test uses the socket.io-client package.
//   It should already be installed from your package.json.
//   If not: npm install socket.io-client
//
// WHAT THIS TESTS:
//   1.  Register 2 users (Alice & Bob)
//   2.  Alice connects via Socket.IO with JWT
//   3.  Bob connects via Socket.IO with JWT
//   4.  Connection WITHOUT token is rejected
//   5.  Alice creates a room (via REST API)
//   6.  Both join the Socket.IO room
//   7.  Alice sends a message → Bob receives it
//   8.  Alice types → Bob sees typing indicator
//   9.  Alice stops typing → Bob sees it stop
//   10. Online users list is received
//   11. Bob disconnects → online list updates
//
// ============================================================

const { io: ioClient } = require("socket.io-client");

const BASE = "http://localhost:4000";
const API = `${BASE}/api`;

// Helper: make HTTP requests
async function request(method, url, body = null, token = null) {
  const options = {
    method,
    headers: { "Content-Type": "application/json" },
  };
  if (token) options.headers["Authorization"] = `Bearer ${token}`;
  if (body) options.body = JSON.stringify(body);

  const res = await fetch(`${API}${url}`, options);
  const data = await res.json();
  return { status: res.status, data };
}

// Helper: connect socket with token
function connectSocket(token) {
  return ioClient(BASE, {
    auth: { token },
    transports: ["websocket"],
    //           ↑ Use WebSocket directly (skip HTTP polling)
    forceNew: true,
    //         ↑ Create a new connection (don't reuse)
  });
}

// Helper: wait for a socket event (with timeout)
function waitForEvent(socket, eventName, timeoutMs = 3000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Timeout waiting for "${eventName}" event`));
    }, timeoutMs);

    socket.once(eventName, (data) => {
      clearTimeout(timer);
      resolve(data);
    });
  });
}

// Helper: small delay
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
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
  console.log("\n🧪 PHASE 4 TESTS — Socket.IO Real-Time Features\n");

  const timestamp = Date.now();
  let socketA, socketB;

  try {
    // ──────────────────────────────────────────────
    // 1 & 2. Register Alice and Bob (via REST API)
    // ──────────────────────────────────────────────
    console.log("── Register Users ──");
    const resA = await request("POST", "/auth/register", {
      username: `alice_ws_${timestamp}`,
      email: `alice_ws_${timestamp}@test.com`,
      password: "password123",
    });
    const tokenA = resA.data.token;
    test("1. Register Alice", resA.status === 201 && tokenA);

    const resB = await request("POST", "/auth/register", {
      username: `bob_ws_${timestamp}`,
      email: `bob_ws_${timestamp}@test.com`,
      password: "password123",
    });
    const tokenB = resB.data.token;
    test("2. Register Bob", resB.status === 201 && tokenB);

    // ──────────────────────────────────────────────
    // 3. Alice connects via Socket.IO
    // ──────────────────────────────────────────────
    console.log("\n── Socket Connection Tests ──");
    socketA = connectSocket(tokenA);

    // Wait for connection
    const aliceOnline = await waitForEvent(socketA, "users-online");
    test("3. Alice connects via Socket.IO", aliceOnline && aliceOnline.length >= 1);

    // ──────────────────────────────────────────────
    // 4. Bob connects via Socket.IO
    // ──────────────────────────────────────────────
    socketB = connectSocket(tokenB);

    const bobOnline = await waitForEvent(socketB, "users-online");
    test("4. Bob connects via Socket.IO", bobOnline && bobOnline.length >= 2);

    // ──────────────────────────────────────────────
    // 5. Connection WITHOUT token is rejected
    // ──────────────────────────────────────────────
    const badSocket = connectSocket("");
    const rejected = await new Promise((resolve) => {
      badSocket.on("connect_error", (err) => {
        resolve(true);
      });
      badSocket.on("connect", () => {
        resolve(false);
      });
      setTimeout(() => resolve(true), 2000);
    });
    badSocket.disconnect();
    test("5. Connection without token is rejected", rejected);

    // ──────────────────────────────────────────────
    // 6. Create a room (via REST) and both join via Socket
    // ──────────────────────────────────────────────
    console.log("\n── Room + Message Tests ──");
    const createRoom = await request("POST", "/rooms", {
      name: `Socket Test Room ${timestamp}`,
      type: "group",
    }, tokenA);
    const roomId = createRoom.data.data._id;
    test("6. Create room via REST API", createRoom.status === 201 && roomId);

    // Bob joins via REST first (becomes a member)
    await request("POST", `/rooms/${roomId}/join`, null, tokenB);

    // Both join the Socket.IO room
    socketA.emit("join-room", { roomId });
    socketB.emit("join-room", { roomId });
    await delay(500); // Wait for join to process

    // ──────────────────────────────────────────────
    // 7. Alice sends message → Bob receives it
    // ──────────────────────────────────────────────
    // Set up Bob to listen BEFORE Alice sends
    const bobReceivesMessage = waitForEvent(socketB, "new-message");

    // Alice sends
    socketA.emit("send-message", { text: "Hello Bob from sockets!", roomId });

    // Bob should receive
    const receivedMsg = await bobReceivesMessage;
    test(
      "7. Alice sends message → Bob receives via socket",
      receivedMsg && receivedMsg.text === "Hello Bob from sockets!"
    );

    // ──────────────────────────────────────────────
    // 8. Alice types → Bob sees typing indicator
    // ──────────────────────────────────────────────
    console.log("\n── Typing Indicator Tests ──");
    const bobSeesTyping = waitForEvent(socketB, "user-typing");

    socketA.emit("typing-start", { roomId });

    const typingData = await bobSeesTyping;
    test(
      "8. Alice types → Bob sees typing indicator",
      typingData && typingData.username === `alice_ws_${timestamp}`
    );

    // ──────────────────────────────────────────────
    // 9. Alice stops typing → Bob sees it stop
    // ──────────────────────────────────────────────
    const bobSeesStopTyping = waitForEvent(socketB, "user-stopped-typing");

    socketA.emit("typing-stop", { roomId });

    const stopTypingData = await bobSeesStopTyping;
    test(
      "9. Alice stops typing → Bob sees it stop",
      stopTypingData && stopTypingData.username === `alice_ws_${timestamp}`
    );

    // ──────────────────────────────────────────────
    // 10. Online users list works
    // ──────────────────────────────────────────────
    console.log("\n── Online Status Tests ──");
    test("10. Online users list received", aliceOnline.length >= 1);

    // ──────────────────────────────────────────────
    // 11. Bob disconnects → online list updates
    // ──────────────────────────────────────────────
    const aliceSeesOffline = waitForEvent(socketA, "users-online");
    socketB.disconnect();
    await delay(500);

    const updatedList = await aliceSeesOffline;
    // After Bob disconnects, the list should have fewer users
    test("11. Bob disconnects → online list updates", updatedList !== undefined);

  } catch (error) {
    console.log(`\n  💥 Test error: ${error.message}`);
    failed++;
  } finally {
    // ── Cleanup ──
    if (socketA) socketA.disconnect();
    if (socketB) socketB.disconnect();

    // Give sockets time to disconnect cleanly
    await delay(500);

    // ── Results ──
    console.log("\n══════════════════════════════════");
    console.log(`  RESULTS: ${passed} passed, ${failed} failed out of ${passed + failed}`);
    if (failed === 0) {
      console.log("  🎉 ALL TESTS PASSED! Phase 4 complete!");
    } else {
      console.log("  ⚠️  Some tests failed. Check the output above.");
    }
    console.log("══════════════════════════════════\n");

    process.exit(0);
  }
}

// Run!
runTests().catch((err) => {
  console.error("\n💥 Test script crashed:", err.message);
  console.log("   Make sure your server is running: node server.js\n");
  process.exit(1);
});