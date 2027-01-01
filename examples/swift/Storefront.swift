// Storefront API with URLSession (Swift 5.9+, iOS 15+/macOS 12+). Run: swift Storefront.swift
import Foundation
#if canImport(FoundationNetworking)
import FoundationNetworking
#endif

let api = ProcessInfo.processInfo.environment["SEDRA_API_URL"] ?? "https://api.sedra.one"
let publishableKey = ProcessInfo.processInfo.environment["SEDRA_PUBLISHABLE_KEY"]
  ?? "pk_ccc8aa9718ae70bac46d4c9172f8cb3a5e8faf0dc521c30248239725d12ca241" // public storefront key

struct TenantEnvelope: Decodable { let tenant: Tenant }
struct Tenant: Decodable { let name: String; let handle: String; let region_id: String; let currency_code: String }
struct ProductList: Decodable { let products: [Product] }
struct Product: Decodable {
  let title: String
  let variants: [Variant]
  struct Variant: Decodable { let calculated_price: Price? }
  struct Price: Decodable { let calculated_amount: Double }
}

func store<T: Decodable>(_ path: String, as: T.Type) async throws -> T {
  var request = URLRequest(url: URL(string: api + path)!)
  request.setValue(publishableKey, forHTTPHeaderField: "x-publishable-api-key")
  let (data, response) = try await URLSession.shared.data(for: request)
  guard (response as? HTTPURLResponse)?.statusCode == 200 else { throw URLError(.badServerResponse) }
  return try JSONDecoder().decode(T.self, from: data)
}

let tenant = try await store("/store/sedra/tenant", as: TenantEnvelope.self).tenant
let list = try await store("/store/products?limit=3&region_id=\(tenant.region_id)&fields=id,title,*variants.calculated_price", as: ProductList.self)
print(tenant.name)
for p in list.products {
  guard let amount = p.variants.first?.calculated_price?.calculated_amount else {
    print("- \(p.title): Price unavailable")
    continue
  }
  print("- \(p.title): \(String(format: "%.3f", amount)) \(tenant.currency_code.uppercased())")
}
