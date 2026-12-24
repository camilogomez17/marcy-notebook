export type Entry = { title: string; href: string; detail?: string };

export function resolveCommand(input: string, rows: Entry[], shelf: boolean) {
  const cmd = input.trim().toLowerCase();
  if (["cd", "cd ..", "cd ~", "home", "exit"].includes(cmd)) return "/";
  if (
    ["ls", "clear", "cd bookshelf", "cd bookshelf/", "bookshelf"].includes(cmd)
  )
    return shelf || cmd.includes("bookshelf") ? "/bookshelf" : "/";
  const name = cmd.replace(/^(open|cd)\s+/, "").replace(/\/$/, "");
  if (/^\d+$/.test(name)) return rows[Number(name) - 1]?.href;
  const match = rows.find(
    (row) => row.title.toLowerCase() === name || row.href === "/books/" + name || row.href === "/" + name,
  );
  if (match) return match.href;
  if (shelf && cmd && !/^(open|cd)(\s|$)/.test(cmd)) {
    const term = input
      .trim()
      .replace(/^(search|grep)(\s+|$)/i, "")
      .trim();
    if (term) return "/bookshelf?q=" + encodeURIComponent(term);
  }
}
