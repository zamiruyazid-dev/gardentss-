# White Screen Fix Guide

## Quick Fix (Try This First!)

1. **Run the automated fix:**
   ```bash
   fix-white-screen.bat
   ```

2. **Clear browser cache:**
   - Press `Ctrl + Shift + Delete`
   - Select "Cached images and files"
   - Click "Clear data"

3. **Hard refresh:**
   - Press `Ctrl + F5` (Windows)
   - Or `Cmd + Shift + R` (Mac)

## Manual Troubleshooting

### Step 1: Check Browser Console
1. Open the app in browser
2. Press `F12` to open DevTools
3. Go to "Console" tab
4. Look for red error messages
5. Take a screenshot and check the error type below

### Step 2: Common Errors & Solutions

#### Error: "Failed to fetch dynamically imported module"
**Solution:**
```bash
# Clear Vite cache
rmdir /s /q node_modules\.vite
rmdir /s /q dist

# Restart dev server
npm run dev
```

#### Error: "Cannot read property of undefined"
**Solution:**
- Check if backend is running on port 3000
- Verify API_BASE_URL in config
- Check network tab for failed API calls

#### Error: "Unexpected token '<'"
**Solution:**
```bash
# Reinstall dependencies
npm install

# Clear cache and restart
npm run dev
```

#### Error: "Module not found"
**Solution:**
```bash
# Install missing dependencies
npm install

# Check if all imports are correct
```

### Step 3: Check Backend Connection
1. Verify backend is running:
   ```bash
   cd backend
   npm start
   ```

2. Test API endpoint:
   - Open: http://localhost:3000/api/health
   - Should return: `{"status":"ok"}`

### Step 4: Port Conflicts
```bash
# Check if port 5173 is in use
netstat -ano | findstr :5173

# Kill the process if needed
taskkill /PID <PID_NUMBER> /F

# Or change port in vite.config.ts
```

### Step 5: Clean Install
```bash
# Delete everything and start fresh
rmdir /s /q node_modules
rmdir /s /q dist
rmdir /s /q node_modules\.vite
del package-lock.json

# Reinstall
npm install

# Start dev server
npm run dev
```

## Diagnostic Tool

Run the diagnostic tool to check your setup:
```bash
diagnose-white-screen.bat
```

## What Was Fixed

### 1. Main.tsx
- ✅ Added try-catch wrapper
- ✅ Added fallback error UI
- ✅ Added React.StrictMode
- ✅ Better error messages

### 2. App.tsx
- ✅ Added loading state check
- ✅ Added Suspense boundary
- ✅ Better loading UI
- ✅ Auth loading handled

### 3. ErrorBoundary.tsx
- ✅ Enhanced error logging
- ✅ Component stack trace
- ✅ Better error details

## Still Having Issues?

### Check These:
1. ✅ Node.js version: `node --version` (should be 18+)
2. ✅ npm version: `npm --version` (should be 9+)
3. ✅ Backend running: http://localhost:3000
4. ✅ Frontend running: http://localhost:5173
5. ✅ Browser console: No red errors
6. ✅ Network tab: All requests successful

### Get Help:
- Check browser console (F12)
- Check terminal for errors
- Verify all files exist
- Try different browser
- Restart computer

## Prevention Tips

1. **Always clear cache after updates:**
   ```bash
   rmdir /s /q node_modules\.vite
   ```

2. **Keep dependencies updated:**
   ```bash
   npm update
   ```

3. **Use hard refresh:**
   - `Ctrl + F5` after code changes

4. **Check console regularly:**
   - Press `F12` and monitor for warnings

## Success Checklist

- [ ] Backend running on port 3000
- [ ] Frontend running on port 5173
- [ ] No console errors (F12)
- [ ] Browser cache cleared
- [ ] Dependencies installed
- [ ] Vite cache cleared
- [ ] Can see homepage

## If Everything Fails

1. **Backup your work**
2. **Clone fresh from repository**
3. **Run setup scripts**
4. **Copy your changes back**

---

**Need more help?** Check the browser console (F12) for specific error messages.
