import { cp, mkdir, rm } from "node:fs/promises";

const files = ["index.html", "styles.css", "manifest.json", "src", "assets"];
await rm("www", { recursive: true, force: true });
await mkdir("www", { recursive: true });
for (const file of files) {
  await cp(file, `www/${file}`, { recursive: true });
}
console.log("Android web assets prepared in www/");
