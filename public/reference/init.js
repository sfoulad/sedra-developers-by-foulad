// Scalar configuration for developers.sedra.one. No telemetry, no hosted MCP, no AI agent,
// no proxy: "Try it" calls go straight from the browser to api.sedra.one and nowhere else (enforced by CSP).
;(function () {
  var el = document.getElementById("api")
  var api = el.getAttribute("data-api")
  // App and Device APIs intentionally do not allow browser (CORS) calls: no "Try it" there.
  var tryIt = el.getAttribute("data-try-it") === "true"
  var dark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
  window.Scalar.createApiReference(el, {
    url: "/openapi/" + api + ".json",
    telemetry: false,
    mcp: { disabled: true },
    agent: { disabled: true },
    withDefaultFonts: false,
    hideDarkModeToggle: false,
    darkMode: dark,
    persistAuth: false,
    hideClientButton: !tryIt,
    hideTestRequestButton: !tryIt,
    showDeveloperTools: "never",
    documentDownloadType: "both",
    defaultHttpClient: { targetKey: "shell", clientKey: "curl" },
    hiddenClients: { c: true, clojure: true, csharp: true, go: false, java: true, kotlin: true, objc: true, ocaml: true, php: true, powershell: true, r: true, ruby: true, rust: true, dart: true, fsharp: true },
    theme: "none",
    layout: "modern",
    hideModels: false,
    defaultOpenFirstTag: true,
    expandAllResponses: false,
    metaData: { title: document.title },
    customCss: ""
  })
})()
