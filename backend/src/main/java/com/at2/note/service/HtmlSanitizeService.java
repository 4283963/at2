package com.at2.note.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.safety.Safelist;
import org.springframework.stereotype.Service;
import org.owasp.html.PolicyFactory;
import org.owasp.html.Sanitizers;

import java.util.*;
import java.util.regex.Pattern;

@Slf4j
@Service
@RequiredArgsConstructor
public class HtmlSanitizeService {

    private final ObjectMapper objectMapper;

    private static final Set<String> ALLOWED_TAGS = Set.of(
            "div", "p", "span", "img", "br", "hr",
            "b", "strong", "i", "em", "u", "s",
            "h1", "h2", "h3", "h4", "h5", "h6",
            "ul", "ol", "li", "blockquote", "pre", "code"
    );

    private static final Set<String> ALLOWED_ATTRIBUTES = Set.of(
            "class", "style", "src", "alt", "title", "width", "height"
    );

    private static final Set<String> ALLOWED_STYLE_PROPERTIES = Set.of(
            "text-align", "font-weight", "font-style", "font-size",
            "line-height", "letter-spacing", "color", "background-color",
            "margin", "margin-left", "margin-right", "margin-top", "margin-bottom",
            "padding", "padding-left", "padding-right", "padding-top", "padding-bottom",
            "display", "width", "max-width", "height", "max-height",
            "border-radius", "box-shadow", "float", "clear",
            "text-decoration", "text-indent"
    );

    private static final Pattern DANGEROUS_PROTOCOL_PATTERN =
            Pattern.compile("^(javascript|vbscript|data:|mocha|livescript):", Pattern.CASE_INSENSITIVE);

    private static final Pattern EVENT_HANDLER_PATTERN =
            Pattern.compile("^on", Pattern.CASE_INSENSITIVE);

    private static final Pattern STYLE_EXPRESSION_PATTERN =
            Pattern.compile("expression\\(|javascript:|url\\s*\\(\\s*[\"']?(javascript|data)", Pattern.CASE_INSENSITIVE);

    private final PolicyFactory owaspPolicy = Sanitizers.FORMATTING
            .and(Sanitizers.BLOCKS)
            .and(Sanitizers.IMAGES)
            .and(Sanitizers.LINKS)
            .and(Sanitizers.STYLES);

    public String sanitizeJsonTree(Map<String, Object> jsonTree) {
        if (jsonTree == null || jsonTree.isEmpty()) {
            log.warn("Received null or empty JSON tree, returning empty content");
            return "";
        }
        try {
            String html = convertJsonTreeToHtml(jsonTree);
            return sanitizeHtml(html);
        } catch (Exception e) {
            log.error("Failed to sanitize JSON tree", e);
            throw new IllegalArgumentException("JSON 树格式错误，无法解析");
        }
    }

    public String sanitizeHtml(String unsafeHtml) {
        if (unsafeHtml == null || unsafeHtml.isEmpty()) {
            return "";
        }
        String jsoupCleaned = cleanWithJsoup(unsafeHtml);
        String owaspCleaned = cleanWithOwasp(jsoupCleaned);
        String finalCleaned = removeDangerousContent(owaspCleaned);
        log.debug("Sanitization completed. Input length: {}, Output length: {}",
                unsafeHtml.length(), finalCleaned.length());
        return finalCleaned;
    }

    private String cleanWithJsoup(String html) {
        if (html == null || html.isEmpty()) {
            return "";
        }
        Safelist safelist = new Safelist()
                .addTags(ALLOWED_TAGS.toArray(new String[0]))
                .addAttributes(":all", ALLOWED_ATTRIBUTES.toArray(new String[0]))
                .addProtocols("img", "src", "http", "https", "data")
                .addProtocols("a", "href", "http", "https");

        Document document = Jsoup.parse(html);
        document.outputSettings().prettyPrint(false);

        for (Element element : document.getAllElements()) {
            if (!ALLOWED_TAGS.contains(element.tagName().toLowerCase())) {
                element.remove();
                continue;
            }

            List<String> attrsToRemove = new ArrayList<>();
            for (String attr : element.attributes().asList()) {
                String attrName = attr.toLowerCase();
                if (!ALLOWED_ATTRIBUTES.contains(attrName)) {
                    attrsToRemove.add(attr);
                    continue;
                }
                if (EVENT_HANDLER_PATTERN.matcher(attrName).find()) {
                    attrsToRemove.add(attr);
                    continue;
                }
                String attrValue = element.attr(attr);
                if (DANGEROUS_PROTOCOL_PATTERN.matcher(attrValue).find()) {
                    attrsToRemove.add(attr);
                }
            }
            for (String attr : attrsToRemove) {
                element.removeAttr(attr);
            }

            if (element.hasAttr("style")) {
                String style = element.attr("style");
                String cleanedStyle = sanitizeStyle(style);
                if (cleanedStyle.isEmpty()) {
                    element.removeAttr("style");
                } else {
                    element.attr("style", cleanedStyle);
                }
            }

            if ("img".equals(element.tagName().toLowerCase())) {
                String src = element.attr("src");
                if (DANGEROUS_PROTOCOL_PATTERN.matcher(src).find()) {
                    element.remove();
                }
            }
        }

        return Jsoup.clean(document.body().html(), safelist);
    }

