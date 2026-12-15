@echo off
rem Links this folder to github.com/abirsarkar-wp/Portfolio without changing any files, then installs and tests.
cd /d "%~dp0"
where git >nul 2>nul || (echo Git is not installed. Get it from https://git-scm.com/download/win and run this again. & pause & exit /b 1)
if exist .git (echo This folder is already a git repository. & git status & pause & exit /b 0)
git init -b main || goto :fail
git remote add origin https://github.com/abirsarkar-wp/Portfolio.git || goto :fail
git fetch origin || goto :fail
rem mixed reset only moves git's pointer to GitHub's main; your files stay as they are
git reset --mixed origin/main || goto :fail
rem the copy Claude made of these two images carries extra metadata; take GitHub's originals
git checkout -- public/abir.jpg public/ticketbay.jpg || goto :fail
git branch --set-upstream-to=origin/main main || goto :fail
echo.
echo Linked to GitHub. Differences from GitHub, if any:
git status --short
call npm install || goto :fail
call npm test || goto :fail
echo.
echo All set. Edit, then: git add -A ^&^& git commit -m "message" ^&^& git push
pause
exit /b 0
:fail
echo Something went wrong above. Copy the message and ask Claude.
pause
exit /b 1
