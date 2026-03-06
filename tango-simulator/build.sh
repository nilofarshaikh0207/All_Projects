#!/bin/bash

echo "====================="
echo "Building Tango WAR"
echo "====================="

# Go to backend project directory (same folder logic as %~dp0)
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR/Tango" || exit 1

# Build WAR
./gradlew clean build

BUILD_STATUS=$?

if [ $BUILD_STATUS -ne 0 ]; then
  echo
  echo "BUILD FAILED"
  read -p "Press Enter to exit..."
  exit 1

fi
echo
echo "WAR GENERATED SUCCESSFULLY"
echo "Location: build/libs/Tango-0.0.1-SNAPSHOT.war"
echo

