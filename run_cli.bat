@echo off
cd /d "%~dp0"
if exist "target\release\cnc_parameters_calculator.exe" (
    "target\release\cnc_parameters_calculator.exe" --cli
) else (
    cargo run --release -- --cli
)
pause

