const fs = require("fs");
const path = require("path");

// Read the JSON file
const jsonPath = "./scripts/narbit-variables.json";
const jsonData = JSON.parse(fs.readFileSync(jsonPath, "utf8"));

// Build a color lookup map from Tailwind Colors
function buildColorLookup() {
  const tailwindColors = jsonData.find((item) => item["Tailwind Colors"]);
  if (!tailwindColors?.["Tailwind Colors"]?.modes?.["Mode 1"]) return {};

  const mode1 = tailwindColors["Tailwind Colors"].modes["Mode 1"];
  const lookup = {};

  // Helper to recursively extract colors
  function extractColors(obj, prefix = "") {
    if (typeof obj !== "object" || obj === null) return;

    Object.keys(obj).forEach((key) => {
      const value = obj[key];
      if (value && value.$value && typeof value.$value === "string") {
        const fullKey = prefix ? `${prefix}.${key}` : key;
        lookup[fullKey] = value.$value;
      } else if (typeof value === "object" && value !== null) {
        extractColors(value, prefix ? `${prefix}.${key}` : key);
      }
    });
  }

  extractColors(mode1);
  return lookup;
}

const colorLookup = buildColorLookup();

// Resolve color references like {slate.50} or {base.white}
function resolveColor(value) {
  if (typeof value !== "string") return value;

  // Check if it's a reference like {slate.50}
  const refMatch = value.match(/^\{([^}]+)\}$/);
  if (refMatch) {
    const ref = refMatch[1];
    // Try to find in lookup
    if (colorLookup[ref]) {
      return colorLookup[ref];
    }
    // Try with base prefix
    if (colorLookup[`base.${ref}`]) {
      return colorLookup[`base.${ref}`];
    }
    // Try direct key
    const parts = ref.split(".");
    if (parts.length === 2) {
      const [colorName, shade] = parts;
      if (colorLookup[`${colorName}.${shade}`]) {
        return colorLookup[`${colorName}.${shade}`];
      }
    }
    return null;
  }

  return value;
}

// Helper function to convert rgba to rgb (removing alpha for solid colors)
function normalizeColor(color) {
  if (!color) return null;

  if (color.startsWith("rgba")) {
    const match = color.match(/rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/);
    if (match) {
      const [, r, g, b, a] = match;
      if (a === "1" || parseFloat(a) === 1) {
        return `rgb(${r}, ${g}, ${b})`;
      }
      return color; // Keep rgba if alpha < 1
    }
  }

  return color;
}

// Extract values from JSON structure
function extractValue(obj) {
  if (typeof obj === "string") return resolveColor(obj);
  if (obj && obj.$value) {
    const value = resolveColor(obj.$value);
    return normalizeColor(value);
  }
  return null;
}

// Get radius value from Primitives
function getRadius() {
  const primitives = jsonData.find((item) => item.Primitives);
  if (primitives?.Primitives?.modes?.["Mode 1"]?.radius?.radius) {
    const radiusObj = primitives.Primitives.modes["Mode 1"].radius.radius;
    // Check if there's a codeSyntax with WEB value
    if (radiusObj.$codeSyntax?.WEB) {
      // Extract from rounded-lg which is 8px = 0.5rem
      return "0.5rem";
    }
  }
  return "0.5rem"; // Default
}

