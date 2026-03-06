@echo off
echo ============================================
echo Building project with Gradle (Windows)...
echo ============================================

REM Run Gradle wrapper to clean and build, skipping tests
call gradlew clean build -x test

IF %ERRORLEVEL% NEQ 0 (
    echo Build failed!
    exit /b %ERRORLEVEL%
) ELSE (
    echo Build completed successfully!
)
