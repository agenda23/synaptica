import esbuild from "esbuild";
import process from "process";
import builtins from "builtin-modules";

const prod = process.argv[2] === "production";

const sharedConfig = {
    bundle: true,
    external: [
        "obsidian",
        "electron",
        "@codemirror/autocomplete",
        "@codemirror/collab",
        "@codemirror/commands",
        "@codemirror/language",
        "@codemirror/lint",
        "@codemirror/search",
        "@codemirror/state",
        "@codemirror/view",
        "@lezer/common",
        "@lezer/highlight",
        "@lezer/lr",
        ...builtins,
    ],
    logLevel: "info",
    sourcemap: prod ? false : "inline",
    treeShaking: true,
};

// JS バンドル
const jsContext = await esbuild.context({
    ...sharedConfig,
    entryPoints: ["src/main.ts"],
    format: "cjs",
    target: "es2018",
    outfile: "main.js",
    jsx: "automatic",
    jsxImportSource: "react",
});

// CSS バンドル
const cssContext = await esbuild.context({
    ...sharedConfig,
    entryPoints: ["src/styles/main.css"],
    outfile: "styles.css",
});

if (prod) {
    await Promise.all([jsContext.rebuild(), cssContext.rebuild()]);
    process.exit(0);
} else {
    await Promise.all([jsContext.watch(), cssContext.watch()]);
}
