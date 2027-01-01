@echo off
cd /d "%~dp0backend"
if not exist .env node -e "const f=require('fs');f.writeFileSync('.env',f.readFileSync('.env.example','utf8').replace('replace_this_with_a_long_random_secret',require('crypto').randomBytes(32).toString('hex')))"
call npm install || goto :err
if not exist .seeded (
  call npm run seed || goto :err
  echo done> .seeded
)
cd ..\frontend
if not exist .env copy .env.example .env
call npm install || goto :err
start "LearnHub backend" /d "%~dp0backend" cmd /k npm run dev
start "LearnHub frontend" /d "%~dp0frontend" cmd /k npm run dev
timeout /t 6 >nul
start http://localhost:5173
exit /b 0
:err
echo Something failed. Copy the error above.
pause
