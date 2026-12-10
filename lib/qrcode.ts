/**
 * Zero-dependency ISO/IEC 18004 QR Code Matrix Generator (Byte mode, ECC Level M, Versions 1–6).
 * Produces a 100% standards-compliant scannable boolean matrix (true = dark module)
 * with zero external runtime dependencies or lockfile impact.
 */

interface VersionSpec {
  version: number;
  size: number;
  dataCodewords: number;
  ecPerBlock: number;
  numBlocks: number;
  alignmentCenters: number[];
}

// ISO/IEC 18004 Table 9 specs for Error Correction Level M (Versions 1–6)
const VERSION_SPECS_M: readonly VersionSpec[] = [
  { version: 1, size: 21, dataCodewords: 16, ecPerBlock: 10, numBlocks: 1, alignmentCenters: [] },
  { version: 2, size: 25, dataCodewords: 28, ecPerBlock: 16, numBlocks: 1, alignmentCenters: [6, 18] },
  { version: 3, size: 29, dataCodewords: 44, ecPerBlock: 26, numBlocks: 1, alignmentCenters: [6, 22] },
  { version: 4, size: 33, dataCodewords: 64, ecPerBlock: 18, numBlocks: 2, alignmentCenters: [6, 26] },
  { version: 5, size: 37, dataCodewords: 86, ecPerBlock: 24, numBlocks: 2, alignmentCenters: [6, 30] },
  { version: 6, size: 41, dataCodewords: 108, ecPerBlock: 16, numBlocks: 4, alignmentCenters: [6, 34] },
];

// GF(256) lookup tables with primitive polynomial x^8 + x^4 + x^3 + x^2 + 1 (0x11d)
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) {
      x ^= 0x11d;
    }
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function buildRsGenerator(degree: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function computeRsRemainder(data: Uint8Array, ecCount: number): Uint8Array {
  const gen = buildRsGenerator(ecCount);
  const rem = new Uint8Array(ecCount);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ rem[0];
    for (let j = 0; j < ecCount - 1; j++) {
      rem[j] = rem[j + 1] ^ gfMul(gen[j + 1], factor);
    }
    rem[ecCount - 1] = gfMul(gen[ecCount], factor);
  }
  return rem;
}

function encodeBytesToCodewords(bytes: Uint8Array, spec: VersionSpec): Uint8Array {
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >>> i) & 1);
    }
  };

  // Byte mode indicator (0100) + 8-bit length (valid for Versions 1–9)
  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  for (let i = 0; i < bytes.length; i++) {
    pushBits(bytes[i], 8);
  }

  const totalDataBits = spec.dataCodewords * 8;
  // Terminator (up to 4 zero bits)
  const termLen = Math.min(4, totalDataBits - bits.length);
  pushBits(0, termLen);

  // Pad to byte boundary
  while (bits.length % 8 !== 0) {
    bits.push(0);
  }

  // Convert bits to data bytes & append alternating pad bytes 0xEC, 0x11
  const data = new Uint8Array(spec.dataCodewords);
  let byteIdx = 0;
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let k = 0; k < 8; k++) {
      b = (b << 1) | bits[i + k];
    }
    data[byteIdx++] = b;
  }

  let padToggle = true;
  while (byteIdx < spec.dataCodewords) {
    data[byteIdx++] = padToggle ? 0xec : 0x11;
    padToggle = !padToggle;
  }

  // Split into equal blocks & compute Reed-Solomon EC codewords
  const dataPerBlock = spec.dataCodewords / spec.numBlocks;
  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];

  for (let b = 0; b < spec.numBlocks; b++) {
    const slice = data.slice(b * dataPerBlock, (b + 1) * dataPerBlock);
    dataBlocks.push(slice);
    ecBlocks.push(computeRsRemainder(slice, spec.ecPerBlock));
  }

  // Interleave data codewords, then EC codewords
  const result = new Uint8Array(
    spec.dataCodewords + spec.numBlocks * spec.ecPerBlock
  );
  let offset = 0;
  for (let i = 0; i < dataPerBlock; i++) {
    for (let b = 0; b < spec.numBlocks; b++) {
      result[offset++] = dataBlocks[b][i];
    }
  }
  for (let i = 0; i < spec.ecPerBlock; i++) {
    for (let b = 0; b < spec.numBlocks; b++) {
      result[offset++] = ecBlocks[b][i];
    }
  }

  return result;
}

