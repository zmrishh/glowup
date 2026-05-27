import SwiftUI

struct RecommendationView: View {
    let recommendation: MakeupRecommendation
    let onCheckMakeup: () -> Void
    let onStartOver: () -> Void

    var body: some View {
        VStack(spacing: 0) {
            navigationBar

            ScrollView {
                VStack(spacing: 20) {
                    heroSection
                    foundationCard
                    eyesCard
                    lipsCard
                    blushHighlighterCard
                    tipsCard
                    actionButtons
                    Spacer(minLength: 32)
                }
                .padding(.horizontal, 20)
                .padding(.top, 16)
            }
        }
    }

    // MARK: - Subviews

    private var navigationBar: some View {
        HStack {
            Button("Start Over", action: onStartOver)
                .foregroundColor(.secondary)
                .font(.subheadline)

            Spacer()

            Text("Your Recommendation")
                .font(.headline)

            Spacer()

            Button(action: onStartOver) {
                EmptyView()
            }
            .hidden()
        }
        .padding(.horizontal, 20)
        .padding(.vertical, 14)
        .background(Color(.systemBackground))
        .overlay(Divider(), alignment: .bottom)
    }

    private var heroSection: some View {
        VStack(spacing: 12) {
            ZStack {
                Circle()
                    .fill(
                        LinearGradient(colors: [.pink, .purple], startPoint: .topLeading, endPoint: .bottomTrailing)
                    )
                    .frame(width: 64, height: 64)
                Image(systemName: "sparkles")
                    .font(.title)
                    .foregroundColor(.white)
            }

            Text("Your Personalized Look")
                .font(.title2.bold())

            HStack(spacing: 16) {
                BadgeView(label: recommendation.skinTone, color: .orange)
                BadgeView(label: recommendation.faceShape.capitalized + " face", color: .pink)
            }
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 20)
        .background(
            LinearGradient(
                colors: [Color.pink.opacity(0.07), Color.purple.opacity(0.07)],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
        )
        .cornerRadius(20)
    }

    private var foundationCard: some View {
        RecommendSection(title: "Foundation", icon: "drop.fill", color: .brown) {
            VStack(alignment: .leading, spacing: 8) {
                DetailRow(label: "Shade", value: recommendation.foundation.shade)
                DetailRow(label: "Coverage", value: recommendation.foundation.coverage.capitalized)
                DetailRow(label: "Finish", value: recommendation.foundation.finish.capitalized)
            }
        }
    }

    private var eyesCard: some View {
        RecommendSection(title: "Eyes", icon: "eye.fill", color: .blue) {
            VStack(alignment: .leading, spacing: 10) {
                VStack(alignment: .leading, spacing: 6) {
                    Text("Eyeshadow")
                        .font(.caption.bold())
                        .foregroundColor(.secondary)
                    ForEach(recommendation.eyes.eyeshadow, id: \.self) { step in
                        HStack(alignment: .top, spacing: 8) {
                            Circle()
                                .fill(Color.blue.opacity(0.5))
                                .frame(width: 6, height: 6)
                                .padding(.top, 5)
                            Text(step)
                                .font(.subheadline)
                        }
                    }
                }
                Divider()
                DetailRow(label: "Liner", value: recommendation.eyes.liner)
                DetailRow(label: "Mascara", value: recommendation.eyes.mascara)
            }
        }
    }

    private var lipsCard: some View {
        RecommendSection(title: "Lips", icon: "heart.fill", color: .red) {
            VStack(alignment: .leading, spacing: 8) {
                DetailRow(label: "Color", value: recommendation.lips.color)
                DetailRow(label: "Finish", value: recommendation.lips.finish.capitalized)
                DetailRow(label: "Technique", value: recommendation.lips.technique)
            }
        }
    }

    private var blushHighlighterCard: some View {
        RecommendSection(title: "Blush & Highlighter", icon: "sun.max.fill", color: .pink) {
            VStack(alignment: .leading, spacing: 8) {
                DetailRow(label: "Blush color", value: recommendation.blush.color)
                DetailRow(label: "Blush placement", value: recommendation.blush.placement)
                Divider()
                DetailRow(label: "Highlighter", value: recommendation.highlighter.placement)
            }
        }
    }

    private var tipsCard: some View {
        RecommendSection(title: "Pro Tips", icon: "lightbulb.fill", color: .yellow) {
            VStack(alignment: .leading, spacing: 10) {
                ForEach(recommendation.tips.indices, id: \.self) { i in
                    HStack(alignment: .top, spacing: 10) {
                        Text("\(i + 1)")
                            .font(.caption.bold())
                            .foregroundColor(.white)
                            .frame(width: 20, height: 20)
                            .background(Color.yellow.opacity(0.8))
                            .clipShape(Circle())

                        Text(recommendation.tips[i])
                            .font(.subheadline)
                    }
                }
            }
        }
    }

    private var actionButtons: some View {
        VStack(spacing: 12) {
            Button(action: onCheckMakeup) {
                Label("Check My Makeup", systemImage: "checkmark.seal.fill")
                    .font(.headline)
                    .foregroundColor(.white)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 16)
                    .background(
                        LinearGradient(colors: [.purple, .pink], startPoint: .leading, endPoint: .trailing)
                    )
                    .cornerRadius(14)
            }

            Button(action: onStartOver) {
                Text("Start Over")
                    .font(.subheadline)
                    .foregroundColor(.secondary)
            }
        }
        .padding(.top, 8)
    }
}

// MARK: - Supporting Components

private struct RecommendSection<Content: View>: View {
    let title: String
    let icon: String
    let color: Color
    @ViewBuilder let content: Content

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack(spacing: 10) {
                Image(systemName: icon)
                    .font(.subheadline.bold())
                    .foregroundColor(color)
                Text(title)
                    .font(.headline)
            }
            content
        }
        .padding(16)
        .background(Color(.secondarySystemBackground))
        .cornerRadius(16)
    }
}

private struct DetailRow: View {
    let label: String
    let value: String

    var body: some View {
        HStack(alignment: .top) {
            Text(label)
                .font(.caption.bold())
                .foregroundColor(.secondary)
                .frame(width: 90, alignment: .leading)
            Text(value)
                .font(.subheadline)
                .foregroundStyle(Color.primary)
        }
    }
}

private struct BadgeView: View {
    let label: String
    let color: Color

    var body: some View {
        Text(label)
            .font(.caption.bold())
            .foregroundColor(color)
            .padding(.horizontal, 10)
            .padding(.vertical, 5)
            .background(color.opacity(0.12))
            .cornerRadius(8)
    }
}
