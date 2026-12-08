import type { Root } from "mdast";
import type { Element, Root as HtmlRoot } from "hast";
import Markdown, { defaultUrlTransform } from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";
import { lessonHref, lessons, source, type Topic } from "@/lib/curriculum";

function remarkLesson() {
  return (tree: Root) => {
    const heading = tree.children.findIndex((node) => node.type === "heading" && node.depth === 1);
    if (heading !== -1) tree.children.splice(heading, 1);

    for (const [index, node] of tree.children.entries()) {
      if (node.type !== "html") continue;
      const summary = node.value.match(/^<summary>([\s\S]*?)<\/summary>$/)?.[1];
      if (summary) {
        tree.children[index] = {
          type: "paragraph",
          children: [{
            type: "strong",
            children: [{ type: "text", value: summary.replace(/<[^>]*>/g, "") }],
          }],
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

function element(tagName: string, properties: Element["properties"], children: Element["children"]): Element {
  return { type: "element", tagName, properties, children };
}

function headingText(node: Element["children"][number]): string {
  if (node.type === "text") return node.value;
  if (node.type === "element") return node.children.map(headingText).join("");
  return "";
}

const headingPunctuation = new RegExp("[^\\p{L}\\p{N} _-]", "gu");

function rehypeReadingSections() {
  return (tree: HtmlRoot) => {
    const sections: Element[] = [];
    const contents: Element[] = [];
    const ids = new Set<string>();
    let current = element("section", { className: ["reading-section"] }, []);

    for (const node of tree.children) {
      if (node.type === "element" && /^h[2-6]$/.test(node.tagName)) {
        const title = headingText(node);
        const base = title.toLowerCase().trim().replace(headingPunctuation, "").replace(/ +/g, "-") || "section";
        let id = base;
        for (let count = 1; ids.has(id); count++) id = base + "-" + count;
        ids.add(id);
        node.properties.id = id;

        if (node.tagName === "h2" || node.tagName === "h3") {
          if (current.children.some((child) => child.type === "element")) sections.push(current);
          current = element("section", { className: ["reading-section"], ariaLabelledBy: [id] }, []);
          contents.push(element("li", { className: [node.tagName === "h3" ? "contents-subheading" : "contents-heading"] }, [
            element("a", { href: "#" + id }, [{ type: "text", value: title }]),
          ]));
        }
      }

      if (node.type === "element" || node.type === "text") current.children.push(node);
    }

    if (current.children.length) sections.push(current);

    const stream = element("div", { className: ["reading-sections"], tabIndex: 0, role: "region", ariaLabel: "Lesson text" }, sections);
    const sidebar = contents.length ? [element("nav", { className: ["article-contents"], ariaLabel: "On this page" }, [
      element("p", {}, [{ type: "text", value: "On this page" }]),
      element("ul", {}, contents),
    ])] : [];

    tree.children = [element("div", { className: ["reading-body"] }, [...sidebar, stream])];
  };
}

function resolveUrl(value: string, lesson: Topic) {
  if (!value || value.startsWith("#") || !defaultUrlTransform(value)) {
    return defaultUrlTransform(value);
  }

  const resolved = new URL(value, lesson.sourceUrl);
  if (resolved.href.startsWith(source)) {
    const slug = resolved.href.slice(source.length).split(/[?#]/, 1)[0]
      .replace(/\.md$/, "").replace(/\/$/, "") || "readme";
    if (lessons.has(slug)) return lessonHref(slug) + resolved.hash;
  }
  return resolved.href;
}

export default function LessonMarkdown({ lesson, markdown }: { lesson: Topic; markdown: string }) {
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
      rehypePlugins={[rehypeReadingSections, rehypeHighlight]}
      skipHtml
      urlTransform={(value) => {
        try {
          return resolveUrl(value, lesson);
        } catch {
          return defaultUrlTransform(value);
        }
      }}
      components={{
        img: ({ src, alt }) => (
          // GitBook images retain their published URLs and natural dimensions.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={alt ?? ""} loading="lazy" referrerPolicy="no-referrer" />
        ),
      }}
    >
      {body}
    </Markdown>
  );
}
