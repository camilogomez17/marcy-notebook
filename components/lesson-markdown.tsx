import type { Root } from "mdast";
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
      rehypePlugins={[rehypeHighlight]}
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
