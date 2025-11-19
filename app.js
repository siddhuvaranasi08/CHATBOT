// App state management
let currentUser = null;
let currentRoom = null;
let rooms = [];
let users = [];
let messages = {};
let ws = null;
let typingTimeout = null;
let isTyping = false;

// DOM elements - will be initialized after page loads
let loginScreen, chatScreen, loginForm, usernameInput, currentUsername;
let logoutBtn, createRoomBtn, createRoomModal, createRoomForm;
let closeCreateRoomModal, cancelCreateRoom, roomList, userList;
let onlineCount, messagesContainer, messageForm, messageInput;
let sendBtn, currentRoomName, roomMemberCount, typingIndicator;
let toast, toastMessage, toggleSidebar, emojiPicker;

// WebSocket connection setup
function connectWebSocket() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.hostname}:3000`;
    
    ws = new WebSocket(wsUrl);
    
    ws.onopen = () => {
        console.log('Connected to server');
        showToast('Connected to server', 'success');
        
        sendMessage({
            type: 'auth',
            username: currentUser
        });
    };
    
    ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        handleMessage(data);
    };
    
    ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        showToast('Connection error', 'error');
    };
    
    ws.onclose = () => {
        console.log('Disconnected from server');
        showToast('Disconnected from server', 'warning');
        
        // try reconnecting after 3 seconds
        setTimeout(() => {
            if (currentUser) {
                connectWebSocket();
            }
        }, 3000);
    };
}

function sendMessage(data) {
    if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(data));
    }
}

// Handle incoming WebSocket messages
function handleMessage(data) {
    switch (data.type) {
        case 'auth_success':
            console.log('Auth successful');
            break;
            
        case 'auth_error':
            showToast(data.message, 'error');
            logout();
            break;
            
        case 'rooms_list':
            rooms = data.rooms;
            renderRooms();
            break;
            
        case 'room_created':
            rooms.push(data.room);
            renderRooms();
            showToast(`Room "${data.room.name}" created`, 'success');
            joinRoom(data.room.id);
            break;
            
        case 'room_joined':
            currentRoom = data.roomId;
            messages[data.roomId] = data.messages || [];
            renderMessages();
            updateRoomHeader(data.roomName, data.members);
            break;
            
        case 'message':
            if (!messages[data.roomId]) {
                messages[data.roomId] = [];
            }
            messages[data.roomId].push(data);
            if (data.roomId === currentRoom) {
                addMessageToUI(data);
            }
            break;
            
        case 'users_list':
            users = data.users;
            renderUsers();
            break;
            
        case 'user_typing':
            if (data.roomId === currentRoom && data.username !== currentUser) {
                showTypingIndicator(data.username);
            }
            break;
            
        case 'user_stop_typing':
            if (data.roomId === currentRoom) {
                hideTypingIndicator();
            }
            break;
            
        case 'system_message':
            if (data.roomId === currentRoom) {
                addSystemMessage(data.message);
            }
            break;
    }
}

// Initialize app after DOM loads
function initializeApp() {
    // Get all DOM elements
    loginScreen = document.getElementById('loginScreen');
    chatScreen = document.getElementById('chatScreen');
    loginForm = document.getElementById('loginForm');
    usernameInput = document.getElementById('username');
    currentUsername = document.getElementById('currentUsername');
    logoutBtn = document.getElementById('logoutBtn');
    createRoomBtn = document.getElementById('createRoomBtn');
    createRoomModal = document.getElementById('createRoomModal');
    createRoomForm = document.getElementById('createRoomForm');
    closeCreateRoomModal = document.getElementById('closeCreateRoomModal');
    cancelCreateRoom = document.getElementById('cancelCreateRoom');
    roomList = document.getElementById('roomList');
    userList = document.getElementById('userList');
    onlineCount = document.getElementById('onlineCount');
    messagesContainer = document.getElementById('messagesContainer');
    messageForm = document.getElementById('messageForm');
    messageInput = document.getElementById('messageInput');
    sendBtn = document.getElementById('sendBtn');
    currentRoomName = document.getElementById('currentRoomName');
    roomMemberCount = document.getElementById('roomMemberCount');
    typingIndicator = document.getElementById('typingIndicator');
    toast = document.getElementById('toast');
    toastMessage = document.getElementById('toastMessage');
    toggleSidebar = document.getElementById('toggleSidebar');
    emojiPicker = document.getElementById('emojiPicker');
    
    // Setup event listeners
    setupEventListeners();
}

function setupEventListeners() {
    // Login form handler
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = usernameInput.value.trim();
        
        if (username.length < 3 || username.length > 20) {
            showToast('Username must be 3-20 characters', 'error');
            return;
        }
        
        currentUser = username;
        currentUsername.textContent = username;
        
        loginScreen.classList.remove('active');
        chatScreen.classList.add('active');
        
        connectWebSocket();
        initializeDefaultRooms();
    });

    logoutBtn.addEventListener('click', logout);
    
    // Room management buttons
    createRoomBtn.addEventListener('click', () => {
        createRoomModal.classList.add('active');
    });

    closeCreateRoomModal.addEventListener('click', () => {
        createRoomModal.classList.remove('active');
    });

    cancelCreateRoom.addEventListener('click', () => {
        createRoomModal.classList.remove('active');
    });

    createRoomForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const roomName = document.getElementById('roomName').value.trim();
        const roomDescription = document.getElementById('roomDescription').value.trim();
        
        if (roomName.length < 3) {
            showToast('Room name must be at least 3 characters', 'error');
            return;
        }
        
        const newRoom = {
            id: generateId(),
            name: roomName,
            description: roomDescription || 'No description',
            members: 0
        };
        
        sendMessage({
            type: 'create_room',
            room: newRoom
        });
        
        createRoomModal.classList.remove('active');
        createRoomForm.reset();
    });
    
    // Message form
    messageForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const messageText = messageInput.value.trim();
        
        if (!messageText || !currentRoom) {
            return;
        }
        
        const message = {
            type: 'message',
            roomId: currentRoom,
            username: currentUser,
            text: messageText,
            timestamp: Date.now()
        };
        
        sendMessage(message);
        
        messageInput.value = '';
        messageInput.style.height = 'auto';
        sendBtn.disabled = true;
        
        sendStopTyping();
    });

    messageInput.addEventListener('input', () => {
        sendBtn.disabled = !messageInput.value.trim();
        
        // auto resize textarea
        messageInput.style.height = 'auto';
        messageInput.style.height = messageInput.scrollHeight + 'px';
        
        if (!isTyping && currentRoom) {
            isTyping = true;
            sendMessage({
                type: 'typing',
                roomId: currentRoom,
                username: currentUser
            });
        }
        
        clearTimeout(typingTimeout);
        
        typingTimeout = setTimeout(() => {
            sendStopTyping();
        }, 2000);
    });
    
    // Formatting toolbar buttons
    document.querySelectorAll('.format-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const format = btn.dataset.format;
            
            if (format === 'emoji') {
                toggleEmojiPicker();
                return;
            }
            
            const textarea = messageInput;
            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            const selectedText = textarea.value.substring(start, end);
            
            let formattedText = '';
            
            switch (format) {
                case 'bold':
                    formattedText = `**${selectedText || 'bold text'}**`;
                    break;
                case 'italic':
                    formattedText = `*${selectedText || 'italic text'}*`;
                    break;
                case 'code':
                    formattedText = `\`${selectedText || 'code'}\``;
                    break;
            }
            
            textarea.value = textarea.value.substring(0, start) + formattedText + textarea.value.substring(end);
            textarea.focus();
            
            const newPos = start + formattedText.length;
            textarea.setSelectionRange(newPos, newPos);
            
            textarea.dispatchEvent(new Event('input'));
        });
    });
    
    // Emoji picker
    emojiPicker.addEventListener('click', (e) => {
        if (e.target.textContent.trim()) {
            const emoji = e.target.textContent.trim();
            messageInput.value += emoji;
            messageInput.focus();
            messageInput.dispatchEvent(new Event('input'));
            toggleEmojiPicker();
        }
    });

    // close emoji picker when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.emoji-picker') && !e.target.closest('[data-format="emoji"]')) {
            emojiPicker.classList.remove('active');
        }
    });
    
    // Sidebar toggle
    toggleSidebar.addEventListener('click', () => {
        document.querySelector('.sidebar').classList.toggle('active');
    });
}