function computeFormatBitsM(mask: number): number {
  // ECC Level M = 00 -> 5-bit format data = (0b00 << 3) | mask
  const data = mask & 0x7;
  let rem = data << 10;
  for (let i = 14; i >= 10; i--) {
    if ((rem >>> i) & 1) {
      rem ^= 0x537 << (i - 10);
    }
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function maskCondition(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0:
      return (r + c) % 2 === 0;
    case 1:
      return r % 2 === 0;
    case 2:
      return c % 3 === 0;
    case 3:
      return (r + c) % 3 === 0;
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    default:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
  }
}

function evaluatePenalty(matrix: boolean[][]): number {
  const size = matrix.length;
  let penalty = 0;

  // Rule 1: 5+ consecutive same-color modules in row/col
  for (let r = 0; r < size; r++) {
    let runColor = matrix[r][0];
    let runLen = 1;
    for (let c = 1; c < size; c++) {
      if (matrix[r][c] === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = matrix[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }

  for (let c = 0; c < size; c++) {
    let runColor = matrix[0][c];
    let runLen = 1;
    for (let r = 1; r < size; r++) {
      if (matrix[r][c] === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = matrix[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }

  // Rule 2: 2x2 same-color blocks
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = matrix[r][c];
      if (
        matrix[r][c + 1] === v &&
        matrix[r + 1][c] === v &&
        matrix[r + 1][c + 1] === v
      ) {
        penalty += 3;
      }
    }
  }

  // Rule 4: dark module ratio balance
  let darkCount = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (matrix[r][c]) darkCount++;
    }
  }
  const percent = (darkCount * 100) / (size * size);
  penalty += Math.floor(Math.abs(percent - 50) / 5) * 10;

  return penalty;
}

export function generateQrMatrix(text: string): boolean[][] {
  const utf8Bytes = new TextEncoder().encode(text);
  const spec = VERSION_SPECS_M.find((s) => s.dataCodewords - 2 >= utf8Bytes.length);
  if (!spec) {
    throw new Error("QR payload exceeds supported Version 1–6 capacity.");
  }

  const size = spec.size;
  const codewords = encodeBytesToCodewords(utf8Bytes, spec);

  // Build function-pattern mask & base modules
  const isFunction: boolean[][] = Array.from({ length: size }, () =>
    Array<boolean>(size).fill(false)
  );
  const baseModules: boolean[][] = Array.from({ length: size }, () =>
    Array<boolean>(size).fill(false)
  );

  const setFunctionModule = (r: number, c: number, dark: boolean) => {
    if (r < 0 || r >= size || c < 0 || c >= size) return;
    isFunction[r][c] = true;
    baseModules[r][c] = dark;
  };

  // 1. Finder patterns (7x7) + 1-module white separators
  const drawFinder = (top: number, left: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = top + dr;
        const c = left + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const inOuter =
          dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6 &&
          (dr === 0 || dr === 6 || dc === 0 || dc === 6);
        const inInner = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setFunctionModule(r, c, inOuter || inInner);
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // 2. Alignment patterns (5x5)
  const centers = spec.alignmentCenters;
  for (let i = 0; i < centers.length; i++) {
    for (let j = 0; j < centers.length; j++) {
      const cr = centers[i];
      const cc = centers[j];
      if (isFunction[cr][cc]) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dist = Math.max(Math.abs(dr), Math.abs(dc));
          setFunctionModule(cr + dr, cc + dc, dist !== 1);
        }
      }
    }
  }

  // 3. Timing patterns (row 6 & col 6)
  for (let i = 8; i < size - 8; i++) {
    setFunctionModule(6, i, i % 2 === 0);
    setFunctionModule(i, 6, i % 2 === 0);
  }

  // 4. Reserve format information cells + fixed dark module
  for (let i = 0; i <= 8; i++) {
    if (!isFunction[8][i]) setFunctionModule(8, i, false);
    if (!isFunction[i][8]) setFunctionModule(i, 8, false);
  }
  for (let i = size - 8; i < size; i++) {
    setFunctionModule(8, i, false);
    setFunctionModule(i, 8, false);
  }
  setFunctionModule(size - 8, 8, true);

  // 5. Place data + EC bits in standard upward/downward 2-column zigzag
  const unmasked = baseModules.map((row) => [...row]);
  let bitIndex = 0;
  const totalBits = codewords.length * 8;
  let upward = true;

  for (let rightCol = size - 1; rightCol >= 1; rightCol -= 2) {
    if (rightCol === 6) rightCol = 5;
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (let offset = 0; offset < 2; offset++) {
        const c = rightCol - offset;
        if (isFunction[r][c]) continue;
        let dark = false;
        if (bitIndex < totalBits) {
          const cw = codewords[bitIndex >>> 3];
          dark = ((cw >>> (7 - (bitIndex & 7))) & 1) === 1;
          bitIndex++;
        }
        unmasked[r][c] = dark;
      }
    }
    upward = !upward;
  }

  // 6. Evaluate all 8 masks & apply best mask + BCH format information
  const applyFormatInfo = (mat: boolean[][], mask: number) => {
    const fmt = computeFormatBitsM(mask);
    const bit = (idx: number) => ((fmt >>> idx) & 1) === 1;

    // Top-left horizontal & vertical copy
    const tlCols = [0, 1, 2, 3, 4, 5, 7, 8];
    for (let i = 0; i < tlCols.length; i++) {
      mat[8][tlCols[i]] = bit(14 - i);
    }
    const tlRows = [7, 5, 4, 3, 2, 1, 0];
    for (let i = 0; i < tlRows.length; i++) {
      mat[tlRows[i]][8] = bit(6 - i);
    }

    // Bottom-left vertical & top-right horizontal copy
    for (let i = 0; i < 7; i++) {
      mat[size - 1 - i][8] = bit(14 - i);
    }
    for (let i = 0; i < 8; i++) {
      mat[8][size - 8 + i] = bit(7 - i);
    }
  };

  let bestMatrix: boolean[][] | null = null;
  let bestPenalty = Number.POSITIVE_INFINITY;

  for (let mask = 0; mask < 8; mask++) {
    const candidate = unmasked.map((row, r) =>
      row.map((val, c) =>
        isFunction[r][c] ? val : maskCondition(mask, r, c) ? !val : val
      )
    );
    applyFormatInfo(candidate, mask);
    const score = evaluatePenalty(candidate);
    if (score < bestPenalty) {
      bestPenalty = score;
      bestMatrix = candidate;
    }
  }

  return bestMatrix ?? unmasked;
}
