/* ==========================================================================
   OFFLINE QR CODE GENERATOR & ZIP DOWNLOAD MODULE
   Self-contained ISO/IEC 18004 QR Encoder (Versions 1–10, Level M) + Store ZIP
   ========================================================================== */

((App) => {
  const QRCodeEncoder = (() => {
    const VERSION_EC_M = {
      1:  [26,  16, 10, 1, 16, 0, 0],
      2:  [44,  28, 16, 1, 28, 0, 0],
      3:  [70,  44, 26, 1, 44, 0, 0],
      4:  [100, 64, 18, 2, 32, 0, 0],
      5:  [134, 86, 24, 2, 43, 0, 0],
      6:  [172, 108, 16, 4, 27, 0, 0],
      7:  [196, 124, 18, 4, 31, 0, 0],
      8:  [242, 154, 22, 2, 38, 2, 39],
      9:  [292, 182, 22, 3, 36, 2, 37],
      10: [346, 216, 26, 4, 43, 1, 44]
    };

    const ALIGNMENT_CENTERS = {
      1: [],
      2: [6, 18],
      3: [6, 22],
      4: [6, 26],
      5: [6, 30],
      6: [6, 34],
      7: [6, 22, 38],
      8: [6, 24, 42],
      9: [6, 26, 46],
      10: [6, 28, 50]
    };

    const GF_EXP = new Uint8Array(512);
    const GF_LOG = new Uint8Array(256);
    (() => {
      let x = 1;
      for (let i = 0; i < 255; i += 1) {
        GF_EXP[i] = x;
        GF_LOG[x] = i;
        x <<= 1;
        if (x & 0x100) x ^= 0x11d;
      }
      for (let i = 255; i < 512; i += 1) {
        GF_EXP[i] = GF_EXP[i - 255];
      }
    })();

    function gfMul(a, b) {
      if (a === 0 || b === 0) return 0;
      return GF_EXP[GF_LOG[a] + GF_LOG[b]];
    }

    function rsGeneratorPoly(degree) {
      let poly = [1];
      for (let i = 0; i < degree; i += 1) {
        const next = new Array(poly.length + 1).fill(0);
        const factor = GF_EXP[i];
        for (let j = 0; j < poly.length; j += 1) {
          next[j] ^= poly[j];
          next[j + 1] ^= gfMul(poly[j], factor);
        }
        poly = next;
      }
      return poly;
    }

    function rsRemainder(dataBytes, ecCount) {
      const gen = rsGeneratorPoly(ecCount);
      const res = new Uint8Array(ecCount);
      for (let i = 0; i < dataBytes.length; i += 1) {
        const factor = dataBytes[i] ^ res[0];
        res.copyWithin(0, 1);
        res[ecCount - 1] = 0;
        for (let j = 0; j < ecCount; j += 1) {
          res[j] ^= gfMul(gen[j + 1], factor);
        }
      }
      return res;
    }

    function selectVersion(byteLen) {
      for (let v = 1; v <= 10; v += 1) {
        const charCountBits = v <= 9 ? 8 : 16;
        const totalBitsNeeded = 4 + charCountBits + byteLen * 8;
        const capacityBits = VERSION_EC_M[v][1] * 8;
        if (totalBitsNeeded <= capacityBits) return v;
      }
      throw new Error("URL too long for QR Version 1–10");
    }

    function encodeDataBits(bytes, version) {
      const dataCapacityBytes = VERSION_EC_M[version][1];
      const capacityBits = dataCapacityBytes * 8;
      const bits = [];

      const pushBits = (val, len) => {
        for (let i = len - 1; i >= 0; i -= 1) {
          bits.push((val >>> i) & 1);
        }
      };

      pushBits(0b0100, 4);
      pushBits(bytes.length, version <= 9 ? 8 : 16);
      for (let i = 0; i < bytes.length; i += 1) {
        pushBits(bytes[i], 8);
      }

      const remaining = capacityBits - bits.length;
      const termBits = Math.min(4, remaining);
      for (let i = 0; i < termBits; i += 1) bits.push(0);
      while (bits.length % 8 !== 0) bits.push(0);

      const padBytes = [0xec, 0x11];
      let padIdx = 0;
      while (bits.length < capacityBits) {
        pushBits(padBytes[padIdx % 2], 8);
        padIdx += 1;
      }

      const dataBytes = new Uint8Array(dataCapacityBytes);
      for (let i = 0; i < dataCapacityBytes; i += 1) {
        let b = 0;
        for (let j = 0; j < 8; j += 1) b = (b << 1) | bits[i * 8 + j];
        dataBytes[i] = b;
      }
      return dataBytes;
    }

    function interleaveBlocks(dataBytes, version) {
      const [, , ecPerBlock, b1, d1, b2, d2] = VERSION_EC_M[version];
      const dataBlocks = [];
      const ecBlocks = [];
      let offset = 0;

      for (let i = 0; i < b1; i += 1) {
        const blk = dataBytes.slice(offset, offset + d1);
        offset += d1;
        dataBlocks.push(blk);
        ecBlocks.push(rsRemainder(blk, ecPerBlock));
      }
      for (let i = 0; i < b2; i += 1) {
        const blk = dataBytes.slice(offset, offset + d2);
        offset += d2;
        dataBlocks.push(blk);
        ecBlocks.push(rsRemainder(blk, ecPerBlock));
      }

      const result = [];
      const maxDataLen = Math.max(d1, d2);
      for (let col = 0; col < maxDataLen; col += 1) {
        for (let b = 0; b < dataBlocks.length; b += 1) {
          if (col < dataBlocks[b].length) result.push(dataBlocks[b][col]);
        }
      }
      for (let col = 0; col < ecPerBlock; col += 1) {
        for (let b = 0; b < ecBlocks.length; b += 1) {
          result.push(ecBlocks[b][col]);
        }
      }
      return result;
    }

    function createMatrixWithFunctionPatterns(version) {
      const size = version * 4 + 17;
      const modules = Array.from({ length: size }, () => new Array(size).fill(false));
      const isFunction = Array.from({ length: size }, () => new Array(size).fill(false));

      const setFunc = (r, c, val) => {
        if (r >= 0 && r < size && c >= 0 && c < size) {
          modules[r][c] = val;
          isFunction[r][c] = true;
        }
      };

      const drawFinder = (topR, leftC) => {
        for (let dr = -1; dr <= 7; dr += 1) {
          for (let dc = -1; dc <= 7; dc += 1) {
            const r = topR + dr;
            const c = leftC + dc;
            if (r < 0 || r >= size || c < 0 || c >= size) continue;
            const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
            const dist = Math.max(Math.abs(dr - 3), Math.abs(dc - 3));
            setFunc(r, c, inOuter && (dist === 3 || dist <= 1));
          }
        }
      };

      drawFinder(0, 0);
      drawFinder(0, size - 7);
      drawFinder(size - 7, 0);

      const centers = ALIGNMENT_CENTERS[version];
      for (let i = 0; i < centers.length; i += 1) {
        for (let j = 0; j < centers.length; j += 1) {
          const cr = centers[i];
          const cc = centers[j];
          if ((cr === 6 && cc === 6) || (cr === 6 && cc === size - 7) || (cr === size - 7 && cc === 6)) continue;
          for (let dr = -2; dr <= 2; dr += 1) {
            for (let dc = -2; dc <= 2; dc += 1) {
              const dist = Math.max(Math.abs(dr), Math.abs(dc));
              setFunc(cr + dr, cc + dc, dist === 2 || dist === 0);
            }
          }
        }
      }

      for (let i = 8; i < size - 8; i += 1) {
        const dark = i % 2 === 0;
        setFunc(6, i, dark);
        setFunc(i, 6, dark);
      }

      setFunc(size - 8, 8, true);

      for (let i = 0; i < 9; i += 1) {
        if (!isFunction[8][i]) setFunc(8, i, false);
        if (!isFunction[i][8]) setFunc(i, 8, false);
      }
      for (let i = size - 8; i < size; i += 1) {
        setFunc(8, i, false);
        setFunc(i, 8, false);
      }

      if (version >= 7) {
        for (let i = 0; i < 6; i += 1) {
          for (let j = 0; j < 3; j += 1) {
            setFunc(i, size - 11 + j, false);
            setFunc(size - 11 + j, i, false);
          }
        }
      }

      return { size, modules, isFunction };
    }

    function placeDataBits(modules, isFunction, codewords) {
      const size = modules.length;
      let bitIdx = 0;
      const totalBits = codewords.length * 8;
      let upward = true;

      for (let right = size - 1; right >= 1; right -= 2) {
        if (right === 6) right = 5;
        for (let vert = 0; vert < size; vert += 1) {
          const r = upward ? size - 1 - vert : vert;
          for (let j = 0; j < 2; j += 1) {
            const c = right - j;
            if (!isFunction[r][c]) {
              let bit = false;
              if (bitIdx < totalBits) {
                bit = ((codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) === 1;
                bitIdx += 1;
              }
              modules[r][c] = bit;
            }
          }
        }
        upward = !upward;
      }
    }

    function computeBchFormatInfo(maskId) {
      const data = (0b00 << 3) | maskId;
      let rem = data << 10;
      const poly = 0b10100110111;
      for (let i = 14; i >= 10; i -= 1) {
        if ((rem >>> i) & 1) rem ^= poly << (i - 10);
      }
      return ((data << 10) | rem) ^ 0b101010000010010;
    }

    function computeBchVersionInfo(version) {
      let rem = version << 12;
      const poly = 0b1111100100101;
      for (let i = 17; i >= 12; i -= 1) {
        if ((rem >>> i) & 1) rem ^= poly << (i - 12);
      }
      return (version << 12) | rem;
    }

    function writeFormatAndVersion(modules, version, maskId) {
      const size = modules.length;
      const fmt = computeBchFormatInfo(maskId);

      for (let i = 0; i < 6; i += 1) {
        modules[8][i] = ((fmt >>> (14 - i)) & 1) === 1;
        modules[i][8] = ((fmt >>> i) & 1) === 1;
      }
      modules[8][7] = ((fmt >>> 8) & 1) === 1;
      modules[8][8] = ((fmt >>> 7) & 1) === 1;
      modules[7][8] = ((fmt >>> 6) & 1) === 1;

      for (let i = 0; i < 7; i += 1) modules[size - 1 - i][8] = ((fmt >>> i) & 1) === 1;
      for (let i = 7; i < 15; i += 1) modules[8][size - 15 + i] = ((fmt >>> i) & 1) === 1;

      if (version >= 7) {
        const verBits = computeBchVersionInfo(version);
        for (let i = 0; i < 18; i += 1) {
          const bit = ((verBits >>> i) & 1) === 1;
          const r = Math.floor(i / 3);
          const c = size - 11 + (i % 3);
          modules[r][c] = bit;
          modules[c][r] = bit;
        }
      }
    }

    function maskCondition(maskId, r, c) {
      switch (maskId) {
        case 0: return (r + c) % 2 === 0;
        case 1: return r % 2 === 0;
        case 2: return c % 3 === 0;
        case 3: return (r + c) % 3 === 0;
        case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
        case 5: return ((r * c) % 2 + (r * c) % 3) === 0;
        case 6: return (((r * c) % 2 + (r * c) % 3) % 2) === 0;
        case 7: return (((r + c) % 2 + (r * c) % 3) % 2) === 0;
        default: return false;
      }
    }

    function computePenalty(modules) {
      const size = modules.length;
      let penalty = 0;

      for (let r = 0; r < size; r += 1) {
        let runColor = modules[r][0];
        let runLen = 1;
        for (let c = 1; c < size; c += 1) {
          if (modules[r][c] === runColor) runLen += 1;
          else {
            if (runLen >= 5) penalty += 3 + (runLen - 5);
            runColor = modules[r][c];
            runLen = 1;
          }
        }
        if (runLen >= 5) penalty += 3 + (runLen - 5);
      }

      for (let c = 0; c < size; c += 1) {
        let runColor = modules[0][c];
        let runLen = 1;
        for (let r = 1; r < size; r += 1) {
          if (modules[r][c] === runColor) runLen += 1;
          else {
            if (runLen >= 5) penalty += 3 + (runLen - 5);
            runColor = modules[r][c];
            runLen = 1;
          }
        }
        if (runLen >= 5) penalty += 3 + (runLen - 5);
      }

      for (let r = 0; r < size - 1; r += 1) {
        for (let c = 0; c < size - 1; c += 1) {
          const v = modules[r][c];
          if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) {
            penalty += 3;
          }
        }
      }

      let darkCount = 0;
      for (let r = 0; r < size; r += 1) {
        for (let c = 0; c < size; c += 1) {
          if (modules[r][c]) darkCount += 1;
        }
      }
      const percent = (darkCount * 100) / (size * size);
      penalty += Math.floor(Math.abs(percent - 50) / 5) * 10;
      return penalty;
    }

    function encode(text) {
      const bytes = new TextEncoder().encode(String(text));
      const version = selectVersion(bytes.length);
      const dataBytes = encodeDataBits(bytes, version);
      const codewords = interleaveBlocks(dataBytes, version);
      const { modules, isFunction } = createMatrixWithFunctionPatterns(version);
      placeDataBits(modules, isFunction, codewords);

      let bestPenalty = Infinity;
      let bestMatrix = null;

      for (let maskId = 0; maskId < 8; maskId += 1) {
        const trial = modules.map((row, r) =>
          row.map((val, c) => (!isFunction[r][c] && maskCondition(maskId, r, c) ? !val : val))
        );
        writeFormatAndVersion(trial, version, maskId);
        const penalty = computePenalty(trial);
        if (penalty < bestPenalty) {
          bestPenalty = penalty;
          bestMatrix = trial;
        }
      }

      return bestMatrix || modules;
    }

    return { encode };
  })();

  const ZipBuilder = (() => {
    const crcTable = new Uint32Array(256);
    for (let i = 0; i < 256; i += 1) {
      let c = i;
      for (let k = 0; k < 8; k += 1) {
        c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      }
      crcTable[i] = c >>> 0;
    }

    function crc32(bytes) {
      let crc = 0xffffffff;
      for (let i = 0; i < bytes.length; i += 1) {
        crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
      }
      return (crc ^ 0xffffffff) >>> 0;
    }

    function createStoreZip(files) {
      const encoder = new TextEncoder();
      const localParts = [];
      const centralParts = [];
      let offset = 0;

      files.forEach((file) => {
        const nameBytes = encoder.encode(file.name);
        const data = file.data;
        const crc = crc32(data);

        const localHeader = new ArrayBuffer(30 + nameBytes.length);
        const lv = new DataView(localHeader);
        lv.setUint32(0, 0x04034b50, true);
        lv.setUint16(4, 20, true);
        lv.setUint16(6, 0, true);
        lv.setUint16(8, 0, true);
        lv.setUint16(10, 0, true);
        lv.setUint16(12, 0, true);
        lv.setUint32(14, crc, true);
        lv.setUint32(18, data.length, true);
        lv.setUint32(22, data.length, true);
        lv.setUint16(26, nameBytes.length, true);
        lv.setUint16(28, 0, true);
        new Uint8Array(localHeader, 30).set(nameBytes);

        localParts.push(new Uint8Array(localHeader), data);

        const centralHeader = new ArrayBuffer(46 + nameBytes.length);
        const cv = new DataView(centralHeader);
        cv.setUint32(0, 0x02014b50, true);
        cv.setUint16(4, 20, true);
        cv.setUint16(6, 20, true);
        cv.setUint16(8, 0, true);
        cv.setUint16(10, 0, true);
        cv.setUint16(12, 0, true);
        cv.setUint16(14, 0, true);
        cv.setUint32(16, crc, true);
        cv.setUint32(20, data.length, true);
        cv.setUint32(24, data.length, true);
        cv.setUint16(28, nameBytes.length, true);
        cv.setUint16(30, 0, true);
        cv.setUint16(32, 0, true);
        cv.setUint16(34, 0, true);
        cv.setUint16(36, 0, true);
        cv.setUint32(38, 0, true);
        cv.setUint32(42, offset, true);
        new Uint8Array(centralHeader, 46).set(nameBytes);

        centralParts.push(new Uint8Array(centralHeader));
        offset += 30 + nameBytes.length + data.length;
      });

      const centralSize = centralParts.reduce((sum, p) => sum + p.length, 0);
      const eocd = new ArrayBuffer(22);
      const ev = new DataView(eocd);
      ev.setUint32(0, 0x06054b50, true);
      ev.setUint16(4, 0, true);
      ev.setUint16(6, 0, true);
      ev.setUint16(8, files.length, true);
      ev.setUint16(10, files.length, true);
      ev.setUint32(12, centralSize, true);
      ev.setUint32(16, offset, true);
      ev.setUint16(20, 0, true);

      return new Blob([...localParts, ...centralParts, new Uint8Array(eocd)], {
        type: "application/zip"
      });
    }

    return { createStoreZip };
  })();

  function normalizeBaseUrl(rawUrl) {
    let url = String(rawUrl || "").trim();
    if (!url) url = `${window.location.origin}${window.location.pathname}`;
    try {
      const parsed = new URL(url, window.location.href);
      parsed.searchParams.delete("table");
      const cleanSearch = parsed.searchParams.toString();
      return `${parsed.origin}${parsed.pathname}${cleanSearch ? `?${cleanSearch}` : ""}`;
    } catch (err) {
      return url;
    }
  }

  function resolveQrBaseUrl() {
    const configured = String(App.config.websiteBaseUrl || "").trim();
    const isPlaceholder = !configured || configured === "https://yourwebsite.com/";
    if (!isPlaceholder) {
      return normalizeBaseUrl(configured);
    }
    if (window.location.protocol === "http:" || window.location.protocol === "https:") {
      return normalizeBaseUrl(`${window.location.origin}${window.location.pathname}`);
    }
    return normalizeBaseUrl("https://munendra5singh.github.io/restaurant-menu/");
  }

  function buildTableQrUrl(baseUrl, tableNumber) {
    const clean = normalizeBaseUrl(baseUrl);
    const sep = clean.includes("?") ? "&" : "?";
    return `${clean}${sep}table=${tableNumber}`;
  }

  function drawQrToCanvas(canvas, text, modulePx = 6, quietModules = 4) {
    const matrix = QRCodeEncoder.encode(text);
    const size = matrix.length;
    const fullSize = (size + quietModules * 2) * modulePx;
    canvas.width = fullSize;
    canvas.height = fullSize;

    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, fullSize, fullSize);

    ctx.fillStyle = "#111111";
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if (matrix[r][c]) {
          ctx.fillRect((c + quietModules) * modulePx, (r + quietModules) * modulePx, modulePx, modulePx);
        }
      }
    }
  }

  function createPrintableQrPngCanvas(tableNumber, tableUrl) {
    const qrMatrix = QRCodeEncoder.encode(tableUrl);
    const modules = qrMatrix.length;
    const cardWidth = 600;
    const cardHeight = 720;

    const canvas = document.createElement("canvas");
    canvas.width = cardWidth;
    canvas.height = cardHeight;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, cardWidth, cardHeight);
    ctx.strokeStyle = "#E2D6C8";
    ctx.lineWidth = 6;
    ctx.strokeRect(12, 12, cardWidth - 24, cardHeight - 24);

    ctx.fillStyle = "#C84B31";
    ctx.fillRect(12, 12, cardWidth - 24, 96);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 30px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(App.config.restaurantName, cardWidth / 2, 70, cardWidth - 64);

    const maxQrPx = 440;
    const quiet = 4;
    const modPx = Math.floor(maxQrPx / (modules + quiet * 2));
    const qrDrawSize = (modules + quiet * 2) * modPx;
    const offsetX = Math.floor((cardWidth - qrDrawSize) / 2);
    const offsetY = 132;

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(offsetX, offsetY, qrDrawSize, qrDrawSize);

    ctx.fillStyle = "#000000";
    for (let r = 0; r < modules; r += 1) {
      for (let c = 0; c < modules; c += 1) {
        if (qrMatrix[r][c]) {
          ctx.fillRect(offsetX + (c + quiet) * modPx, offsetY + (r + quiet) * modPx, modPx, modPx);
        }
      }
    }

    ctx.fillStyle = "#241814";
    ctx.font = "bold 40px system-ui, -apple-system, sans-serif";
    ctx.fillText(`TABLE NO: ${tableNumber}`, cardWidth / 2, 622);

    ctx.fillStyle = "#635147";
    ctx.font = "600 20px system-ui, -apple-system, sans-serif";
    ctx.fillText("Scan with Camera or QR App to Order", cardWidth / 2, 666);

    return canvas;
  }

  function triggerDownloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function setQrStatusMessage(message, isError = false) {
    const el = document.getElementById("qr-status-message");
    if (!el) return;
    if (!message) {
      el.textContent = "";
      el.classList.add("hidden");
      el.classList.remove("is-success", "is-error");
      return;
    }
    el.textContent = message;
    el.classList.remove("hidden", "is-success", "is-error");
    el.classList.add(isError ? "is-error" : "is-success");
  }

  function parseTotalTablesInput() {
    const maxTables = App.constants.MAX_SETTINGS_TABLES;
    const input = document.getElementById("qr-total-tables-input");
    const raw = String(input?.value || "").trim();
    if (!/^\d+$/.test(raw)) {
      return { valid: false, error: `Enter a valid whole number between 1 and ${maxTables}.` };
    }
    const count = parseInt(raw, 10);
    if (Number.isNaN(count) || count < 1 || count > maxTables) {
      return { valid: false, error: `Total tables must be between 1 and ${maxTables}.` };
    }
    return { valid: true, count };
  }

  function generateTableQrCodes() {
    const parsed = parseTotalTablesInput();
    if (!parsed.valid) {
      setQrStatusMessage(parsed.error, true);
      return null;
    }

    const count = parsed.count;
    App.config.totalTables = count;
    App.settings.saveEffectiveSettings();

    const baseUrl = resolveQrBaseUrl();
    const previewGrid = document.getElementById("qr-preview-grid");
    previewGrid.replaceChildren();

    const items = [];
    try {
      for (let tableNum = 1; tableNum <= count; tableNum += 1) {
        const tableUrl = buildTableQrUrl(baseUrl, tableNum);
        const canvas = document.createElement("canvas");
        canvas.className = "qr-preview-canvas";
        canvas.setAttribute("aria-label", `QR Code for Table ${tableNum}`);
        drawQrToCanvas(canvas, tableUrl, 4, 3);

        const padded = String(tableNum).padStart(2, "0");
        const card = document.createElement("div");
        card.className = "qr-preview-card";

        const label = document.createElement("div");
        label.className = "qr-preview-label";
        label.textContent = `Table ${padded}`;

        const urlEl = document.createElement("div");
        urlEl.className = "qr-preview-url";
        urlEl.textContent = tableUrl;

        const dlSingleBtn = document.createElement("button");
        dlSingleBtn.type = "button";
        dlSingleBtn.className = "btn-qr-dl";
        dlSingleBtn.textContent = "Download PNG";
        dlSingleBtn.addEventListener("click", () => {
          const printCanvas = createPrintableQrPngCanvas(tableNum, tableUrl);
          printCanvas.toBlob((blob) => {
            if (!blob) {
              setQrStatusMessage(`Could not encode PNG for Table ${tableNum}.`, true);
              return;
            }
            triggerDownloadBlob(blob, `Table-${padded}.png`);
            setQrStatusMessage(`Downloaded Table-${padded}.png`, false);
          }, "image/png");
        });

        card.appendChild(canvas);
        card.appendChild(label);
        card.appendChild(urlEl);
        card.appendChild(dlSingleBtn);
        previewGrid.appendChild(card);

        items.push({ tableNumber: tableNum, url: tableUrl });
      }
    } catch (err) {
      App.state.generatedQrItems = [];
      previewGrid.replaceChildren();
      previewGrid.classList.add("hidden");
      setQrStatusMessage(err?.message || "Failed to generate QR codes.", true);
      return null;
    }

    App.state.generatedQrItems = items;
    previewGrid.classList.remove("hidden");
    setQrStatusMessage(`Generated ${count} QR code${count === 1 ? "" : "s"} (Table 1–${count}).`, false);
    return items;
  }

  async function handleDownloadAllQrZip() {
    const parsed = parseTotalTablesInput();
    if (!parsed.valid) {
      setQrStatusMessage(parsed.error, true);
      return;
    }

    let items = App.state.generatedQrItems;
    if (!Array.isArray(items) || items.length !== parsed.count) {
      items = generateTableQrCodes();
      if (!items || items.length === 0) return;
    }

    const btn = document.getElementById("download-all-qr-btn");
    const originalText = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Preparing ZIP...";

    try {
      const files = [];
      for (let i = 0; i < items.length; i += 1) {
        const item = items[i];
        const printCanvas = createPrintableQrPngCanvas(item.tableNumber, item.url);
        const blob = await new Promise((resolve) => printCanvas.toBlob(resolve, "image/png"));
        if (!blob) {
          throw new Error(`Could not encode PNG image for Table ${item.tableNumber}.`);
        }
        const bytes = new Uint8Array(await blob.arrayBuffer());
        const padded = String(item.tableNumber).padStart(2, "0");
        files.push({ name: `Table-${padded}.png`, data: bytes });
      }

      const zipBlob = ZipBuilder.createStoreZip(files);
      triggerDownloadBlob(zipBlob, "table-qr-codes.zip");
      const msg = `Downloaded ${items.length} QR code${items.length === 1 ? "" : "s"} in table-qr-codes.zip.`;
      setQrStatusMessage(msg, false);
      App.ui.showToast(msg);
    } catch (err) {
      setQrStatusMessage(err?.message || "Failed to package QR codes into ZIP.", true);
    } finally {
      btn.disabled = false;
      btn.textContent = originalText;
    }
  }

  App.qrCode = {
    QRCodeEncoder,
    ZipBuilder,
    setQrStatusMessage,
    generateTableQrCodes,
    handleDownloadAllQrZip
  };
})(window.RestaurantApp = window.RestaurantApp || {});
