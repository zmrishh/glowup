import SwiftUI

@MainActor
final class RecommendViewModel: ObservableObject {
    enum Step {
        case face
        case outfit
        case loading
        case result(MakeupRecommendation)
    }

    enum AlertState: Identifiable {
        case error(String)
        var id: String {
            switch self { case .error(let msg): return msg }
        }
    }

    @Published var step: Step = .face
    @Published var faceImage: UIImage?
    @Published var outfitImage: UIImage?
    @Published var alert: AlertState?

    func confirmFace(_ image: UIImage) {
        faceImage = image
        step = .outfit
    }

    func confirmOutfit(_ image: UIImage) {
        outfitImage = image
        fetchRecommendation()
    }

    func restart() {
        faceImage = nil
        outfitImage = nil
        step = .face
    }

    private func fetchRecommendation() {
        guard let face = faceImage, let outfit = outfitImage else { return }
        step = .loading

        Task {
            do {
                let recommendation = try await APIClient.shared.getRecommendation(
                    faceImage: face,
                    outfitImage: outfit
                )
                step = .result(recommendation)
            } catch {
                step = .face
                alert = .error(error.localizedDescription)
            }
        }
    }
}
