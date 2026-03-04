# 🚨 WHITE SCREEN? - 30 Second Fix

## 🎯 Quick Fix (Do This Now!)

```bash
# Run this ONE command:
fix-white-screen.bat
```

Then:
1. Clear browser cache (`Ctrl + Shift + Delete`)
2. Hard refresh (`Ctrl + F5`)
3. Open http://localhost:5173

## 🔍 Still White? Check Console

Press `F12` → Look for RED errors → Try solution below:

### Common Errors:

| Error Message | Solution |
|--------------|----------|
| "Failed to fetch module" | `rmdir /s /q node_modules\.vite` then `npm run dev` |
| "Cannot read property" | Check if backend is running on port 3000 |
| "Module not found" | Run `npm install` |
| "Unexpected token" | Clear cache: `rmdir /s /q dist` |

## ✅ What I Fixed

1. ✅ **main.tsx** - Added error handling & fallback UI
2. ✅ **App.tsx** - Added loading state & Suspense
3. ✅ **ErrorBoundary** - Enhanced error logging
4. ✅ **Scripts** - Created fix-white-screen.bat

## 🎬 Next Steps

1. Run: `fix-white-screen.bat`
2. Clear browser cache
3. Press F12 to check console
4. If still white, read: `WHITE_SCREEN_FIX_GUIDE.md`

## 📞 Need Help?

- Check: `WHITE_SCREEN_FIX_GUIDE.md` (full guide)
- Run: `diagnose-white-screen.bat` (diagnostic tool)
- Console: Press F12 for error details

---

**Most Common Cause:** Vite cache issue → Solution: Run `fix-white-screen.bat`