// Get shadcn/ui colors for a specific mode
function getShadcnColors(mode) {
  const shadcn = jsonData.find((item) => item["shadcn/ui"]);
  if (!shadcn?.["shadcn/ui"]?.modes?.[mode]) return {};

  const modeData = shadcn["shadcn/ui"].modes[mode];
  const colors = {};

  // Extract sidebar colors
  if (modeData.sidebar) {
    const sidebar = modeData.sidebar;
    if (sidebar.background)
      colors["sidebar"] = extractValue(sidebar.background);
    if (sidebar.foreground)
      colors["sidebar-foreground"] = extractValue(sidebar.foreground);
    if (sidebar.primary)
      colors["sidebar-primary"] = extractValue(sidebar.primary);
    if (sidebar["primary-foreground"])
      colors["sidebar-primary-foreground"] = extractValue(
        sidebar["primary-foreground"]
      );
    if (sidebar.accent) colors["sidebar-accent"] = extractValue(sidebar.accent);
    if (sidebar["accent-foreground"])
      colors["sidebar-accent-foreground"] = extractValue(
        sidebar["accent-foreground"]
      );
    if (sidebar.border) colors["sidebar-border"] = extractValue(sidebar.border);
    if (sidebar.ring) colors["sidebar-ring"] = extractValue(sidebar.ring);
  }

  // Extract main colors
  const mainColorKeys = [
    "background",
    "foreground",
    "card",
    "card-foreground",
    "popover",
    "popover-foreground",
    "primary",
    "primary-foreground",
    "hover:primary",
    "secondary",
    "secondary-foreground",
    "hover:secondary",
    "muted",
    "muted-foreground",
    "accent",
    "accent-foreground",
    "destructive",
    "destructive-foreground",
    "hover:destructive",
    "border",
    "input",
    "ring",
  ];

  mainColorKeys.forEach((key) => {
    if (modeData[key]) {
      const value = extractValue(modeData[key]);
      if (value) {
        // Remove hover: prefix for CSS variable name
        const cssKey = key.replace(/^hover:/, "");
        colors[cssKey] = value;
      }
    }
  });

  return colors;
}

// Generate CSS variables
function generateCSS() {
  const radius = getRadius();
  const lightColors = getShadcnColors("light/slate");
  const darkColors = getShadcnColors("dark/slate");

  // Helper to format CSS variable
  const formatVar = (name, value) => {
    if (!value) return "";
    return `  --${name}: ${value};`;
  };

  const lightVars = Object.entries(lightColors)
    .map(([key, value]) => formatVar(key, value))
    .filter(Boolean)
    .join("\n");

  const darkVars = Object.entries(darkColors)
    .map(([key, value]) => formatVar(key, value))
    .filter(Boolean)
    .join("\n");

  return {
    radius,
    lightVars,
    darkVars,
    lightColorCount: Object.keys(lightColors).length,
    darkColorCount: Object.keys(darkColors).length,
  };
}

// Main execution
try {
  const { radius, lightVars, darkVars, lightColorCount, darkColorCount } =
    generateCSS();

  // Read current globals.css
  const cssPath = path.join(__dirname, "../src/styles/globals.css");
  let cssContent = fs.readFileSync(cssPath, "utf8");

  // Find and replace :root section
  const rootStart = cssContent.indexOf(":root {");
  const rootEnd = cssContent.indexOf("\n}", rootStart) + 2;

  if (rootStart !== -1 && rootEnd > rootStart) {
    const beforeRoot = cssContent.substring(0, rootStart);
    const afterRoot = cssContent.substring(rootEnd);
    const newRoot = `:root {\n  --radius: ${radius};\n${lightVars}\n}`;
    cssContent = beforeRoot + newRoot + afterRoot;
  } else {
    console.warn("⚠️  Could not find :root block to replace");
  }

  // Find and replace .dark section
  const darkStart = cssContent.indexOf(".dark {");
  const darkEnd = cssContent.indexOf("\n}", darkStart) + 2;

  if (darkStart !== -1 && darkEnd > darkStart) {
    const beforeDark = cssContent.substring(0, darkStart);
    const afterDark = cssContent.substring(darkEnd);
    const newDark = `.dark {\n${darkVars}\n}`;
    cssContent = beforeDark + newDark + afterDark;
  } else {
    console.warn("⚠️  Could not find .dark block to replace");
  }

  // Write back
  fs.writeFileSync(cssPath, cssContent, "utf8");

  console.log("✅ Theme updated successfully!");
  console.log(`   Radius: ${radius}`);
  console.log(`   Light colors: ${lightColorCount} variables`);
  console.log(`   Dark colors: ${darkColorCount} variables`);
} catch (error) {
  console.error("❌ Error generating theme:", error);
  process.exit(1);
}
