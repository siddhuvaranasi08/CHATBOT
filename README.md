# ChatFlow - Real-Time Chat Application

sandbox deplyment link : https://xhvq8t-8080.csb.app/

A modern, feature-rich real-time chat application built with HTML, CSS, JavaScript, and WebSocket technology. This project demonstrates advanced web development skills with an impressive UI/UX design.

![ChatFlow](https://img.shields.io/badge/Status-Production%20Ready-success)
![Version](https://img.shields.io/badge/Version-1.0.0-blue)
![License](https://img.shields.io/badge/License-MIT-green)

## 🌟 Features

### Core Functionality
- ✅ **Real-Time Communication** - Instant message delivery using WebSocket
- ✅ **User Authentication** - Unique username validation
- ✅ **Multiple Chat Rooms** - Create and join different chat rooms
- ✅ **Room Management** - Create custom rooms with descriptions
- ✅ **Online Users List** - See who's currently online
- ✅ **Message Timestamps** - Every message shows date and time
- ✅ **Typing Indicators** - See when others are typing
- ✅ **System Messages** - Notifications for user join/leave events

### Message Features
- ✅ **Text Formatting** - Bold, italic, and code formatting
- ✅ **Emoji Support** - Built-in emoji picker
- ✅ **Link Detection** - Automatic URL conversion to clickable links
- ✅ **Message History** - Persistent message storage per room
- ✅ **Auto-Scroll** - Smooth scrolling to latest messages
- ✅ **Date Dividers** - Messages grouped by date

### UI/UX Features
- ✅ **Modern Design** - Beautiful gradient-based interface
- ✅ **Smooth Animations** - Polished transitions and effects
- ✅ **Responsive Design** - Works on desktop, tablet, and mobile
- ✅ **Dark Theme** - Eye-friendly dark color scheme
- ✅ **Toast Notifications** - Non-intrusive status messages
- ✅ **Loading States** - Clear feedback for all actions
- ✅ **Accessibility** - Keyboard navigation support

## 📋 Project Requirements Met

This project fulfills all assignment requirements:

### User Interface ✓
- Intuitive and visually appealing design
- Chat room interface with room list, message area, and input field
- Fully responsive design for all screen sizes

### Real-Time Communication ✓
- WebSocket-based real-time messaging
- Room selection and message exchange
- No page refresh required

### User Authentication ✓
- Username selection before joining
- Username uniqueness validation
- Prevention of impersonation

### Chat Features ✓
- Text message sending in chat rooms
- Message author identification
- Timestamp for each message
- Text formatting (bold, italic, code, links)

### Room Management ✓
- Create new chat rooms
- Join existing rooms
- Display available rooms list
- Room selection interface

### User Experience ✓
- Smooth message scrolling
- New message notifications
- Empty message handling
- Edge case management

### Security ✓
- Input validation and sanitization
- XSS prevention through HTML escaping
- Secure WebSocket connections

## 🚀 Getting Started

### Prerequisites

Before running the application, ensure you have the following installed:

- **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)
- A modern web browser (Chrome, Firefox, Safari, or Edge)

### Installation

1. **Extract the project files** to a directory of your choice

2. **Open a terminal/command prompt** in the project directory

3. **Install dependencies:**
   ```bash
   npm install
   ```

### Running the Application

1. **Start the server:**
   ```bash
   npm start
   ```

   Or for development with auto-restart:
   ```bash
   npm run dev
   ```

2. **Open your browser** and navigate to:
   ```
   http://localhost:8080
   ```

3. **Enter a username** and start chatting!

### Server Information

- **HTTP Server:** `http://localhost:8080` - Serves the web application
- **WebSocket Server:** `ws://localhost:3000` - Handles real-time communication

## 📁 Project Structure

```
CHATBOT/
│
├── index.html          # Main HTML structure
├── styles.css          # Complete styling and animations
├── app.js              # Client-side JavaScript logic
├── server.js           # WebSocket server implementation
├── package.json        # Node.js dependencies
└── README.md          # This file
```

## 🎨 Design Highlights

### Color Scheme
- **Primary:** Indigo gradient (#6366f1 to #4f46e5)
- **Secondary:** Purple (#8b5cf6)
- **Background:** Dark slate (#0f172a to #1e293b)
- **Accent:** Pink (#ec4899)

### Typography
- **Font Family:** Inter (Google Fonts)
- **Weights:** 300, 400, 500, 600, 700

### Animations
- Smooth fade-in effects
- Slide-up transitions
- Typing indicator animation
- Message appearance animations
- Hover effects on interactive elements

## 💡 Usage Guide

### Creating an Account
1. Enter a unique username (3-20 characters)
2. Click "Join Chat"
3. You'll be automatically connected to the General room

### Joining Rooms
1. Click on any room in the sidebar
2. Start sending messages immediately
3. See other members in the "Online Users" section

### Creating a Room
1. Click the "+" button next to "Chat Rooms"
2. Enter a room name (3-30 characters)
3. Optionally add a description
4. Click "Create Room"

### Sending Messages
1. Type your message in the input field
2. Use formatting buttons for bold, italic, or code
3. Click the emoji button to add emojis
4. Press Enter or click Send

### Text Formatting
- **Bold:** `**text**` → **text**
- **Italic:** `*text*` → *text*
- **Code:** `` `code` `` → `code`
- **Links:** URLs are automatically converted to clickable links

## 🔧 Technical Details

### Technologies Used
- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Backend:** Node.js
- **WebSocket:** ws library
- **Icons:** Font Awesome 6.4.0
- **Fonts:** Google Fonts (Inter)

### Browser Compatibility
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### Features Implementation

#### WebSocket Communication
- Persistent bidirectional connection
- Automatic reconnection on disconnect
- Message queuing during reconnection
- Graceful error handling

#### Local Mode Fallback
If the WebSocket server is unavailable, the app runs in local mode:
- Messages stored in browser memory
- Single-user simulation
- All UI features remain functional

#### Security Measures
- HTML escaping to prevent XSS attacks
- Input validation on client and server
- Username uniqueness enforcement
- Message length limits

## 🐛 Troubleshooting

### Server Won't Start
- Ensure Node.js is installed: `node --version`
- Check if port 3000 or 8080 is already in use
- Run `npm install` to install dependencies

### Can't Connect to WebSocket
- Verify the server is running
- Check browser console for errors
- Ensure firewall isn't blocking connections
- The app will work in local mode as fallback

### Messages Not Appearing
- Check your internet connection
- Refresh the page
- Clear browser cache
- Check browser console for errors

## 📱 Mobile Support

The application is fully responsive and works on:
- Smartphones (iOS and Android)
- Tablets
- Desktop computers
- Different screen orientations

## 🔒 Security Considerations

- All user inputs are sanitized
- XSS protection through HTML escaping
- No sensitive data storage
- Secure WebSocket connections supported (WSS)

## 🚀 Future Enhancements

Potential features for future versions:
- Private messaging
- File sharing
- Voice/video calls
- Message reactions
- User profiles with avatars
- Message search functionality
- Push notifications
- Message editing and deletion
- User roles and permissions
- Room passwords

## 📄 License

This project is licensed under the MIT License - feel free to use it for learning or personal projects.

## 👨‍💻 Development

### Running in Development Mode
```bash
npm run dev
```

This uses nodemon to automatically restart the server when files change.

### Testing
1. Open multiple browser windows
2. Login with different usernames
3. Test messaging across windows
4. Verify real-time updates

## 📞 Support

If you encounter any issues:
1. Check the troubleshooting section
2. Review browser console for errors
3. Ensure all dependencies are installed
4. Verify Node.js version compatibility

## 🎓 Educational Value

This project demonstrates:
- Modern web development practices
- Real-time communication protocols
- Responsive design principles
- Client-server architecture
- State management
- Event-driven programming
- WebSocket technology
- Security best practices

## ✨ Credits

- **Font Awesome** - Icons
- **Google Fonts** - Inter font family
- **ws** - WebSocket library for Node.js

---

**Built with ❤️ for the Unified Mentor Internship Program**

*Project Difficulty: Hard*
*Technologies: HTML, CSS, JavaScript, WebSocket*
*Status: Production Ready*
