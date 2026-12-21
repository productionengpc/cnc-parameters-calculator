@echo off
cd /d "%~dp0"
echo ================================================================
echo   Starting Speeds & Feeds AJAY (Rust Edition)...
echo ================================================================
if exist "target\release\speeds_and_feeds_rust.exe" (
    start "" "target\release\speeds_and_feeds_rust.exe"
) else (
    cargo run --release
)

