# Quick Start Guide

## 🚀 Get Started in 3 Steps

### Step 1: Install Dependencies
Open your terminal in the project folder and run:
```bash
npm install
```

### Step 2: Start the Server
```bash
npm start
```

### Step 3: Open Your Browser
Navigate to: **http://localhost:8080**

---

## 🎯 First Time Setup

1. **Check Node.js Installation**
   ```bash
   node --version
   ```
   If not installed, download from: https://nodejs.org/

2. **Navigate to Project Directory**
   ```bash
   cd path/to/CHATBOT
   ```

3. **Install Dependencies**
   ```bash
   npm install
   ```

4. **Start the Application**
   ```bash
   npm start
   ```

5. **Access the Application**
   - Open browser: http://localhost:8080
   - Enter a username
   - Start chatting!

---

## 📝 Testing the Application

### Test Real-Time Features:
1. Open **two browser windows** side by side
2. Login with **different usernames** in each window
3. Join the **same room** in both windows
4. Send messages and watch them appear **instantly**
5. Try the **typing indicator** by typing in one window

### Test Features:
- ✅ Create a new room
- ✅ Send formatted messages (**bold**, *italic*, `code`)
- ✅ Add emojis using the emoji picker
- ✅ Check online users list
- ✅ Switch between different rooms

---

## 🔧 Common Commands

| Command | Description |
|---------|-------------|
| `npm install` | Install dependencies |
| `npm start` | Start the server |
| `npm run dev` | Start with auto-reload (development) |
| `Ctrl + C` | Stop the server |

---

## ⚠️ Troubleshooting

### Port Already in Use?
If you see "port already in use" error:

**Windows:**
```powershell
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**Mac/Linux:**
```bash
lsof -ti:3000 | xargs kill -9
```

### Dependencies Not Installing?
Try clearing npm cache:
```bash
npm cache clean --force
npm install
```

### Browser Can't Connect?
1. Check if server is running (look for "Server Started" message)
2. Verify URL: http://localhost:8080
3. Try a different browser
4. Check firewall settings

---

## 🌟 Features to Try

1. **Text Formatting**
   - Type `**bold**` for **bold** text
   - Type `*italic*` for *italic* text
   - Type `` `code` `` for `code` text

2. **Emoji Picker**
   - Click the smile icon in the formatting toolbar
   - Select any emoji to add to your message

3. **Room Management**
   - Click the "+" button to create a new room
   - Click any room to join it
   - See member count for each room

4. **Online Users**
   - View all online users in the sidebar
   - See real-time updates when users join/leave

---

## 📱 Mobile Testing

To test on mobile devices:
1. Find your computer's local IP address
2. Start the server
3. On mobile, navigate to: `http://YOUR_IP:8080`
4. Make sure both devices are on the same network

---

## 💡 Tips

- **Multiple Users**: Open multiple browser windows to simulate different users
- **Incognito Mode**: Use incognito/private windows for testing different accounts
- **Developer Tools**: Press F12 to see console logs and debug
- **Auto-Reconnect**: The app automatically reconnects if connection is lost

---

## 🎓 For Submission

When submitting your project:

1. **Compress the folder** (ZIP format)
2. **Include all files**:
   - index.html
   - styles.css
   - app.js
   - server.js
   - package.json
   - README.md
   - This QUICK_START.md

3. **Exclude**:
   - node_modules folder (will be installed via npm install)

4. **Test before submission**:
   - Fresh install: Delete node_modules, run npm install
   - Start server: npm start
   - Test all features
   - Check on different browsers

---

## ✅ Checklist Before Submission

- [ ] All files are included
- [ ] README.md has clear instructions
- [ ] Application runs without errors
- [ ] Tested on multiple browsers
- [ ] Real-time features work correctly
- [ ] UI is responsive on different screen sizes
- [ ] No console errors
- [ ] All features from requirements are implemented

---

**Need Help?** Check the full README.md for detailed documentation.

**Happy Chatting! 💬**
