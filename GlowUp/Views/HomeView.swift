import SwiftUI

struct HomeView: View {
    @State private var showRecommendFlow = false
    @State private var recommendation: MakeupRecommendation?
    @State private var showFeedbackFlow = false

    var body: some View {
        NavigationStack {
            ZStack {
                backgroundGradient

                ScrollView {
                    VStack(spacing: 32) {
                        header
                        ctaCards
                        Spacer(minLength: 40)
                    }
                    .padding(.horizontal, 24)
                    .padding(.top, 16)
                }
            }
            .navigationBarHidden(true)
        }
        .fullScreenCover(isPresented: $showRecommendFlow) {
            RecommendFlowView { result in
                recommendation = result
                showRecommendFlow = false
            }
        }
        .fullScreenCover(isPresented: $showFeedbackFlow) {
            if let rec = recommendation {
                FeedbackFlowView(recommendation: rec)
            }
        }
    }

    // MARK: - Subviews

    private var backgroundGradient: some View {
        LinearGradient(
            colors: [
                Color(red: 1.0, green: 0.94, blue: 0.97),
                Color(red: 0.97, green: 0.93, blue: 1.0),
            ],
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        )
        .ignoresSafeArea()
    }

    private var header: some View {
        VStack(spacing: 8) {
            Text("✨ GlowUp")
                .font(.system(size: 36, weight: .bold, design: .rounded))
                .foregroundStyle(
                    LinearGradient(colors: [.pink, .purple], startPoint: .leading, endPoint: .trailing)
                )

            Text("AI-powered makeup, personalized for you")
                .font(.subheadline)
                .foregroundColor(.secondary)
                .multilineTextAlignment(.center)
        }
        .padding(.top, 32)
    }

    private var ctaCards: some View {
        VStack(spacing: 20) {
            CTACard(
                icon: "sparkles",
                title: "Get Recommendation",
                subtitle: "Upload your face & outfit to get a full AI makeup plan tailored to you",
                accentColor: .pink,
                action: { showRecommendFlow = true }
            )

            CTACard(
                icon: "checkmark.seal.fill",
                title: "Check My Makeup",
                subtitle: recommendation == nil
                    ? "Complete a recommendation first, then upload your selfie for corrections"
                    : "Upload a selfie to see how well you followed the recommendation",
                accentColor: .purple,
                disabled: recommendation == nil,
                action: { showFeedbackFlow = true }
            )

            if let rec = recommendation {
                lastRecommendationChip(skinTone: rec.skinTone, faceShape: rec.faceShape)
            }
        }
    }

    private func lastRecommendationChip(skinTone: String, faceShape: String) -> some View {
        HStack(spacing: 8) {
            Image(systemName: "checkmark.circle.fill")
                .foregroundColor(.green)
                .font(.caption)

            Text("Last recommendation: \(skinTone) · \(faceShape)")
                .font(.caption)
                .foregroundColor(.secondary)

            Spacer()

            Button("Redo") {
                recommendation = nil
            }
            .font(.caption.bold())
            .foregroundColor(.pink)
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 10)
        .background(Color(.secondarySystemBackground))
        .cornerRadius(10)
    }
}

// MARK: - CTA Card Component

private struct CTACard: View {
    let icon: String
    let title: String
    let subtitle: String
    let accentColor: Color
    var disabled: Bool = false
    let action: () -> Void

    @State private var isPressed = false

    var body: some View {
        Button(action: action) {
            HStack(spacing: 16) {
                ZStack {
                    Circle()
                        .fill(accentColor.opacity(disabled ? 0.1 : 0.15))
                        .frame(width: 52, height: 52)
                    Image(systemName: icon)
                        .font(.title2)
                        .foregroundColor(disabled ? accentColor.opacity(0.4) : accentColor)
                }

                VStack(alignment: .leading, spacing: 4) {
                    Text(title)
                        .font(.headline)
                        .foregroundColor(disabled ? .secondary : .primary)

                    Text(subtitle)
                        .font(.caption)
                        .foregroundColor(.secondary)
                        .multilineTextAlignment(.leading)
                        .lineLimit(3)
                }

                Spacer()

                Image(systemName: "chevron.right")
                    .font(.caption.bold())
                    .foregroundColor(disabled ? Color(.systemGray4) : accentColor)
            }
            .padding(20)
            .background(Color(.systemBackground))
            .cornerRadius(16)
            .shadow(color: .black.opacity(0.06), radius: 8, x: 0, y: 4)
            .scaleEffect(isPressed ? 0.97 : 1)
        }
        .disabled(disabled)
        .buttonStyle(.plain)
        .simultaneousGesture(
            DragGesture(minimumDistance: 0)
                .onChanged { _ in isPressed = true }
                .onEnded { _ in isPressed = false }
        )
        .animation(.easeOut(duration: 0.15), value: isPressed)
    }
}
