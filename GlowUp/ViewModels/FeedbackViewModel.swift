import SwiftUI

@MainActor
final class FeedbackViewModel: ObservableObject {
    enum Step {
        case selfie
        case loading
        case result(CorrectionFeedback)
    }

    enum AlertState: Identifiable {
        case error(String)
        var id: String {
            switch self { case .error(let msg): return msg }
        }
    }

    @Published var step: Step = .selfie
    @Published var selfieImage: UIImage?
    @Published var alert: AlertState?

    let recommendation: MakeupRecommendation

    init(recommendation: MakeupRecommendation) {
        self.recommendation = recommendation
    }

    func confirmSelfie(_ image: UIImage) {
        selfieImage = image
        fetchFeedback()
    }

    func restart() {
        selfieImage = nil
        step = .selfie
    }

    private func fetchFeedback() {
        guard let selfie = selfieImage else { return }
        step = .loading

        Task {
            do {
                let feedback = try await APIClient.shared.getFeedback(
                    selfieImage: selfie,
                    recommendation: recommendation
                )
                step = .result(feedback)
            } catch {
                step = .selfie
                alert = .error(error.localizedDescription)
            }
        }
    }
}