function logout() {
    if (ws) {
        ws.close();
    }
    
    currentUser = null;
    currentRoom = null;
    rooms = [];
    users = [];
    messages = {};
    
    loginScreen.classList.add('active');
    chatScreen.classList.remove('active');
    usernameInput.value = '';
    messagesContainer.innerHTML = '<div class="welcome-message"><i class="fas fa-comments"></i><h3>Welcome to ChatFlow!</h3><p>Select a room from the sidebar or create a new one to start chatting.</p></div>';
}

// Setup default rooms
function initializeDefaultRooms() {
    const defaultRooms = [
        { id: 'general', name: 'General', description: 'General discussion', members: 0 },
        { id: 'random', name: 'Random', description: 'Random topics', members: 0 },
        { id: 'tech', name: 'Tech Talk', description: 'Technology discussions', members: 0 }
    ];
    
    rooms = defaultRooms;
    renderRooms();
    
    setTimeout(() => joinRoom('general'), 500);
}

function renderRooms() {
    roomList.innerHTML = '';
    
    rooms.forEach(room => {
        const roomElement = document.createElement('div');
        roomElement.className = 'room-item';
        if (room.id === currentRoom) {
            roomElement.classList.add('active');
        }
        
        roomElement.innerHTML = `
            <div class="room-name">
                <i class="fas fa-hashtag"></i>
                ${escapeHtml(room.name)}
            </div>
            <div class="room-description">${escapeHtml(room.description)}</div>
            <div class="room-meta">
                <span><i class="fas fa-users"></i> ${room.members || 0} members</span>
            </div>
        `;
        
        roomElement.addEventListener('click', () => joinRoom(room.id));
        roomList.appendChild(roomElement);
    });
}

