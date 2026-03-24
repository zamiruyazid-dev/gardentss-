@echo off
echo ========================================
echo GitHub Push Setup
echo ========================================

echo.
echo Step 1: Checking Git status...
git status

echo.
echo Step 2: Adding files...
git add .

echo.
echo Step 3: Committing changes...
set /p commit_message="Enter commit message: "
git commit -m "%commit_message%"

echo.
echo Step 4: Checking remote...
git remote -v

echo.
echo Do you need to add remote? (y/n)
set /p add_remote="> "

if /i "%add_remote%"=="y" (
    set /p repo_url="Enter GitHub repository URL: "
    git remote add origin %repo_url%
    echo Remote added!
)

echo.
echo Step 5: Pushing to GitHub...
git push -u origin main

if errorlevel 1 (
    echo.
    echo ========================================
    echo ERROR: Push failed!
    echo ========================================
    echo.
    echo Common fixes:
    echo 1. If branch is 'master' not 'main', run: git push -u origin master
    echo 2. If remote exists, run: git remote remove origin
    echo 3. If authentication failed, check your GitHub token
    echo 4. If large files, check .gitignore
    echo.
    pause
) else (
    echo.
    echo ========================================
    echo SUCCESS! Pushed to GitHub
    echo ========================================
    pause
)
