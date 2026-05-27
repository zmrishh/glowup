import SwiftUI

struct FeedbackView: View {
    let feedback: CorrectionFeedback
    let selfieImage: UIImage
    let onDone: () -> Void

    var body: some View {
        VStack(spacing: 0) {
            navigationBar

            ScrollView {
                VStack(spacing: 20) {
                    selfiePreview
                    scoreCard
                    if !feedback.wellDone.isEmpty {
                        wellDoneSection
                    }
                    if !feedback.corrections.isEmpty {
                        correctionsSection
                    } else {
                        perfectCard
                    }
                    doneButton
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
            Button("Done", action: onDone)
                .foregroundColor(.secondary)
            Spacer()
            Text("Your Feedback")
                .font(.headline)
            Spacer()
            Button("Done") {}
                .hidden()
        }
        .padding(.horizontal, 20)
        .padding(.vertical, 14)
        .background(Color(.systemBackground))
        .overlay(Divider(), alignment: .bottom)
    }

    private var selfiePreview: some View {
        Image(uiImage: selfieImage)
            .resizable()
            .scaledToFill()
            .frame(maxWidth: .infinity)
            .frame(height: 220)
            .clipShape(RoundedRectangle(cornerRadius: 16))
    }

    private var scoreCard: some View {
        HStack(spacing: 24) {
            ScoreRingView(score: feedback.overallScore)

            VStack(alignment: .leading, spacing: 6) {
                Text(scoreLabel)
                    .font(.title3.bold())
                    .foregroundColor(scoreColor)

                Text(scoreDescription)
                    .font(.subheadline)
                    .foregroundColor(.secondary)
                    .lineLimit(3)
            }
        }
        .padding(20)
        .background(Color(.secondarySystemBackground))
        .cornerRadius(16)
    }

    private var scoreLabel: String {
        switch feedback.overallScore {
        case 9...: return "Flawless! 💫"
        case 7..<9: return "Great job! ✨"
        case 5..<7: return "Nice try! 💄"
        case 3..<5: return "Getting there 🎨"
        default: return "Needs practice 💪"
        }
    }

    private var scoreDescription: String {
        switch feedback.overallScore {
        case 9...: return "Your makeup perfectly matches the recommendation."
        case 7..<9: return "Really solid application — just a few small tweaks."
        case 5..<7: return "Good effort! Review the corrections below to level up."
        case 3..<5: return "Some areas need attention — corrections below will help."
        default: return "Focus on the corrections below to improve your technique."
        }
    }

    private var scoreColor: Color {
        switch feedback.overallScore {
        case 8...: return .green
        case 6..<8: return .orange
        default: return .red
        }
    }

    private var wellDoneSection: some View {
        VStack(alignment: .leading, spacing: 12) {
            Label("What You Nailed", systemImage: "hand.thumbsup.fill")
                .font(.headline)
                .foregroundColor(.green)

            VStack(alignment: .leading, spacing: 8) {
                ForEach(feedback.wellDone, id: \.self) { item in
                    HStack(alignment: .top, spacing: 10) {
                        Image(systemName: "checkmark.circle.fill")
                            .foregroundColor(.green)
                            .font(.subheadline)
                            .padding(.top, 1)
                        Text(item)
                            .font(.subheadline)
                    }
                }
            }
        }
        .padding(16)
        .background(Color.green.opacity(0.06))
        .cornerRadius(16)
    }

    private var correctionsSection: some View {
        VStack(alignment: .leading, spacing: 12) {
            Label("Corrections", systemImage: "pencil.and.outline")
                .font(.headline)
                .foregroundColor(.orange)

            VStack(spacing: 10) {
                ForEach(feedback.corrections) { correction in
                    CorrectionCard(correction: correction)
                }
            }
        }
    }

    private var perfectCard: some View {
        VStack(spacing: 12) {
            Image(systemName: "star.fill")
                .font(.largeTitle)
                .foregroundColor(.yellow)
            Text("Perfect Application!")
                .font(.title3.bold())
            Text("You followed the recommendation flawlessly. No corrections needed.")
                .font(.subheadline)
                .foregroundColor(.secondary)
                .multilineTextAlignment(.center)
        }
        .padding(24)
        .frame(maxWidth: .infinity)
        .background(Color.yellow.opacity(0.07))
        .cornerRadius(16)
    }

    private var doneButton: some View {
        Button(action: onDone) {
            Text("Done")
                .font(.headline)
                .foregroundColor(.white)
                .frame(maxWidth: .infinity)
                .padding(.vertical, 16)
                .background(
                    LinearGradient(colors: [.pink, .purple], startPoint: .leading, endPoint: .trailing)
                )
                .cornerRadius(14)
        }
        .padding(.top, 8)
    }
}

// MARK: - Score Ring

private struct ScoreRingView: View {
    let score: Double

    private var progress: Double { min(max(score / 10.0, 0), 1) }

    var body: some View {
        ZStack {
            Circle()
                .stroke(Color(.systemGray5), lineWidth: 8)
                .frame(width: 72, height: 72)

            Circle()
                .trim(from: 0, to: progress)
                .stroke(
                    LinearGradient(colors: [.pink, .purple], startPoint: .topLeading, endPoint: .bottomTrailing),
                    style: StrokeStyle(lineWidth: 8, lineCap: .round)
                )
                .frame(width: 72, height: 72)
                .rotationEffect(.degrees(-90))
                .animation(.easeOut(duration: 0.8), value: progress)

            VStack(spacing: 0) {
                Text(String(format: "%.1f", score))
                    .font(.system(size: 18, weight: .bold, design: .rounded))
                Text("/10")
                    .font(.system(size: 10, weight: .medium))
                    .foregroundColor(.secondary)
            }
        }
    }
}

// MARK: - Correction Card

private struct CorrectionCard: View {
    let correction: CorrectionFeedback.Correction
    @State private var expanded = false

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Button {
                withAnimation(.easeInOut(duration: 0.2)) {
                    expanded.toggle()
                }
            } label: {
                HStack {
                    Image(systemName: "exclamationmark.circle.fill")
                        .foregroundColor(.orange)
                        .font(.subheadline)

                    Text(correction.area)
                        .font(.subheadline.bold())
                        .foregroundColor(.primary)

                    Spacer()

                    Image(systemName: expanded ? "chevron.up" : "chevron.down")
                        .font(.caption.bold())
                        .foregroundColor(.secondary)
                }
                .padding(14)
            }
            .buttonStyle(.plain)

            if expanded {
                Divider()
                    .padding(.horizontal, 14)

                VStack(alignment: .leading, spacing: 10) {
                    VStack(alignment: .leading, spacing: 4) {
                        Text("Issue")
                            .font(.caption.bold())
                            .foregroundColor(.secondary)
                        Text(correction.issue)
                            .font(.subheadline)
                    }

                    VStack(alignment: .leading, spacing: 4) {
                        Text("How to fix")
                            .font(.caption.bold())
                            .foregroundColor(.secondary)
                        Text(correction.howToFix)
                            .font(.subheadline)
                    }
                }
                .padding(14)
                .transition(.move(edge: .top).combined(with: .opacity))
            }
        }
        .background(Color(.secondarySystemBackground))
        .cornerRadius(12)
    }
}
