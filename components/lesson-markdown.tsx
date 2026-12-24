import type { Root } from "mdast";
import type { Element, Root as HtmlRoot } from "hast";
import Markdown, { defaultUrlTransform } from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";
import CodeBlock from "@/components/code-block";
import type { Topic } from "@/lib/curriculum";
import { lessonHref, source } from "@/lib/notebook";

function remarkLesson() {
  return (tree: Root) => {
    const heading = tree.children.findIndex(
      (node) => node.type === "heading" && node.depth === 1,
    );
    if (heading !== -1) tree.children.splice(heading, 1);

    for (const [index, node] of tree.children.entries()) {
      if (node.type !== "html") continue;
      const summary = node.value.match(/^<summary>([\s\S]*?)<\/summary>$/)?.[1];
      if (summary) {
        tree.children[index] = {
          type: "paragraph",
          children: [
            {
              type: "strong",
              children: [
                { type: "text", value: summary.replace(/<[^>]*>/g, "") },
              ],
            },
          ],
        };
        continue;
      }
      if (!/^<(figure|img)[\s>]/i.test(node.value)) continue;
      const image = node.value.match(/<img\s[^>]*>/i)?.[0];
      const url = image?.match(/\ssrc="([^"]+)"/i)?.[1];
      if (!url) continue;

      const alt = image?.match(/\salt="([^"]*)"/i)?.[1] ?? "";
      tree.children[index] = {
        type: "paragraph",
        children: [{ type: "image", url: url.replaceAll("&amp;", "&"), alt }],
      };
    }
  };
}

function element(
  tagName: string,
  properties: Element["properties"],
  children: Element["children"],
): Element {
  return { type: "element", tagName, properties, children };
}

function headingText(node: Element["children"][number]): string {
  if (node.type === "text") return node.value;
  if (node.type === "element") return node.children.map(headingText).join("");
  return "";
}

const headingPunctuation = new RegExp("[^\\p{L}\\p{N} _-]", "gu");

function rehypeArticleContents() {
  return (tree: HtmlRoot) => {
    const contents: Element[] = [];
    const ids = new Set<string>();

    for (const node of tree.children) {
      if (node.type === "element" && /^h[2-6]$/.test(node.tagName)) {
        const title = headingText(node);
        const base =
          title
            .toLowerCase()
            .trim()
            .replace(headingPunctuation, "")
            .replace(/ +/g, "-") || "section";
        let id = base;
        for (let count = 1; ids.has(id); count++) id = base + "-" + count;
        ids.add(id);
        node.properties.id = id;

        if (node.tagName === "h2" || node.tagName === "h3") {
          contents.push(
            element(
              "li",
              {
                className: [
                  node.tagName === "h3"
                    ? "contents-subheading"
                    : "contents-heading",
                ],
              },
              [
                element("a", { href: "#" + id }, [
                  { type: "text", value: title },
                ]),
              ],
            ),
          );
        }
      }
    }

    const article = element(
      "div",
      { className: ["article-text"] },
      tree.children.filter((node) => node.type !== "doctype"),
    );
    const sidebar = contents.length
      ? [
          element(
            "nav",
            { className: ["article-contents"], ariaLabel: "On this page" },
            [
              element("p", {}, [{ type: "text", value: "On this page" }]),
              element("ul", {}, contents),
            ],
          ),
        ]
      : [];

    tree.children = [
      element("div", { className: ["reading-body"] }, [...sidebar, article]),
    ];
  };
}

function resolveUrl(
  value: string,
  lesson: Topic,
  lessons: { has(slug: string): boolean },
) {
  if (
    !lesson.sourceUrl ||
    !value ||
    value.startsWith("#") ||
    !defaultUrlTransform(value)
  ) {
    return defaultUrlTransform(value);
  }

  const resolved = new URL(value, lesson.sourceUrl);
  if (resolved.href.startsWith(source)) {
    const slug =
      resolved.href
        .slice(source.length)
        .split(/[?#]/, 1)[0]
        .replace(/\.md$/, "")
        .replace(/\/$/, "") || "readme";
    if (lessons.has(slug)) return lessonHref(slug) + resolved.hash;
  }
  return resolved.href;
}

export default function LessonMarkdown({
  lesson,
  markdown,
  lessons,
  fragment = false,
}: {
  lesson: Topic;
  markdown: string;
  lessons: { has(slug: string): boolean };
  fragment?: boolean;
}) {
  const body = markdown
    .replace(/^> For the complete documentation index,[^\n]*\n\s*/, "")
    .replace(
      /^( {0,3})(`{3,}|~{3,})[^\n]*\n[\s\S]*?^ {0,3}\2[`~]*[ \t]*(?=\n|$)|^([ \t]*)\{% (\w+)(?: ([^\n]*?))? %\}[ \t]*$/gm,
      (line, _indent, fence, indent, directive, attributes = "") => {
        if (fence) return line;
        if (directive === "tab" || directive === "code") {
          const title = attributes.match(/\btitle="([^"]+)"/)?.[1];
          return title ? indent + "**" + title + "**\n" : "";
        }
        if (directive === "embed") {
          const url = attributes.match(/\burl="<?(https?:[^">\s]+)>?"/)?.[1];
          return url ? indent + "[Open resource](<" + url + ">)" : "";
        }
        return "";
      },
    );

  return (
    <Markdown
      remarkPlugins={[remarkGfm, remarkLesson]}
      rehypePlugins={[rehypeArticleContents, rehypeHighlight]}
      skipHtml
      urlTransform={(value) => {
        try {
          if (fragment && value.startsWith("#")) return lessonHref(lesson.slug) + value;
          return resolveUrl(value, lesson, lessons);
        } catch {
          return defaultUrlTransform(value);
        }
      }}
      components={{
        pre: ({ node, children }) => {
          const code = node?.children.find(
            (child) => child.type === "element" && child.tagName === "code",
          );
          const classes =
            code?.type === "element" ? code.properties.className : undefined;
          const language = Array.isArray(classes)
            ? classes
                .find(
                  (name): name is string =>
                    typeof name === "string" && name.startsWith("language-"),
                )
                ?.slice(9)
            : undefined;
          return (
            <CodeBlock language={language || "Plain text"}>
              {children}
            </CodeBlock>
          );
        },
        img: ({ src, alt }) => (
          // GitBook images retain their published URLs and natural dimensions.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={alt ?? ""} referrerPolicy="no-referrer" />
        ),
      }}
    >
      {body}
    </Markdown>
  );
}
