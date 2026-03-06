@echo off
echo ============================================
echo Starting Spring Boot Application (Windows)...
echo ============================================

REM Run Spring Boot using Gradle wrapper
call gradlew bootRun

IF %ERRORLEVEL% NEQ 0 (
    echo Application failed to start!
    exit /b %ERRORLEVEL%
) ELSE (
    echo Application started successfully!
)
