import Foundation

struct CorrectionFeedback: Codable {
    let overallScore: Double
    let wellDone: [String]
    let corrections: [Correction]

    struct Correction: Codable, Identifiable {
        var id: String { area }
        let area: String
        let issue: String
        let howToFix: String
    }
}
