// swift-tools-version:5.9
// Generated-client check: Apple's swift-openapi-generator builds clients from specs/public and
// SedraProbe decodes live development responses with them. Run: npm run test:swift (macOS / Swift 5.9+).
import PackageDescription
let package = Package(
  name: "SedraGeneratedClients",
  platforms: [.macOS(.v13)],
  dependencies: [
    .package(url: "https://github.com/apple/swift-openapi-generator", exact: "1.14.4"),
    .package(url: "https://github.com/apple/swift-openapi-runtime", exact: "1.13.4"),
    .package(url: "https://github.com/apple/swift-openapi-urlsession", exact: "1.4.0"),
  ],
  targets: [
    .target(name: "StoreClient", dependencies: [.product(name: "OpenAPIRuntime", package: "swift-openapi-runtime")],
            plugins: [.plugin(name: "OpenAPIGenerator", package: "swift-openapi-generator")]),
    .target(name: "AppClient", dependencies: [.product(name: "OpenAPIRuntime", package: "swift-openapi-runtime")],
            plugins: [.plugin(name: "OpenAPIGenerator", package: "swift-openapi-generator")]),
    .executableTarget(name: "SedraProbe", dependencies: [
      "StoreClient", "AppClient",
      .product(name: "OpenAPIURLSession", package: "swift-openapi-urlsession"),
    ]),
  ]
)
