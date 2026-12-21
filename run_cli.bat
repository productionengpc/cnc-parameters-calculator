@echo off
cd /d "%~dp0"
if exist "target\release\speeds_and_feeds_rust.exe" (
    "target\release\speeds_and_feeds_rust.exe" --cli
) else (
    cargo run --release -- --cli
)
pause

