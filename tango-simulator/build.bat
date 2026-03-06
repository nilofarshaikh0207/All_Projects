@echo off
echo =====================
echo Building Tango WAR
echo =====================

REM Go to backend project
cd /d "%~dp0Tango"

call gradlew clean build

IF %ERRORLEVEL% NEQ 0 (
    echo.
    echo BUILD FAILED
    pause
    exit /b 1
)

echo.
echo WAR GENERATED SUCCESSFULLY
echo Location: build\libs\Tango-0.0.1-SNAPSHOT.war

