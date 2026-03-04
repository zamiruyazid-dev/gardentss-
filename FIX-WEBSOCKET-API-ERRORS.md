# 🔧 QUICK FIX: WebSocket & API Errors

## ❌ Problem
```
[vite] failed to connect to websocket
Failed to initialize SMS providers: SyntaxError: Unexpected token '<'
Auth check failed: SyntaxError: Unexpected token '<'
```

## ✅ Root Cause
**Backend server is NOT running!** The frontend is getting HTML error pages instead of JSON responses.

## 🚀 SOLUTION (30 seconds)

### Step 1: Start Backend Server
```bash
# Double-click this file:
START-BACKEND-NOW.bat

# OR run manually:
cd backend
npm start
```

### Step 2: Verify Backend is Running
Open browser: http://localhost:5000/api/health

You should see:
```json
{
  "status": "ok",
  "message": "Garden TVET School Management System API",
  "version": "4.0.0"
}
```

### Step 3: Refresh Frontend
The frontend should now work! All errors will disappear.

## 📋 What Was Wrong?

1. **Backend not running** → Frontend gets HTML error pages
2. **JSON.parse() fails** → "Unexpected token '<'" (trying to parse HTML as JSON)
3. **WebSocket fails** → Vite HMR can't connect
4. **All API calls fail** → Auth, SMS, Content all return errors

## ✅ After Fix

- ✅ Backend running on port 5000
- ✅ Frontend connects successfully
- ✅ WebSocket HMR works
- ✅ All API endpoints respond with JSON
- ✅ SMS system initializes
- ✅ Auth system works
- ✅ Content loads properly

## 🔍 How to Prevent This

Always start backend BEFORE frontend:

```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend  
npm run dev
```

## 📝 Quick Commands

```bash
# Check if backend is running
curl http://localhost:5000/api/health

# Start backend
cd backend && npm start

# Start frontend
npm run dev

# Start both (use existing script)
quick-start.bat
```

## 🎯 Expected Output

When backend starts successfully:
```
🎓 GARDEN TVET SCHOOL MANAGEMENT SYSTEM
🚀 Server: http://localhost:5000
📊 Database: school_management
✅ Mounted 200+ route modules
✅ All systems operational
```

## ⚠️ If Still Not Working

1. Check if port 5000 is already in use
2. Check database connection in backend/.env
3. Check if MySQL is running
4. Check backend/server.log for errors

## 🆘 Emergency Fix

If backend won't start:
```bash
cd backend
npm install
node server.js
```

---

**Status:** ✅ READY TO FIX
**Time:** 30 seconds
**Difficulty:** Easy
