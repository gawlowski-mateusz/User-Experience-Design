package pl.recipebox.common;

import java.text.Normalizer;
import java.util.Locale;

/**
 * Proste dopasowanie słów z uwzględnieniem polskiej odmiany:
 * „pieczarki” pasuje do „pieczarkami”, „ziemniaki” do „ziemniaków”, „mąka” do „mąkę”.
 */
public final class TextMatch {

    private TextMatch() {
    }

    public static String norm(String s) {
        if (s == null) {
            return "";
        }
        return Normalizer.normalize(s, Normalizer.Form.NFC).toLowerCase(Locale.forLanguageTag("pl")).trim();
    }

    /** Rdzeń słowa: odcina końcówkę fleksyjną (1–2 litery) w słowach dłuższych niż 3 litery. */
    public static String stem(String word) {
        String w = norm(word);
        if (w.length() > 5) {
            return w.substring(0, w.length() - 2);
        }
        if (w.length() > 3) {
            return w.substring(0, w.length() - 1);
        }
        return w;
    }

    /** Czy któreś słowo tekstu ma wspólny rdzeń ze słowem {@code token}. */
    public static boolean containsWord(String text, String token) {
        String t = norm(token);
        if (t.isEmpty()) {
            return true;
        }
        String hay = norm(text);
        if (hay.contains(t)) {
            return true;
        }
        String ts = stem(t);
        for (String w : hay.split("[^\\p{L}0-9%]+")) {
            if (w.isEmpty()) {
                continue;
            }
            if (w.startsWith(ts) || t.startsWith(stem(w)) && stem(w).length() >= 3) {
                return true;
            }
        }
        return false;
    }

    /** Czy tekst zawiera wszystkie słowa frazy (każde z uwzględnieniem odmiany). */
    public static boolean containsPhrase(String text, String phrase) {
        String p = norm(phrase);
        if (p.isEmpty()) {
            return true;
        }
        if (norm(text).contains(p)) {
            return true;
        }
        for (String word : p.split("\\s+")) {
            if (!containsWord(text, word)) {
                return false;
            }
        }
        return true;
    }
}
