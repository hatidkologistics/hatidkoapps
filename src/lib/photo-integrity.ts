export type VerificationStatus =
  | "pending_review"
  | "flagged_for_tamper_check"
  | "verified"
  | "rejected";

export interface PhotoIntegrityResult {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
  sha256Hex: string;
  isDuplicate: boolean;
  riskScore: number; // 0 (clean) to 100 (high risk)
  status: VerificationStatus;
  flags: string[];
  checkedAt: string;
}

export interface PhotoIntegrityOptions {
  minWidth?: number;
  minHeight?: number;
  maxSizeBytes?: number;
  knownHashes?: Set<string> | string[];
}

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const SUSPICIOUS_NAME_PATTERNS = [
  /screenshot/i,
  /screen[_\-\s]?shot/i,
  /picsart/i,
  /canva/i,
  /photoshop/i,
  /\bpsd\b/i,
  /rembg/i,
  /midjourney/i,
  /dall[-_]?e/i,
  /flux/i,
  /ai[_\-\s]?gen/i,
  /edited/i,
  /final[_\-\s]?v?\d/i,
];

async function computeSha256Hex(buffer: ArrayBuffer): Promise<string> {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const digest = await crypto.subtle.digest("SHA-256", buffer);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  // Fallback non-cryptographic hash if subtle crypto is unavailable
  const bytes = new Uint8Array(buffer);
  let hash = 2166136261;
  for (let i = 0; i < bytes.length; i++) {
    hash ^= bytes[i];
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

function loadImageDimensions(
  file: File,
): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Hindi mabasa ang imahe o sira ang file."));
    };
    img.src = url;
  });
}

export async function inspectPhotoIntegrity(
  file: File,
  options: PhotoIntegrityOptions = {},
): Promise<PhotoIntegrityResult> {
  const minWidth = options.minWidth ?? 640;
  const minHeight = options.minHeight ?? 480;
  const maxSizeBytes = options.maxSizeBytes ?? 8 * 1024 * 1024; // 8 MB
  const knownHashes =
    options.knownHashes instanceof Set
      ? options.knownHashes
      : new Set(options.knownHashes ?? []);

  const flags: string[] = [];
  let riskScore = 0;

  if (!ALLOWED_TYPES.has(file.type)) {
    flags.push(`Hindi suportadong format (${file.type || "unknown"}). Gumamit ng JPG, PNG, o WEBP.`);
    riskScore += 50;
  }

  if (file.size <= 0) {
    flags.push("Walang laman ang file.");
    riskScore += 60;
  } else if (file.size > maxSizeBytes) {
    flags.push("Lumampas sa 8 MB ang laki ng file.");
    riskScore += 25;
  } else if (file.size < 25 * 1024) {
    flags.push("Sobrang baba ng file size — posibleng thumbnail o cropped/compressed copy.");
    riskScore += 25;
  }

  for (const pattern of SUSPICIOUS_NAME_PATTERNS) {
    if (pattern.test(file.name)) {
      flags.push(`Kahina-hinalang filename (${file.name}) — posibleng screenshot o edited image.`);
      riskScore += 25;
      break;
    }
  }

  // Check if file timestamp is unusually old or future-dated
  const now = Date.now();
  if (file.lastModified > now + 5 * 60 * 1000) {
    flags.push("Future-dated ang file timestamp.");
    riskScore += 20;
  }

  const buffer = await file.arrayBuffer();
  const sha256Hex = await computeSha256Hex(buffer);
  const isDuplicate = knownHashes.has(sha256Hex);
  if (isDuplicate) {
    flags.push("Duplicate photo hash — na-upload na ang eksaktong file na ito.");
    riskScore += 45;
  }

  let width = 0;
  let height = 0;
  if (file.type.startsWith("image/")) {
    try {
      const dims = await loadImageDimensions(file);
      width = dims.width;
      height = dims.height;

      if (width < minWidth || height < minHeight) {
        flags.push(`Mababang resolution (${width}x${height}). Kailangan kahit ${minWidth}x${minHeight}.`);
        riskScore += 25;
      }

      // Common phone screenshot aspect ratios when paired with screenshot naming
      const ratio = height > 0 ? width / height : 0;
      if ((ratio > 2.0 || ratio < 0.45) && /screen/i.test(file.name)) {
        flags.push("Screenshot-like aspect ratio detected.");
        riskScore += 15;
      }
    } catch {
      flags.push("Hindi ma-decode ang image dimensions.");
      riskScore += 40;
    }
  }

  // Very low bytes-per-pixel often indicates heavy re-encoding / AI upscaling artifacts
  if (width > 0 && height > 0) {
    const bpp = file.size / (width * height);
    if (bpp < 0.08) {
      flags.push("Sobrang baba ng detail density — posibleng re-saved o heavily compressed.");
      riskScore += 15;
    }
  }

  riskScore = Math.min(100, riskScore);

  let status: VerificationStatus = "pending_review";
  if (!ALLOWED_TYPES.has(file.type) || file.size <= 0 || riskScore >= 75) {
    status = "rejected";
  } else if (riskScore >= 35 || isDuplicate) {
    status = "flagged_for_tamper_check";
  }

  return {
    fileName: file.name,
    mimeType: file.type || "unknown",
    sizeBytes: file.size,
    width,
    height,
    sha256Hex,
    isDuplicate,
    riskScore,
    status,
    flags,
    checkedAt: new Date().toISOString(),
  };
}