    private String sanitizeStyle(String style) {
        if (style == null || style.trim().isEmpty()) {
            return "";
        }

        if (STYLE_EXPRESSION_PATTERN.matcher(style).find()) {
            log.warn("Dangerous style expression detected: {}", style);
            return "";
        }

        StringBuilder cleaned = new StringBuilder();
        String[] declarations = style.split(";");

        for (String declaration : declarations) {
            declaration = declaration.trim();
            if (declaration.isEmpty()) continue;

            String[] parts = declaration.split(":", 2);
            if (parts.length != 2) continue;

            String property = parts[0].trim().toLowerCase();
            String value = parts[1].trim();

            if (!ALLOWED_STYLE_PROPERTIES.contains(property)) {
                continue;
            }

            if (STYLE_EXPRESSION_PATTERN.matcher(value).find()) {
                continue;
            }

            if (DANGEROUS_PROTOCOL_PATTERN.matcher(value).find()) {
                continue;
            }

            if (cleaned.length() > 0) {
                cleaned.append(";");
            }
            cleaned.append(property).append(":").append(value);
        }

        return cleaned.toString();
    }

    private String cleanWithOwasp(String html) {
        return owaspPolicy.sanitize(html);
    }

    private String removeDangerousContent(String html) {
        String cleaned = html;
        cleaned = cleaned.replaceAll("(?i)<script[^>]*>.*?</script>", "");
        cleaned = cleaned.replaceAll("(?i)<iframe[^>]*>.*?</iframe>", "");
        cleaned = cleaned.replaceAll("(?i)<object[^>]*>.*?</object>", "");
        cleaned = cleaned.replaceAll("(?i)<embed[^>]*>.*?</embed>", "");
        cleaned = cleaned.replaceAll("(?i)<form[^>]*>.*?</form>", "");
        cleaned = cleaned.replaceAll("(?i)<input[^>]*>", "");
        cleaned = cleaned.replaceAll("(?i)<textarea[^>]*>.*?</textarea>", "");
        cleaned = cleaned.replaceAll("(?i)<button[^>]*>.*?</button>", "");
        return cleaned;
    }

    @SuppressWarnings("unchecked")
    private String convertJsonTreeToHtml(Map<String, Object> node) {
        if (node == null || node.isEmpty()) {
            return "";
        }

        Object tagObj = node.get("tag");
        if (tagObj == null) {
            return "";
        }
        String tag = tagObj.toString().trim();
        if (tag.isEmpty()) {
            return "";
        }

        StringBuilder html = new StringBuilder();
        html.append("<").append(tag);

        Object attrsObj = node.get("attrs");
        if (attrsObj instanceof Map) {
            Map<?, ?> attrs = (Map<?, ?>) attrsObj;
            for (Map.Entry<?, ?> entry : attrs.entrySet()) {
                if (entry.getKey() == null || entry.getValue() == null) {
                    continue;
                }
                String attrKey = entry.getKey().toString().trim();
                String attrValue = entry.getValue().toString()
                        .replace("&", "&amp;")
                        .replace("\"", "&quot;")
                        .replace("<", "&lt;")
                        .replace(">", "&gt;");
                if (!attrKey.isEmpty()) {
                    html.append(" ").append(attrKey).append("=\"").append(attrValue).append("\"");
                }
            }
        }

        Object styleObj = node.get("style");
        if (styleObj instanceof Map) {
            Map<?, ?> styleMap = (Map<?, ?>) styleObj;
            StringBuilder style = new StringBuilder();
            for (Map.Entry<?, ?> entry : styleMap.entrySet()) {
                if (entry.getKey() == null || entry.getValue() == null) {
                    continue;
                }
                String cssKey = entry.getKey().toString().replaceAll("([A-Z])", "-$1").toLowerCase().trim();
                String cssValue = entry.getValue().toString().trim();
                if (cssKey.isEmpty() || cssValue.isEmpty()) {
                    continue;
                }
                if (style.length() > 0) style.append(";");
                style.append(cssKey).append(":").append(cssValue);
            }
            if (style.length() > 0) {
                String styleValue = style.toString()
                        .replace("&", "&amp;")
                        .replace("\"", "&quot;");
                html.append(" style=\"").append(styleValue).append("\"");
            }
        }

        if (Set.of("img", "br", "hr", "input").contains(tag.toLowerCase())) {
            html.append(" />");
            return html.toString();
        }

        html.append(">");

        Object childrenObj = node.get("children");
        if (childrenObj instanceof List) {
            List<?> children = (List<?>) childrenObj;
            for (Object child : children) {
                if (child == null) {
                    continue;
                }
                if (child instanceof String) {
                    String text = (String) child;
                    html.append(escapeText(text));
                } else if (child instanceof Map) {
                    String childHtml = convertJsonTreeToHtml((Map<String, Object>) child);
                    if (childHtml != null && !childHtml.isEmpty()) {
                        html.append(childHtml);
                    }
                } else {
                    html.append(escapeText(child.toString()));
                }
            }
        }

        html.append("</").append(tag).append(">");
        return html.toString();
    }

    private String escapeText(String text) {
        if (text == null) return "";
        return text
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;");
    }

    public String extractPlainText(String html) {
        if (html == null || html.isEmpty()) {
            return "";
        }
        Document doc = Jsoup.parse(html);
        return doc.text();
    }
}
