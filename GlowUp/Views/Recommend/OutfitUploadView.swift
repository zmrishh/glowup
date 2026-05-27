import SwiftUI

struct OutfitUploadView: View {
    let onConfirm: (UIImage) -> Void
    let onBack: () -> Void

    @State private var selectedImage: UIImage?
    @State private var showPicker = false

    var body: some View {
        VStack(spacing: 0) {
            navigationBar

            ScrollView {
                VStack(spacing: 28) {
                    instructionHeader(
                        step: 2,
                        icon: "tshirt",
                        title: "Your Outfit",
                        subtitle: "Upload a photo of your outfit so the AI can match the makeup to your look and color palette."
                    )

                    imageZone

                    tipsBanner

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
            Button {
                onBack()
            } label: {
                HStack(spacing: 4) {
                    Image(systemName: "chevron.left")
                        .font(.caption.bold())
                    Text("Back")
                }
                .foregroundColor(.secondary)
            }

            Spacer()

            Text("Step 2 of 2")
                .font(.caption.bold())
                .foregroundColor(.secondary)
                .padding(.horizontal, 10)
                .padding(.vertical, 4)
                .background(Color(.systemGray6))
                .cornerRadius(8)
        }
        .padding(.horizontal, 20)
        .padding(.vertical, 14)
        .background(Color(.systemBackground))
        .overlay(Divider(), alignment: .bottom)
    }

    private var imageZone: some View {
        Group {
            if let image = selectedImage {
                ZStack(alignment: .topTrailing) {
                    Image(uiImage: image)
                        .resizable()
                        .scaledToFill()
                        .frame(maxWidth: .infinity)
                        .frame(height: 320)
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
                    Image(systemName: "tshirt")
                        .font(.system(size: 32))
                        .foregroundColor(.purple)
                }

                Text("Tap to add outfit photo")
                    .font(.headline)
                    .foregroundColor(.primary)

                Text("Camera or photo library")
                    .font(.caption)
                    .foregroundColor(.secondary)
            }
            .frame(maxWidth: .infinity)
            .frame(height: 260)
            .background(
                RoundedRectangle(cornerRadius: 20)
                    .strokeBorder(Color.purple.opacity(0.4), style: StrokeStyle(lineWidth: 2, dash: [8]))
                    .background(Color.purple.opacity(0.03).cornerRadius(20))
            )
        }
        .buttonStyle(.plain)
    }

    private var tipsBanner: some View {
        VStack(alignment: .leading, spacing: 10) {
            Label("Tips for best results", systemImage: "lightbulb.fill")
                .font(.subheadline.bold())
                .foregroundColor(.orange)

            VStack(alignment: .leading, spacing: 6) {
                tipRow("Full outfit visible including neckline")
                tipRow("Colors accurate — avoid heavy filters")
                tipRow("Good lighting to capture fabric tones")
            }
        }
        .padding(16)
        .background(Color.orange.opacity(0.06))
        .cornerRadius(12)
    }

    private func tipRow(_ text: String) -> some View {
        HStack(spacing: 8) {
            Circle()
                .fill(Color.orange.opacity(0.6))
                .frame(width: 5, height: 5)
            Text(text)
                .font(.caption)
                .foregroundColor(.secondary)
        }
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
                    Text(selectedImage == nil ? "Choose Photo" : "Analyze ✨")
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
