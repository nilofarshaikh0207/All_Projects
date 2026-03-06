@echo off
echo ============================================
echo Building project with Gradle (Windows)...
echo ============================================

REM Check if frontend directory exists
if exist frontend (
    echo Installing npm packages in frontend...
    cd frontend
    call npm install
    cd ..
)

REM Run Gradle wrapper to clean and build, skipping tests
call gradlew clean build -x test

IF %ERRORLEVEL% NEQ 0 (
    echo Build failed!
    exit /b %ERRORLEVEL%
) ELSE (
    echo Build completed successfully!
)
