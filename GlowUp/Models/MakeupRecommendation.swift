import Foundation

struct MakeupRecommendation: Codable, Equatable {
    let skinTone: String
    let faceShape: String
    let foundation: Foundation
    let eyes: Eyes
    let lips: Lips
    let blush: Blush
    let highlighter: Highlighter
    let tips: [String]

    struct Foundation: Codable, Equatable {
        let shade: String
        let coverage: String
        let finish: String
    }

    struct Eyes: Codable, Equatable {
        let eyeshadow: [String]
        let liner: String
        let mascara: String
    }

    struct Lips: Codable, Equatable {
        let color: String
        let finish: String
        let technique: String
    }

    struct Blush: Codable, Equatable {
        let color: String
        let placement: String
    }

    struct Highlighter: Codable, Equatable {
        let placement: String
    }
}
