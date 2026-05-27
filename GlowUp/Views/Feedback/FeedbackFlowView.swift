import SwiftUI

struct FeedbackFlowView: View {
    let recommendation: MakeupRecommendation

    @StateObject private var vm: FeedbackViewModel
    @Environment(\.dismiss) private var dismiss

    init(recommendation: MakeupRecommendation) {
        self.recommendation = recommendation
        _vm = StateObject(wrappedValue: FeedbackViewModel(recommendation: recommendation))
    }

    var body: some View {
        Group {
            switch vm.step {
            case .selfie:
                SelfieUploadView(
                    recommendation: recommendation,
                    onConfirm: { vm.confirmSelfie($0) },
                    onCancel: { dismiss() }
                )
                .transition(.asymmetric(insertion: .move(edge: .trailing), removal: .move(edge: .leading)))

            case .loading:
                LoadingView(message: "Evaluating your makeup…")
                    .transition(.opacity)

            case .result(let feedback):
                FeedbackView(
                    feedback: feedback,
                    selfieImage: vm.selfieImage ?? UIImage(),
                    onDone: { dismiss() }
                )
                .transition(.asymmetric(insertion: .move(edge: .trailing), removal: .move(edge: .leading)))
            }
        }
        .animation(.easeInOut(duration: 0.3), value: stepKey)
        .alert(item: $vm.alert) { state in
            switch state {
            case .error(let message):
                return Alert(
                    title: Text("Something went wrong"),
                    message: Text(message),
                    dismissButton: .default(Text("OK"))
                )
            }
        }
    }

    private var stepKey: String {
        switch vm.step {
        case .selfie: return "selfie"
        case .loading: return "loading"
        case .result: return "result"
        }
    }
}
