@echo off
setlocal
set "SET=%EDITROOM_SETTINGS%"
if "%SET%"=="" set "SET=%USERPROFILE%\.editroom\settings.json"
set "RT="
if exist "%SET%" (
    for /f "usebackq delims=" %%i in (`node -e "try{const d=JSON.parse(require('fs').readFileSync(process.argv[1],'utf8'));if(typeof d.runtime==='string')process.stdout.write(d.runtime)}catch{}" "%SET%" 2^>nul`) do set "RT=%%i"
)
if "%RT%"=="" set "RT=%USERPROFILE%\Edit Room\.runtime"
if exist "%RT%\bin\editroom.cmd" (
    call "%RT%\bin\editroom.cmd" %*
    exit /b %errorlevel%
)
echo Edit Room isn't installed on this PC yet. In Claude Code, run /editroom:setup with your licence key (ER-...). 1>&2
exit /b 1
