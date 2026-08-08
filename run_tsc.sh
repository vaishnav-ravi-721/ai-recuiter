#!/bin/bash
npx tsc --noEmit > tsc.log 2>&1
echo "TSC Exit Code: $?" >> tsc.log
cat tsc.log
