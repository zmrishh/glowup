import SwiftUI

struct LoadingView: View {
    let message: String
    @State private var rotation = 0.0
    @State private var shimmerPhase: CGFloat = -1

    var body: some View {
        VStack(spacing: 32) {
            Spacer()

            ZStack {
                Circle()
                    .stroke(Color.pink.opacity(0.2), lineWidth: 6)
                    .frame(width: 80, height: 80)

                Circle()
                    .trim(from: 0, to: 0.75)
                    .stroke(
                        LinearGradient(
                            colors: [.pink, .purple],
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        ),
                        style: StrokeStyle(lineWidth: 6, lineCap: .round)
                    )
                    .frame(width: 80, height: 80)
                    .rotationEffect(.degrees(rotation))
                    .onAppear {
                        withAnimation(.linear(duration: 1.2).repeatForever(autoreverses: false)) {
                            rotation = 360
                        }
                    }

                Image(systemName: "sparkles")
                    .font(.title2)
                    .foregroundColor(.pink)
            }

            VStack(spacing: 8) {
                Text(message)
                    .font(.headline)
                    .multilineTextAlignment(.center)

                Text("This takes a few seconds…")
                    .font(.subheadline)
                    .foregroundColor(.secondary)
            }

            SkeletonCardView()

            Spacer()
        }
        .padding()
    }
}

// MARK: - Skeleton placeholder card

private struct SkeletonCardView: View {
    @State private var shimmerPhase: CGFloat = -0.6

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            ForEach(0..<5) { index in
                RoundedRectangle(cornerRadius: 6)
                    .fill(Color(.systemGray5))
                    .frame(height: 14)
                    .frame(maxWidth: index % 2 == 0 ? .infinity : 200)
                    .shimmer(phase: shimmerPhase)
            }
        }
        .padding(20)
        .background(Color(.secondarySystemBackground))
        .cornerRadius(16)
        .onAppear {
            withAnimation(.easeInOut(duration: 1.4).repeatForever(autoreverses: false)) {
                shimmerPhase = 1.4
            }
        }
    }
}

// MARK: - Shimmer modifier

private struct ShimmerModifier: ViewModifier {
    let phase: CGFloat

    func body(content: Content) -> some View {
        content.overlay(
            GeometryReader { geo in
                LinearGradient(
                    colors: [.clear, .white.opacity(0.5), .clear],
                    startPoint: .leading,
                    endPoint: .trailing
                )
                .frame(width: geo.size.width * 2)
                .offset(x: geo.size.width * phase)
            }
            .clipped()
        )
    }
}

private extension View {
    func shimmer(phase: CGFloat) -> some View {
        modifier(ShimmerModifier(phase: phase))
    }
}
