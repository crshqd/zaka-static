const path = require("path");
module.exports = {
  mode: "production",
  target: "web",
  entry: "./src/index.js",
  output: { path: path.resolve(__dirname, "dist"), filename: "[contenthash:10].js", iife: true, clean: true },
  optimization: { minimize: true, concatenateModules: false }
};
