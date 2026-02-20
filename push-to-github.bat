@echo off
echo Pushing MyFlix to GitHub: https://github.com/harshara6789/netflix.git
echo.

cd /d "%~dp0"

git init
REM Fix 1: Set Git identity (required for commits)
git config user.email "harshara6789@users.noreply.github.com"
git config user.name "harshara6789"
git remote remove origin 2>nul
git remote add origin https://github.com/harshara6789/netflix.git
git add .
git commit -m "Add MyFlix Netflix-style frontend app"
git branch -M main
echo.
echo IMPORTANT: When a BROWSER or POPUP asks for login - enter PAT there. NEVER paste PAT in this terminal!
echo.
git push -u origin main

echo.
echo Done! Check: https://github.com/harshara6789/netflix
pause
