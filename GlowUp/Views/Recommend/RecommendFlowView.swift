import SwiftUI

struct RecommendFlowView: View {
    let onComplete: (MakeupRecommendation) -> Void

    @StateObject private var vm = RecommendViewModel()
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        Group {
            switch vm.step {
            case .face:
                FaceUploadView(
                    onConfirm: { vm.confirmFace($0) },
                    onCancel: { dismiss() }
                )
                .transition(.asymmetric(insertion: .move(edge: .trailing), removal: .move(edge: .leading)))

            case .outfit:
                OutfitUploadView(
                    onConfirm: { vm.confirmOutfit($0) },
                    onBack: { vm.step = .face }
                )
                .transition(.asymmetric(insertion: .move(edge: .trailing), removal: .move(edge: .leading)))

            case .loading:
                LoadingView(message: "Analyzing your look…")
                    .transition(.opacity)

            case .result(let recommendation):
                RecommendationView(
                    recommendation: recommendation,
                    onCheckMakeup: {
                        onComplete(recommendation)
                    },
                    onStartOver: {
                        vm.restart()
                    }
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
        case .face: return "face"
        case .outfit: return "outfit"
        case .loading: return "loading"
        case .result: return "result"
        }
    }
}
