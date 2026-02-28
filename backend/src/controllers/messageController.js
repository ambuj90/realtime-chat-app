// ============================================================
// controllers/messageController.js — Message Request Handlers
// ============================================================
//
// SAME PATTERN AS roomController.js:
//   1. Extract data from request
//   2. Call the service
//   3. Send the response
//   4. Catch errors → next(error)
//
// THIS FILE HANDLES:
//   - Send a message      (POST   /api/messages)
//   - Get room messages    (GET    /api/messages/:roomId)
//   - Edit a message       (PUT    /api/messages/:messageId)
//   - Delete a message     (DELETE /api/messages/:messageId)
//
// NOTE: In Phase 4 (Socket.IO), messages will ALSO be sent
// via sockets for real-time delivery. But the REST API stays
// as a backup and for fetching message history.
//
// ============================================================

const messageService = require("../services/messageService");

// ============================================================
// SEND MESSAGE
// ============================================================
// Route: POST /api/messages
// Body:  { text: "Hello!", roomId: "abc123" }
// Auth:  Required
//
// FLOW:
//   Frontend sends message → controller extracts text + roomId
//   → service checks membership + creates message
//   → controller sends back the created message

const sendMessage = async (req, res, next) => {
  try {
    // ─── Step 1: Extract data ───
    const { text, roomId } = req.body;
    const userId = req.user._id;

    // ─── Step 2: Call service ───
    const message = await messageService.sendMessage({
      text,
      roomId,
      userId,
    });

    // ─── Step 3: Send response ───
    res.status(201).json({
      //       ↑ 201 = Created (new message was created)
      success: true,
      data: message,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET MESSAGES FOR A ROOM (with pagination)
// ============================================================
// Route: GET /api/messages/:roomId?page=1&limit=50
// Auth:  Required
//
// WHAT IS req.query?
//   URL: GET /api/messages/abc123?page=2&limit=50
//
//   req.params = { roomId: "abc123" }     ← from the URL path
//   req.query  = { page: "2", limit: "50" }  ← from the ? part
//
//   Everything after ? in the URL becomes req.query.
//   Values are ALWAYS strings, so we convert to numbers.
//
// req.params vs req.query vs req.body:
//
//   ┌──────────────────────────────────────────────────────────────┐
//   │  SOURCE      │  COMES FROM          │  EXAMPLE              │
//   │──────────────│──────────────────────│──────────────────────  │
//   │  req.params  │  URL path /:param    │  /rooms/:roomId       │
//   │  req.query   │  URL ?key=value      │  ?page=2&limit=50     │
//   │  req.body    │  POST/PUT body data  │  { text: "Hello" }    │
//   └──────────────────────────────────────────────────────────────┘

const getMessages = async (req, res, next) => {
  try {
    // ─── Step 1: Extract data ───
    const { roomId } = req.params;
    const userId = req.user._id;

    // Convert query strings to numbers
    // parseInt("2") → 2
    // If not provided, use defaults: page=1, limit=50
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;

    // ─── Step 2: Call service ───
    const result = await messageService.getMessages({
      roomId,
      userId,
      page,
      limit,
    });

    // ─── Step 3: Send response ───
    // result contains { messages, pagination }
    res.status(200).json({
      success: true,
      data: result.messages,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// EDIT MESSAGE
// ============================================================
// Route: PUT /api/messages/:messageId
// Body:  { text: "Updated message text" }
// Auth:  Required
//
// WHY PUT AND NOT PATCH?
//   PUT = replace the entire resource
//   PATCH = update part of the resource
//
//   Technically PATCH is more correct here (we're only updating text),
//   but PUT is commonly used for simple updates like this.
//   Both work fine in practice.

const editMessage = async (req, res, next) => {
  try {
    // ─── Step 1: Extract data ───
    const { messageId } = req.params;
    //                      ↑ from URL: /api/messages/:messageId
    const { text } = req.body;
    const userId = req.user._id;

    // ─── Step 2: Call service ───
    const message = await messageService.editMessage({
      messageId,
      text,
      userId, // Service checks if this user owns the message
    });

    // ─── Step 3: Send response ───
    res.status(200).json({
      success: true,
      data: message,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// DELETE MESSAGE
// ============================================================
// Route: DELETE /api/messages/:messageId
// Auth:  Required
//
// HTTP DELETE doesn't usually need a request body.
// The messageId from the URL is enough.

const deleteMessage = async (req, res, next) => {
  try {
    // ─── Step 1: Extract data ───
    const { messageId } = req.params;
    const userId = req.user._id;

    // ─── Step 2: Call service ───
    const result = await messageService.deleteMessage({
      messageId,
      userId, // Service checks if this user owns the message
    });

    // ─── Step 3: Send response ───
    res.status(200).json({
      success: true,
      message: "Message deleted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// EXPORT
// ============================================================

module.exports = {
  sendMessage,
  getMessages,
  editMessage,
  deleteMessage,
};