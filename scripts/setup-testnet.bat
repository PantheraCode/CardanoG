@echo off
REM CardanoPay Testnet Setup - Windows Batch Script

echo.
echo ========================================
echo   CardanoPay Testnet Setup (Windows)
echo ========================================
echo.

node scripts\setup-testnet.js

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo Setup failed. Please check the error above.
    pause
    exit /b 1
)

echo.
echo Setup complete!
pause
