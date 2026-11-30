import Foundation
import OpenAPIRuntime
import OpenAPIURLSession
import StoreClient
import AppClient

// Decodes representative live development responses with the generated clients. Exit code 1 on any failure.
let pk = ProcessInfo.processInfo.environment["SEDRA_PUBLISHABLE_KEY"] ?? "pk_7228499889dc4775b091c98dfcd9703734b05a3dbd98a913745ae95db545c40e"
// Sedra timestamps carry milliseconds (2026-11-28T09:43:27.495Z): use the fractional-seconds transcoder.
let config = Configuration(dateTranscoder: .iso8601WithFractionalSeconds)
let store = StoreClient.Client(serverURL: try StoreClient.Servers.Server1.url(), configuration: config, transport: URLSessionTransport())
let app = AppClient.Client(serverURL: try AppClient.Servers.Server1.url(), configuration: config, transport: URLSessionTransport())
var failures = 0
func check(_ name: String, _ body: () async throws -> String) async {
  do { print("ok   \(name): \(try await body())") } catch { failures += 1; print("FAIL \(name): \(error)") }
}
let h = { StoreClient.Operations.GetProducts.Input.Headers(xPublishableApiKey: pk) }

var regionId = ""
var variantId = ""
var productId = ""
var productCount = 0
await check("GET /store/regions") {
  let r = try await store.getRegions(headers: .init(xPublishableApiKey: pk)).ok.body.json
  regionId = r.value2.regions.first?.id ?? ""
  return "\(r.value2.regions.count) regions"
}
await check("GET /store/products (default fields)") {
  let r = try await store.getProducts(query: .init(limit: 20, regionId: regionId), headers: h()).ok.body.json
  let p = r.value2.products.first { ($0.variants ?? nil)?.isEmpty == false }
  productId = p?.id ?? ""
  productCount = r.value2.products.count
  variantId = (p?.variants ?? nil)?.first?.id ?? ""
  return "\(r.value2.products.count) products"
}
await check("GET /store/products (expanded fields)") {
  let r = try await store.getProducts(query: .init(fields: "*variants.calculated_price,*categories,*images,*options,*collection,*type,*tags", limit: 10, regionId: regionId), headers: h()).ok.body.json
  return "\(r.value2.products.count) products"
}
// The live store may have no purchasable product (a real catalogue can be empty): skip the product
// detail and cart checks then, and say so, instead of failing on an empty id.
if productCount == 0 {
  print("::warning::skip GET /store/products/{id} and POST /store/carts + line item: the store has no products")
} else if productId.isEmpty || variantId.isEmpty {
  failures += 1
  print("FAIL GET /store/products: products returned without variants")
} else {
  await check("GET /store/products/{id}") {
    let r = try await store.getProductsId(path: .init(id: productId), query: .init(regionId: regionId), headers: .init(xPublishableApiKey: pk)).ok.body.json
    return r.product.title ?? "(no title)"
  }
  await check("POST /store/carts + line item") {
    let c = try await store.postCarts(headers: .init(xPublishableApiKey: pk), body: .json(.init(value1: .init(regionId: regionId), value2: .init()))).ok.body.json
    let withItem = try await store.postCartsIdLineItems(path: .init(id: c.cart.id ?? ""), headers: .init(xPublishableApiKey: pk), body: .json(.init(value1: .init(quantity: 1, variantId: variantId), value2: .init()))).ok.body.json
    return "cart with \((withItem.cart.items ?? nil)?.count ?? 0) item(s)"
  }
}
await check("GET /sedra/app/auth/providers") {
  let r = try await app.appAuthProviders().ok.body.json
  return r.providers.map(\.id).joined(separator: ",")
}
await check("GET /sedra/app/me without session -> typed 401") {
  switch try await app.appMe() {
  case .unauthorized(let e): return try e.body.json.error.code.rawValue
  default: throw NSError(domain: "probe", code: 1)
  }
}
print(failures == 0 ? "\nAll generated-client checks passed" : "\n\(failures) generated-client check(s) failed")
exit(failures == 0 ? 0 : 1)
