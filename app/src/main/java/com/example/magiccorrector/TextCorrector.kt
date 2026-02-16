package com.example.magiccorrector

object TextCorrector {
    fun correctText(input: String): String {
        // Mock implementation for v1
        if (input.isBlank()) return input

        var corrected = input
        
        // Simple replacements
        corrected = corrected.replace(Regex("\\bslt\\b", RegexOption.IGNORE_CASE), "Salut")
        corrected = corrected.replace(Regex("\\bj\\b", RegexOption.IGNORE_CASE), "je")
        corrected = corrected.replace(Regex("\\bc\\b", RegexOption.IGNORE_CASE), "c'est")
        corrected = corrected.replace(Regex("\\bkoi\\b", RegexOption.IGNORE_CASE), "quoi")
        corrected = corrected.replace(Regex("\\bcv\\b", RegexOption.IGNORE_CASE), "ça va")
        corrected = corrected.replace(Regex("\\bg\\b", RegexOption.IGNORE_CASE), "j'ai")
        corrected = corrected.replace(Regex("\\bake\\b", RegexOption.IGNORE_CASE), "à quelle")
        
        // Ensure first letter is capitalized
        corrected = corrected.replaceFirstChar { if (it.isLowerCase()) it.titlecase() else it.toString() }

        // Append a signature just to prove it works (can be removed later)
        return "$corrected ✨"
    }
}
