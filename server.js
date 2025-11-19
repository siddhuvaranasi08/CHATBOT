const WebSocket = require('ws');
const http = require('http');
const fs = require('fs');
const path = require('path');

// ========================================
// Server Configuration
// ========================================
const PORT = 3000;
const HTTP_PORT = 8080;

// ========================================
// Data Storage
// ========================================
const state = {
    users: new Map(), // username -> WebSocket
    rooms: new Map(), // roomId -> { name, description, members: Set }
    messages: new Map(), // roomId -> [messages]
    userRooms: new Map() // username -> Set of roomIds
};

// Initialize default rooms
const defaultRooms = [
    { id: 'general', name: 'General', description: 'General discussion' },
    { id: 'random', name: 'Random', description: 'Random topics' },
    { id: 'tech', name: 'Tech Talk', description: 'Technology discussions' }
];

defaultRooms.forEach(room => {
    state.rooms.set(room.id, {
        ...room,
        members: new Set()
    });
    state.messages.set(room.id, []);
});

// ========================================
// HTTP Server for Static Files
// ========================================
const httpServer = http.createServer((req, res) => {
    let filePath = '.' + req.url;
    if (filePath === './') {
        filePath = './index.html';
    }

    const extname = String(path.extname(filePath)).toLowerCase();
    const mimeTypes = {
        '.html': 'text/html',
        '.js': 'text/javascript',
        '.css': 'text/css',
        '.json': 'application/json',
        '.png': 'image/png',
        '.jpg': 'image/jpg',
        '.gif': 'image/gif',
        '.svg': 'image/svg+xml',
        '.ico': 'image/x-icon'
    };

    const contentType = mimeTypes[extname] || 'application/octet-stream';

    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code === 'ENOENT') {
                res.writeHead(404, { 'Content-Type': 'text/html' });
                res.end('<h1>404 - File Not Found</h1>', 'utf-8');
            } else {
                res.writeHead(500);
                res.end('Server Error: ' + error.code, 'utf-8');
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

httpServer.listen(HTTP_PORT, () => {
    console.log(`HTTP Server running at http://localhost:${HTTP_PORT}/`);
});

// ========================================
// WebSocket Server
// ========================================
const wss = new WebSocket.Server({ port: PORT });

console.log(`WebSocket Server running on port ${PORT}`);

wss.on('connection', (ws) => {
    console.log('New client connected');
    
    let username = null;
    
    ws.on('message', (message) => {
        try {
            const data = JSON.parse(message);
            handleMessage(ws, data, username);
            
            // Update username after auth
            if (data.type === 'auth') {
                username = data.username;
            }
        } catch (error) {
            console.error('Error parsing message:', error);
        }
    });
    
    ws.on('close', () => {
        if (username) {
            handleDisconnect(username);
        }
        console.log('Client disconnected');
    });
    
    ws.on('error', (error) => {
        console.error('WebSocket error:', error);
    });
});

// ========================================
// Message Handlers
// ========================================
function handleMessage(ws, data, username) {
    switch (data.type) {
        case 'auth':
            handleAuth(ws, data.username);
            break;
            
        case 'create_room':
            handleCreateRoom(ws, data.room, username);
            break;
            
        case 'join_room':
            handleJoinRoom(ws, data.roomId, username);
            break;
            
        case 'message':
            handleChatMessage(ws, data, username);
            break;
            
        case 'typing':
            handleTyping(data, username);
            break;
            
        case 'stop_typing':
            handleStopTyping(data, username);
            break;
            
        default:
            console.log('Unknown message type:', data.type);
    }
}

function handleAuth(ws, username) {
    // Check if username is already taken
    if (state.users.has(username)) {
        ws.send(JSON.stringify({
            type: 'auth_error',
            message: 'Username already taken'
        }));
        return;
    }
    
    // Register user
    state.users.set(username, ws);
    state.userRooms.set(username, new Set());
    
    // Send success
    ws.send(JSON.stringify({
        type: 'auth_success',
        username: username
    }));
    
    // Send rooms list
    sendRoomsList(ws);
    
    // Broadcast updated users list
    broadcastUsersList();
    
    console.log(`User authenticated: ${username}`);
}

function handleCreateRoom(ws, room, username) {
    if (!username || !state.users.has(username)) {
        return;
    }
    
    // Create room
    state.rooms.set(room.id, {
        ...room,
        members: new Set()
    });
    state.messages.set(room.id, []);
    
    // Notify creator
    ws.send(JSON.stringify({
        type: 'room_created',
        room: room
    }));
    
    // Broadcast to all users
    broadcastRoomsList();
    
    console.log(`Room created: ${room.name} by ${username}`);
}

function handleJoinRoom(ws, roomId, username) {
    if (!username || !state.users.has(username)) {
        return;
    }
    
    const room = state.rooms.get(roomId);
    if (!room) {
        return;
    }
    
    // Add user to room
    room.members.add(username);
    state.userRooms.get(username).add(roomId);
    
    // Get room messages
    const messages = state.messages.get(roomId) || [];
    
    // Send room data to user
    ws.send(JSON.stringify({
        type: 'room_joined',
        roomId: roomId,
        roomName: room.name,
        members: room.members.size,
        messages: messages.slice(-50) // Send last 50 messages
    }));
    
    // Broadcast system message
    broadcastToRoom(roomId, {
        type: 'system_message',
        roomId: roomId,
        message: `${username} joined the room`
    }, username);
    
    // Update room member counts
    broadcastRoomsList();
    
    console.log(`${username} joined room: ${room.name}`);
}

function handleChatMessage(ws, data, username) {
    if (!username || !state.users.has(username)) {
        return;
    }
    
    const room = state.rooms.get(data.roomId);
    if (!room || !room.members.has(username)) {
        return;
    }
    
    // Store message
    const message = {
        type: 'message',
        roomId: data.roomId,
        username: username,
        text: data.text,
        timestamp: Date.now()
    };
    
    const messages = state.messages.get(data.roomId);
    messages.push(message);
    
    // Keep only last 1000 messages per room
    if (messages.length > 1000) {
        messages.shift();
    }
    
    // Broadcast to all room members
    broadcastToRoom(data.roomId, message);
    
    console.log(`Message in ${room.name} from ${username}: ${data.text.substring(0, 50)}`);
}

function handleTyping(data, username) {
    if (!username) return;
    
    broadcastToRoom(data.roomId, {
        type: 'user_typing',
        roomId: data.roomId,
        username: username
    }, username);
}

function handleStopTyping(data, username) {
    if (!username) return;
    
    broadcastToRoom(data.roomId, {
        type: 'user_stop_typing',
        roomId: data.roomId,
        username: username
    }, username);
}

function handleDisconnect(username) {
    // Remove user from all rooms
    const userRooms = state.userRooms.get(username);
    if (userRooms) {
        userRooms.forEach(roomId => {
            const room = state.rooms.get(roomId);
            if (room) {
                room.members.delete(username);
                
                // Broadcast system message
                broadcastToRoom(roomId, {
                    type: 'system_message',
                    roomId: roomId,
                    message: `${username} left the room`
                });
            }
        });
    }
    
    // Remove user
    state.users.delete(username);
    state.userRooms.delete(username);
    
    // Broadcast updated lists
    broadcastUsersList();
    broadcastRoomsList();
    
    console.log(`User disconnected: ${username}`);
}

// ========================================
// Broadcast Functions
// ========================================
function broadcastToRoom(roomId, message, excludeUsername = null) {
    const room = state.rooms.get(roomId);
    if (!room) return;
    
    const messageStr = JSON.stringify(message);
    
    room.members.forEach(memberUsername => {
        if (memberUsername !== excludeUsername) {
            const ws = state.users.get(memberUsername);
            if (ws && ws.readyState === WebSocket.OPEN) {
                ws.send(messageStr);
            }
        }
    });
}

function broadcastUsersList() {
    const usersList = Array.from(state.users.keys());
    const message = JSON.stringify({
        type: 'users_list',
        users: usersList
    });
    
    state.users.forEach((ws) => {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(message);
        }
    });
}

function broadcastRoomsList() {
    const roomsList = Array.from(state.rooms.entries()).map(([id, room]) => ({
        id: id,
        name: room.name,
        description: room.description,
        members: room.members.size
    }));
    
    const message = JSON.stringify({
        type: 'rooms_list',
        rooms: roomsList
    });
    
    state.users.forEach((ws) => {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(message);
        }
    });
}

function sendRoomsList(ws) {
    const roomsList = Array.from(state.rooms.entries()).map(([id, room]) => ({
        id: id,
        name: room.name,
        description: room.description,
        members: room.members.size
    }));
    
    ws.send(JSON.stringify({
        type: 'rooms_list',
        rooms: roomsList
    }));
}

// ========================================
// Graceful Shutdown
// ========================================
process.on('SIGINT', () => {
    console.log('\nShutting down gracefully...');
    
    // Close all WebSocket connections
    wss.clients.forEach((ws) => {
        ws.close();
    });
    
    // Close servers
    wss.close(() => {
        console.log('WebSocket server closed');
    });
    
    httpServer.close(() => {
        console.log('HTTP server closed');
        process.exit(0);
    });
});

console.log('\n========================================');
console.log('ChatFlow Server Started');
console.log('========================================');
console.log(`HTTP Server: http://localhost:${HTTP_PORT}`);
console.log(`WebSocket Server: ws://localhost:${PORT}`);
console.log('========================================\n');
