/*
 * Anti-bot check for contact forms. When a visitor starts filling a form, the browser fetches a
 * challenge from `<contact url>/challenge` and finds the number whose SHA-256 matches it (well under
 * a second, in small slices so the page stays smooth). The answer goes with the form as `_wb_pow`.
 *
 * Exposes window.wbContactProof = { prime(url), take(url) }. Plain JS with its own SHA-256, so it
 * runs on any page (crypto.subtle is missing on plain-http sites). No dependencies.
 */
(function () {
  "use strict";
  if (typeof window === "undefined" || window.wbContactProof) return;

  /* ---------- SHA-256 of a short ASCII string, as hex ---------- */
  var K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01,
    0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc,
    0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
    0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08,
    0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
    0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  var W = new Array(64);

  function sha256(text) {
    var bytes = [];
    for (var i = 0; i < text.length; i++) bytes.push(text.charCodeAt(i) & 0xff);
    var bitLength = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    for (var shift = 56; shift >= 0; shift -= 8) bytes.push(shift >= 32 ? 0 : (bitLength >>> shift) & 0xff);

    var h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
    var h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    for (var block = 0; block < bytes.length; block += 64) {
      for (var t = 0; t < 16; t++) {
        var j = block + t * 4;
        W[t] = (bytes[j] << 24) | (bytes[j + 1] << 16) | (bytes[j + 2] << 8) | bytes[j + 3];
      }
      for (t = 16; t < 64; t++) {
        var x = W[t - 15], y = W[t - 2];
        var s0 = ((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3);
        var s1 = ((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10);
        W[t] = (W[t - 16] + s0 + W[t - 7] + s1) | 0;
      }
      var a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (t = 0; t < 64; t++) {
        var S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        var temp1 = (h + S1 + ((e & f) ^ (~e & g)) + K[t] + W[t]) | 0;
        var S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        var temp2 = (S0 + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + temp1) | 0; d = c; c = b; b = a; a = (temp1 + temp2) | 0;
      }
      h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0;
      h4 = (h4 + e) | 0; h5 = (h5 + f) | 0; h6 = (h6 + g) | 0; h7 = (h7 + h) | 0;
    }
    var out = "";
    [h0, h1, h2, h3, h4, h5, h6, h7].forEach(function (word) {
      out += ("00000000" + (word >>> 0).toString(16)).slice(-8);
    });
    return out;
  }

  /* ---------- Fetch and solve, one challenge per contact URL ---------- */
  var SLICE = 2000;
  var REFRESH_MARGIN_MS = 5 * 60 * 1000;
  /** The server treats sends faster than 2.5 s after the challenge as scripts; people who are that quick just wait. */
  var MIN_FILL_MS = 3000;
  var pending = Object.create(null);

  function solve(challenge) {
    return new Promise(function (resolve, reject) {
      var n = 0;
      (function step() {
        var end = Math.min(n + SLICE, challenge.maxnumber + 1);
        for (; n < end; n++) {
          if (sha256(challenge.salt + n) === challenge.challenge) {
            resolve(btoa(JSON.stringify({ salt: challenge.salt, number: n, signature: challenge.signature })));
            return;
          }
        }
        if (n > challenge.maxnumber) reject(new Error("unsolved"));
        else setTimeout(step, 0);
      })();
    });
  }

  function start(url) {
    var entry = {
      startedAt: Date.now(),
      expiresAt: Date.now() + 60 * 60 * 1000,
      proof: fetch(url + "/challenge", { headers: { Accept: "application/json" }, cache: "no-store" })
        .then(function (response) {
          if (!response.ok) throw new Error("challenge " + response.status);
          return response.json();
        })
        .then(function (challenge) {
          entry.expiresAt = challenge.expiresAt;
          return solve(challenge);
        }),
    };
    entry.proof.catch(function () {
      if (pending[url] === entry) delete pending[url];
    });
    pending[url] = entry;
    return entry;
  }

  function current(url) {
    var entry = pending[url];
    return entry && Date.now() < entry.expiresAt - REFRESH_MARGIN_MS ? entry : start(url);
  }

  window.wbContactProof = {
    /** Starts solving early, e.g. when the visitor first types in a form. */
    prime: function (url) {
      if (url) current(url);
    },
    /**
     * The answer for one send (null if the check couldn't run; the server then files the message as
     * possible spam rather than losing it). Each answer is used once, so the next send gets a new one.
     */
    take: function (url) {
      if (!url) return Promise.resolve(null);
      var entry = current(url);
      delete pending[url];
      var wait = Math.max(0, entry.startedAt + MIN_FILL_MS - Date.now());
      return entry.proof
        .then(function (proof) {
          return new Promise(function (resolve) {
            setTimeout(function () {
              resolve(proof);
            }, wait);
          });
        })
        .catch(function () {
          return null;
        });
    },
  };
})();
