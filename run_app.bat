@echo off
cd /d "%~dp0"
echo ================================================================
echo   Starting CNC Parameters Calculator...
echo ================================================================
if exist "target\release\cnc_parameters_calculator.exe" (
    start "" "target\release\cnc_parameters_calculator.exe"
) else (
    cargo run --release
)

