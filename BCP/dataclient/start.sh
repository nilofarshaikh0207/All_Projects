#!/bin/bash
echo "============================================"
echo "Starting Spring Boot Application (Linux/Mac)..."
echo "============================================"

# Run Spring Boot using Gradle wrapper
./gradlew bootRun

if [ $? -ne 0 ]; then
  echo "Application failed to start!"
  exit 1
else
  echo "Application started successfully!"
fi
