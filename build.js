//Build script p Empaqueta JS, copia estáticos y prepara dist/ para el netfily

const fs = require("fs");
const path = require("path");
const esbuild = require("esbuild");

const ROOT = path.resolve(__dirname);
const DIST = path.join(ROOT, "dist");

async function clean() {
  if (fs.existsSync(DIST)) {
    fs.rmSync(DIST, { recursive: true, force: true });
  }
}

async function copyStatic() {
  fs.mkdirSync(DIST, { recursive: true });

  // Copiar y ajustar index.html para que cargue el bundle
  const indexHtml = fs.readFileSync(path.join(ROOT, "index.html"), "utf-8");
  const adjusted = indexHtml.replace(
    /<script src="js\/main\.js" type="module"><\/script>/,
    '<script src="js/bundle.js" type="module"></script>',
  );
  fs.writeFileSync(path.join(DIST, "index.html"), adjusted, "utf-8");

  // Copiar CSS + assets.
  fs.cpSync(path.join(ROOT, "css"), path.join(DIST, "css"), {
    recursive: true,
  });

  // Copiar netlify config (
  if (fs.existsSync(path.join(ROOT, "netlify.toml"))) {
    fs.copyFileSync(
      path.join(ROOT, "netlify.toml"),
      path.join(DIST, "netlify.toml"),
    );
  }
}

async function bundleJS() {
  const outDir = path.join(DIST, "js");
  fs.mkdirSync(outDir, { recursive: true });

  await esbuild.build({
    entryPoints: [path.join(ROOT, "js", "main.js")],
    bundle: true,
    minify: true,
    sourcemap: true,
    outfile: path.join(outDir, "bundle.js"),
    target: ["es2020"],
    format: "esm",
  });
}

async function run() {
  await clean();
  await copyStatic();
  await bundleJS();
  console.log("✅ Build completado en dist/");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
