#!/usr/bin/env bash
set -eu

mkdir -p dist/assets
cp index.html question-bank.js additional-answers.js majors.js walking.js dist/
cp assets/crossroads.png assets/four-paths.png assets/student-walk.png dist/assets/