function joinRoom(roomId) {
    currentRoom = roomId;
    
    sendMessage({
        type: 'join_room',
        roomId: roomId
    });
    
    renderRooms();
    
    messagesContainer.innerHTML = '<div class="welcome-message"><i class="fas fa-spinner fa-spin"></i><h3>Loading messages...</h3></div>';
}

function updateRoomHeader(roomName, memberCount) {
    currentRoomName.textContent = roomName;
    roomMemberCount.textContent = `${memberCount} members`;
}

// Render online users list
function renderUsers() {
    userList.innerHTML = '';
    onlineCount.textContent = users.length;
    
    users.forEach(user => {
        const userElement = document.createElement('div');
        userElement.className = 'user-item';
        
        const initial = user.charAt(0).toUpperCase();
        
        userElement.innerHTML = `
            <div class="user-item-avatar">${initial}</div>
            <div class="user-item-name">${escapeHtml(user)}</div>
        `;
        
        userList.appendChild(userElement);
    });
}

function sendStopTyping() {
    if (isTyping && currentRoom) {
        isTyping = false;
        sendMessage({
            type: 'stop_typing',
            roomId: currentRoom,
            username: currentUser
        });
    }
}

function renderMessages() {
    messagesContainer.innerHTML = '';
    
    const roomMessages = messages[currentRoom] || [];
    
    if (roomMessages.length === 0) {
        messagesContainer.innerHTML = '<div class="welcome-message"><i class="fas fa-comments"></i><h3>No messages yet</h3><p>Be the first to send a message!</p></div>';
        return;
    }
    
    let lastDate = null;
    
    roomMessages.forEach(msg => {
        const messageDate = new Date(msg.timestamp).toDateString();
        
        if (messageDate !== lastDate) {
            addDateDivider(messageDate);
            lastDate = messageDate;
        }
        
        addMessageToUI(msg);
    });
    
    scrollToBottom();
}

