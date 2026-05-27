import SwiftUI

struct SelfieUploadView: View {
    let recommendation: MakeupRecommendation
    let onConfirm: (UIImage) -> Void
    let onCancel: () -> Void

    @State private var selectedImage: UIImage?
    @State private var showPicker = false

    var body: some View {
        VStack(spacing: 0) {
            navigationBar

            ScrollView {
                VStack(spacing: 28) {
                    instructionHeader(
                        step: 1,
                        icon: "camera.fill",
                        title: "Upload Your Selfie",
                        subtitle: "Take a photo after applying the recommended makeup so the AI can evaluate your work."
                    )

                    reminderCard

                    imageZone

                    Spacer(minLength: 24)
                }
                .padding(.horizontal, 24)
                .padding(.top, 8)
            }

            bottomBar
        }
        .sheet(isPresented: $showPicker) {
            ImageSourceSheet(selectedImage: $selectedImage)
                .presentationDetents([.height(260)])
        }
    }

    // MARK: - Subviews

    private var navigationBar: some View {
        HStack {
            Button("Cancel", action: onCancel)
                .foregroundColor(.secondary)
            Spacer()
            Text("Makeup Check")
                .font(.headline)
            Spacer()
            Button("Cancel") {}
                .hidden()
        }
        .padding(.horizontal, 20)
        .padding(.vertical, 14)
        .background(Color(.systemBackground))
        .overlay(Divider(), alignment: .bottom)
    }

    private var reminderCard: some View {
        HStack(alignment: .top, spacing: 12) {
            Image(systemName: "checkmark.circle.fill")
                .foregroundColor(.green)
                .font(.title3)

            VStack(alignment: .leading, spacing: 4) {
                Text("Based on your recommendation")
                    .font(.caption.bold())
                    .foregroundColor(.secondary)
                Text("\(recommendation.skinTone.capitalized) · \(recommendation.faceShape.capitalized) face · \(recommendation.lips.color)")
                    .font(.subheadline)
                    .lineLimit(2)
            }
        }
        .padding(14)
        .background(Color.green.opacity(0.07))
        .cornerRadius(12)
    }

    private var imageZone: some View {
        Group {
            if let image = selectedImage {
                ZStack(alignment: .topTrailing) {
                    Image(uiImage: image)
                        .resizable()
                        .scaledToFill()
                        .frame(maxWidth: .infinity)
                        .frame(height: 360)
                        .clipShape(RoundedRectangle(cornerRadius: 20))

                    Button {
                        selectedImage = nil
                    } label: {
                        Image(systemName: "xmark.circle.fill")
                            .font(.title2)
                            .foregroundColor(.white)
                            .shadow(radius: 4)
                    }
                    .padding(12)
                }
            } else {
                uploadPlaceholder
            }
        }
    }

    private var uploadPlaceholder: some View {
        Button {
            showPicker = true
        } label: {
            VStack(spacing: 16) {
                ZStack {
                    Circle()
                        .fill(Color.purple.opacity(0.1))
                        .frame(width: 80, height: 80)
                    Image(systemName: "camera.fill")
                        .font(.system(size: 32))
                        .foregroundColor(.purple)
                }

                Text("Tap to take your selfie")
                    .font(.headline)
                    .foregroundColor(.primary)

                Text("Camera or photo library")
                    .font(.caption)
                    .foregroundColor(.secondary)
            }
            .frame(maxWidth: .infinity)
            .frame(height: 280)
            .background(
                RoundedRectangle(cornerRadius: 20)
                    .strokeBorder(Color.purple.opacity(0.4), style: StrokeStyle(lineWidth: 2, dash: [8]))
                    .background(Color.purple.opacity(0.03).cornerRadius(20))
            )
        }
        .buttonStyle(.plain)
    }

    private var bottomBar: some View {
        VStack(spacing: 0) {
            Divider()
            HStack(spacing: 16) {
                if selectedImage != nil {
                    Button("Change Photo") {
                        showPicker = true
                    }
                    .foregroundColor(.secondary)
                }

                Button {
                    if let image = selectedImage {
                        onConfirm(image)
                    } else {
                        showPicker = true
                    }
                } label: {
                    Text(selectedImage == nil ? "Take Selfie" : "Get Feedback ✨")
                        .font(.headline)
                        .foregroundColor(.white)
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 16)
                        .background(
                            LinearGradient(colors: [.purple, .pink], startPoint: .leading, endPoint: .trailing)
                        )
                        .cornerRadius(14)
                }
            }
            .padding(.horizontal, 24)
            .padding(.vertical, 16)
            .background(Color(.systemBackground))
        }
    }
}
