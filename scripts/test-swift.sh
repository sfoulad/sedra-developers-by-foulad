#!/usr/bin/env bash
# Builds Swift clients from the published contracts with Apple's swift-openapi-generator and decodes live responses.
set -euo pipefail
cd "$(dirname "$0")/../tests/swift"
cp ../../specs/public/storefront.json Sources/StoreClient/openapi.json
cp ../../specs/public/app.json Sources/AppClient/openapi.json
swift build -c debug 2>&1 | grep -E "warning: Validation|error:|Compiling|Build complete" | grep -v Compiling | sort -u
swift run -q SedraProbe