function addMessageToUI(data) {
    const welcomeMsg = messagesContainer.querySelector('.welcome-message');
    if (welcomeMsg) {
        welcomeMsg.remove();
    }
    
    const messageElement = document.createElement('div');
    messageElement.className = 'message';
    
    if (data.username === currentUser) {
        messageElement.classList.add('own');
    }
    
    const initial = data.username.charAt(0).toUpperCase();
    const time = formatTime(data.timestamp);
    const formattedText = formatMessageText(data.text);
    
    messageElement.innerHTML = `
        <div class="message-avatar">${initial}</div>
        <div class="message-content">
            <div class="message-header">
                <span class="message-author">${escapeHtml(data.username)}</span>
                <span class="message-time">${time}</span>
            </div>
            <div class="message-bubble">
                <p class="message-text">${formattedText}</p>
            </div>
        </div>
    `;
    
    messagesContainer.appendChild(messageElement);
    scrollToBottom();
}

function addSystemMessage(text) {
    const messageElement = document.createElement('div');
    messageElement.className = 'system-message';
    messageElement.textContent = text;
    
    messagesContainer.appendChild(messageElement);
    scrollToBottom();
}

function addDateDivider(dateString) {
    const divider = document.createElement('div');
    divider.className = 'date-divider';
    
    const date = new Date(dateString);
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    
    let displayDate;
    if (dateString === today) {
        displayDate = 'Today';
    } else if (dateString === yesterday) {
        displayDate = 'Yesterday';
    } else {
        displayDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
    
    divider.innerHTML = `<span>${displayDate}</span>`;
    messagesContainer.appendChild(divider);
}

function formatMessageText(text) {
    let formatted = escapeHtml(text);
    
    // bold text
    formatted = formatted.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    
    // italic text
    formatted = formatted.replace(/\*(.+?)\*/g, '<em>$1</em>');
    
    // code blocks
    formatted = formatted.replace(/`(.+?)`/g, '<code>$1</code>');
    
    // clickable links
    formatted = formatted.replace(
        /(https?:\/\/[^\s]+)/g,
        '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>'
    );
    
    return formatted;
}

// Emoji picker toggle
function toggleEmojiPicker() {
    emojiPicker.classList.toggle('active');
}

// Typing indicator functions
function showTypingIndicator(username) {
    typingIndicator.querySelector('.typing-user').textContent = `${username} is typing`;
    typingIndicator.classList.add('active');
}

function hideTypingIndicator() {
    typingIndicator.classList.remove('active');
}

function scrollToBottom() {
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function showToast(message, type = 'success') {
    toastMessage.textContent = message;
    toast.className = 'toast ' + type;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Utility functions
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatTime(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

// Local mode fallback if server isn't running
let simulatedUsers = new Set();
let simulatedMessages = {};

function simulateWebSocket() {
    console.log('Running in local mode');
    
    setTimeout(() => {
        showToast('Running in local mode', 'warning');
        
        simulatedUsers.add(currentUser);
        users = Array.from(simulatedUsers);
        renderUsers();
        
        initializeDefaultRooms();
    }, 500);
}

const originalSendMessage = sendMessage;
sendMessage = function(data) {
    if (ws && ws.readyState === WebSocket.OPEN) {
        originalSendMessage(data);
    } else {
        handleLocalMessage(data);
    }
};

function handleLocalMessage(data) {
    switch (data.type) {
        case 'auth':
            simulatedUsers.add(data.username);
            users = Array.from(simulatedUsers);
            renderUsers();
            break;
            
        case 'create_room':
            rooms.push(data.room);
            renderRooms();
            showToast(`Room "${data.room.name}" created`, 'success');
            joinRoom(data.room.id);
            break;
            
        case 'join_room':
            if (!simulatedMessages[data.roomId]) {
                simulatedMessages[data.roomId] = [];
            }
            messages[data.roomId] = simulatedMessages[data.roomId];
            renderMessages();
            
            const room = rooms.find(r => r.id === data.roomId);
            if (room) {
                updateRoomHeader(room.name, simulatedUsers.size);
            }
            break;
            
        case 'message':
            if (!simulatedMessages[data.roomId]) {
                simulatedMessages[data.roomId] = [];
            }
            simulatedMessages[data.roomId].push(data);
            
            if (data.roomId === currentRoom) {
                addMessageToUI(data);
            }
            break;
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', initializeApp);
