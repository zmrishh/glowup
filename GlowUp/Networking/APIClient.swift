import UIKit

enum APIError: LocalizedError {
    case invalidURL
    case imageTooLarge(maxMB: Int)
    case encodingFailed
    case networkError(URLError)
    case serverError(statusCode: Int, message: String)
    case decodingFailed(String)
    case unknown(Error)

    var errorDescription: String? {
        switch self {
        case .invalidURL:
            return "Invalid server URL. Please check your configuration."
        case .imageTooLarge(let maxMB):
            return "Image is too large. Please use an image under \(maxMB)MB."
        case .encodingFailed:
            return "Could not process the image. Please try a different photo."
        case .networkError(let urlError):
            return "Network error: \(urlError.localizedDescription)"
        case .serverError(let code, let message):
            return "Server error (\(code)): \(message)"
        case .decodingFailed(let detail):
            return "Unexpected server response: \(detail)"
        case .unknown(let error):
            return error.localizedDescription
        }
    }
}

private struct ServerErrorBody: Decodable {
    let error: String
}

final class APIClient {
    static let shared = APIClient()

    private let baseURL: URL
    private let session: URLSession
    private let decoder = JSONDecoder()
    private let encoder = JSONEncoder()

    /// Maximum compressed image size sent to the server (bytes)
    private let maxImageBytes = 10 * 1024 * 1024

    /// Maximum dimension (points) before image is downscaled
    private let maxImageDimension: CGFloat = 1024

    /// JPEG compression quality applied before base64 encoding
    private let jpegQuality: CGFloat = 0.7

    private init() {
        guard let url = URL(string: Bundle.main.object(forInfoDictionaryKey: "API_BASE_URL") as? String ?? "http://localhost:3000") else {
            fatalError("API_BASE_URL is not a valid URL")
        }
        self.baseURL = url

        let config = URLSessionConfiguration.default
        config.timeoutIntervalForRequest = 60
        config.timeoutIntervalForResource = 90
        self.session = URLSession(configuration: config)
    }

    // MARK: - Public API

    func getRecommendation(faceImage: UIImage, outfitImage: UIImage) async throws -> MakeupRecommendation {
        let faceBase64 = try compressAndEncode(faceImage, label: "face")
        let outfitBase64 = try compressAndEncode(outfitImage, label: "outfit")

        let body: [String: String] = ["faceImage": faceBase64, "outfitImage": outfitBase64]
        return try await post(path: "/api/recommend", body: body)
    }

    func getFeedback(selfieImage: UIImage, recommendation: MakeupRecommendation) async throws -> CorrectionFeedback {
        let selfieBase64 = try compressAndEncode(selfieImage, label: "selfie")

        struct FeedbackBody: Encodable {
            let selfieImage: String
            let recommendation: MakeupRecommendation
        }

        let body = FeedbackBody(selfieImage: selfieBase64, recommendation: recommendation)
        return try await post(path: "/api/feedback", body: body)
    }

    // MARK: - Private helpers

    private func post<Body: Encodable, Response: Decodable>(
        path: String,
        body: Body
    ) async throws -> Response {
        let url = baseURL.appendingPathComponent(path)

        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue("application/json", forHTTPHeaderField: "Accept")

        do {
            request.httpBody = try encoder.encode(body)
        } catch {
            throw APIError.encodingFailed
        }

        let data: Data
        let response: URLResponse

        do {
            (data, response) = try await session.data(for: request)
        } catch let urlError as URLError {
            throw APIError.networkError(urlError)
        } catch {
            throw APIError.unknown(error)
        }

        guard let http = response as? HTTPURLResponse else {
            throw APIError.unknown(NSError(domain: "GlowUp", code: -1, userInfo: [NSLocalizedDescriptionKey: "Non-HTTP response"]))
        }

        guard (200...299).contains(http.statusCode) else {
            let message = (try? decoder.decode(ServerErrorBody.self, from: data))?.error
                ?? HTTPURLResponse.localizedString(forStatusCode: http.statusCode)
            throw APIError.serverError(statusCode: http.statusCode, message: message)
        }

        do {
            return try decoder.decode(Response.self, from: data)
        } catch let decodeError {
            throw APIError.decodingFailed(decodeError.localizedDescription)
        }
    }

    private func compressAndEncode(_ image: UIImage, label: String) throws -> String {
        let resized = resize(image, maxDimension: maxImageDimension)

        guard let jpegData = resized.jpegData(compressionQuality: jpegQuality) else {
            throw APIError.encodingFailed
        }

        if jpegData.count > maxImageBytes {
            throw APIError.imageTooLarge(maxMB: maxImageBytes / 1024 / 1024)
        }

        return jpegData.base64EncodedString()
    }

    private func resize(_ image: UIImage, maxDimension: CGFloat) -> UIImage {
        let size = image.size
        let longSide = max(size.width, size.height)

        guard longSide > maxDimension else { return image }

        let scale = maxDimension / longSide
        let newSize = CGSize(width: size.width * scale, height: size.height * scale)

        let renderer = UIGraphicsImageRenderer(size: newSize)
        return renderer.image { _ in
            image.draw(in: CGRect(origin: .zero, size: newSize))
        }
    }
}
