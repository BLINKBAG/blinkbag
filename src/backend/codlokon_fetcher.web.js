// src/backend/codlokon_fetcher.web.js
import { Permissions, webMethod } from "wix-web-module";
import wixData from "wix-data";
import { fetch } from "wix-fetch";
import { getSecret } from "wix-secrets-backend";
import crypto from "crypto";

// ============================================================================
// CONFIGURATION & ENDPOIimport { fetch } from "wix-fetch";
import { getSecret } from "wix-secrets-backend";
import crypto from "crypto";

// ============================================================================
// CONFIGURATION & ENDPOINTS
// ============================================================================


// ============================================================================
// SECURITY & HASHING UTILITIES
// ============================================================================

/**
 * Generates a cryptographically secure random nonce.
 */
function generateNonce(bytes = 16) {
    return crypto.randomBytes(bytes).toString("hex");
}

/**
 * Computes a SHA-256 digest of any string or JSON payload.
 */
function hashPayload(payload) {
    const serialized = typeof payload === "string" ? payload : JSON.stringify(payload || {});
    return crypto.createHash(CONFIG.HASH_ALGO).update(serialized, "utf8").digest("hex");
}

/**
 * Builds an HMAC-SHA256 signature binding method, path, timestamp, nonce, and body hash.
 */
function generateHmacSignature({ secret, method, path, timestamp, nonce, bodyHash }) {
    const canonicalString = [
        method.toUpperCase(),
        path,
        String(timestamp),
        nonce,
        bodyHash,
    ].join("\n");

    return crypto
        .createHmac(CONFIG.HASH_ALGO, secret)
        .update(canonicalString, "utf8")
        .digest("hex");
}

/**
 * Constant-time signature verification to prevent timing attacks.
 */
function verifyHmacSignature(expectedHex, receivedHex) {
    if (!expectedHex || !receivedHex || expectedHex.length !== receivedHex.length) {
        return false;
    }
    const expectedBuf = Buffer.from(expectedHex, "hex");
    const receivedBuf = Buffer.from(receivedHex, "hex");
    if (expectedBuf.length !== receivedBuf.length) {
        return false;
    }
    return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

/**
 * Builds authenticated headers for outgoing requests to codlokon.space
 * and beu.colorlightled.com.
 */
async function buildSecureHeaders({ method, path, body, secretName, apiKeySecretName }) {
    const signingSecret = await getSecret(secretName);
    const apiKey = apiKeySecretName ? await getSecret(apiKeySecretName) : null;

    const timestamp = Date.now();
    const nonce = generateNonce(16);
    const bodyHash = hashPayload(body);

    const signature = generateHmacSignature({
        secret: signingSecret,
        method,
        path,
        timestamp,
        nonce,
        bodyHash,
    });

    const headers = {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "X-Codlokon-Timestamp": String(timestamp),
        "X-Codlokon-Nonce": nonce,
        "X-Codlokon-Content-SHA256": bodyHash,
        "X-Codlokon-Signature": signature,
    };

    if (apiKey) {
        headers["Authorization"] = `Bearer ${apiKey}`;
    }

    return { headers, timestamp, nonce, signature };
}

// ============================================================================
// HTTP CLIENT WITH RETRY & BACKOFF
// ============================================================================

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Executes an HTTP request with exponential backoff retries.
 */
async function fetchWithRetry(url, options, maxRetries = CONFIG.MAX_RETRIES) {
    let lastError = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            const response = await fetch(url, options);

            // Retry on 5xx or 429 rate-limit errors
            if ((response.status >= 500 || response.status === 429) && attempt < maxRetries) {
                const delay = CONFIG.RETRY_DELAY_MS * Math.pow(2, attempt - 1);
                console.warn(`Attempt ${attempt} failed (${response.status}) for ${url}. Retrying in ${delay}ms...`);
                await sleep(delay);
                continue;
            }

            const rawText = await response.text();
            let parsedData = null;
            try {
                parsedData = rawText ? JSON.parse(rawText) : null;
            } catch {
                parsedData = rawText;
            }

            return {
                ok: response.ok,
                status: response.status,
                headers: response.headers,
                data: parsedData,
                rawText,
            };
        } catch (err) {
            lastError = err;
            if (attempt < maxRetries) {
                const delay = CONFIG.RETRY_DELAY_MS * Math.pow(2, attempt - 1);
                console.warn(`Network error on attempt ${attempt} for ${url}: ${err.message}. Retrying in ${delay}ms...`);
                await sleep(delay);
            }
        }
    }

    throw new Error(`Request to ${url} failed after ${maxRetries} attempts: ${lastError?.message || "Unknown error"}`);
}

// ============================================================================
// WIX DATA CONNECTION & CACHE HELPERS
// ============================================================================

/**
 * Checks the codlokon_connection record in codlokonautocacheddbs.
 */
async function getConnectionStatus() {
    const queryResult = await wixData
        .query(CONFIG.DB_COLLECTION)
        .eq("title", CONFIG.CONNECTION_TITLE)
        .find({ suppressAuth: true });

    if (!queryResult.items || queryResult.items.length === 0) {
        return { active: false, reason: "MISSING_CONNECTION_RECORD", record: null };
    }

    const record = queryResult.items[0];
    if (record.server_status === "off") {
        return { active: false, reason: "503error", record };
    }

    return { active: true, reason: "ONLINE", record };
}

/**
 * Updates cached metadata and last-sync hash in codlokonautocacheddbs.
 */
async function updateConnectionCache(record, syncMeta) {
    if (!record || !record._id) return;

    const updated = {
        ...record,
        last_sync_at: new Date(),
        last_sync_hash: syncMeta.payloadHash || "",
        last_codlokon_status: syncMeta.codlokonStatus || "unknown",
        last_colorlight_status: syncMeta.colorlightStatus || "unknown",
    };

    try {
        await wixData.update(CONFIG.DB_COLLECTION, updated, { suppressAuth: true });
    } catch (err) {
        console.error("Failed to update codlokon cache record:", err.message);
    }
}

// ============================================================================
// SERVICE CONNECTORS (CODLOKON.SPACE & BEU.COLORLIGHTLED.COM)
// ============================================================================

/**
 * Sends a signed request to codlokon.space.
 */
async function requestCodlokonSpace(path, method = "POST", payload = {}) {
    const url = `${CONFIG.CODLOKON_BASE_URL}${path}`;
    const { headers } = await buildSecureHeaders({
        method,
        path,
        body: payload,
        secretName: "CODLOKON_HMAC_SECRET",
        apiKeySecretName: "CODLOKON_API_KEY",
    });

    const options = {
        method,
        headers,
        ...(method !== "GET" ? { body: JSON.stringify(payload) } : {}),
    };

    const result = await fetchWithRetry(url, options);

    // Optional: verify response signature if codlokon.space returns one
    const respSig = result.headers?.get?.("x-codlokon-signature");
    const respTs = result.headers?.get?.("x-codlokon-timestamp");
    const respNonce = result.headers?.get?.("x-codlokon-nonce");

    if (respSig && respTs && respNonce) {
        const signingSecret = await getSecret("CODLOKON_HMAC_SECRET");
        const expectedSig = generateHmacSignature({
            secret: signingSecret,
            method,
            path,
            timestamp: respTs,
            nonce: respNonce,
            bodyHash: hashPayload(result.rawText),
        });

        if (!verifyHmacSignature(expectedSig, respSig)) {
            throw new Error("Security verification failed: Invalid response signature from codlokon.space");
        }
    }

    return result;
}

/**
 * Sends a signed request to beu.colorlightled.com.
 */
async function requestColorlightBeu(path, method = "GET", payload = null) {
    const url = `${CONFIG.COLORLIGHT_BASE_URL}${path}`;
    const { headers } = await buildSecureHeaders({
        method,
        path,
        body: payload || {},
        secretName: "COLORLIGHT_HMAC_SECRET",
        apiKeySecretName: "COLORLIGHT_API_KEY",
    });

    const options = {
        method,
        headers,
        ...(method !== "GET" && payload ? { body: JSON.stringify(payload) } : {}),
    };

    return fetchWithRetry(url, options);
}

// ============================================================================
// EXPORTED WIX WEB METHODS
// ============================================================================

/**
 * Primary health & essentials check (upgraded version of your original codlokon_run).
 */
export const codlokon_run_admin = webMethod(Permissions.Anyone, async (server = "primary") => {
    try {
        const conn = await getConnectionStatus();
        if (!conn.active) {
            return conn.reason; // Returns "503error" if server_status === "off"
        }

        console.log(`Fetching Essentials for server: ${server}...`);

        const handshakePayload = {
            server,
            source: "blinkbag-velo",
            requestedAt: new Date().toISOString(),
        };

        const codlokonRes = await requestCodlokonSpace("/api/v1/handshake", "POST", handshakePayload);

        return {
            ok: codlokonRes.ok,
            status: codlokonRes.status,
            server,
            data: codlokonRes.data,
            integrityHash: hashPayload(codlokonRes.data),
        };
    } catch (error) {
        console.error("codlokon_run error:", error.message);
        return {
            ok: false,
            error: "503error",
            details: error.message,
        };
    }
});

/**
 * Full pipeline: verifies DB status, fetches data from beu.colorlightled.com,
 * hashes and forwards/syncs it with codlokon.space, and updates the Wix cache.
 */
export const codlokon_syncWithColorlight = webMethod(
    Permissions.Anyone,
    async ({ deviceId = "", colorlightEndpoint = "/api/v1/devices/status", codlokonEndpoint = "/api/v1/sync" } = {}) => {
        const conn = await getConnectionStatus();
        if (!conn.active) {
            return { ok: false, code: conn.reason, message: "Codlokon connection is currently disabled." };
        }

        try {
            // 1. Fetch live data from beu.colorlightled.com
            const clPath = deviceId
                ? `${colorlightEndpoint}?deviceId=${encodeURIComponent(deviceId)}`
                : colorlightEndpoint;

            const colorlightRes = await requestColorlightBeu(clPath, "GET");

            if (!colorlightRes.ok) {
                throw new Error(`Colorlight BEU responded with status ${colorlightRes.status}`);
            }

            // 2. Hash the Colorlight payload for tamper-evident forwarding
            const colorlightHash = hashPayload(colorlightRes.data);

            const syncPayload = {
                origin: CONFIG.COLORLIGHT_BASE_URL,
                deviceId,
                payloadHash: colorlightHash,
                syncedAt: new Date().toISOString(),
                payload: colorlightRes.data,
            };

            // 3. Push signed payload to codlokon.space
            const codlokonRes = await requestCodlokonSpace(codlokonEndpoint, "POST", syncPayload);

            // 4. Persist sync audit metadata in Wix Data
            await updateConnectionCache(conn.record, {
                payloadHash: colorlightHash,
                codlokonStatus: codlokonRes.ok ? "ok" : `error_${codlokonRes.status}`,
                colorlightStatus: colorlightRes.ok ? "ok" : `error_${colorlightRes.status}`,
            });

            return {
                ok: codlokonRes.ok && colorlightRes.ok,
                codlokonStatus: codlokonRes.status,
                colorlightStatus: colorlightRes.status,
                payloadHash: colorlightHash,
                codlokonResponse: codlokonRes.data,
                colorlightData: colorlightRes.data,
            };
        } catch (error) {
            console.error("codlokon_syncWithColorlight failed:", error.message);
            return {
                ok: false,
                error: error.message,
            };
        }
    }
);

/**
 * Verifies an incoming webhook/callback hash from codlokon.space or beu.colorlightled.com.
 */
let CONFIG={CACHE_TTL_MS:1}
export const verifyIncomingSignature = webMethod(
    Permissions.Anyone,
    async ({ source = "codlokon", method = "POST", path = "/", timestamp, nonce, body, signature }) => {
        try {
            const secretName =
                source === "colorlight" ? "COLORLIGHT_HMAC_SECRET" : "CODLOKON_HMAC_SECRET";
            const secret = await getSecret(secretName);

            // Reject stale requests older than 5 minutes (replay attack protection)
            const ageMs = Math.abs(Date.now() - Number(timestamp));
            if (!timestamp || Number.isNaN(ageMs) || ageMs > CONFIG.CACHE_TTL_MS) {
                return { valid: false, reason: "EXPIRED_TIMESTAMP" };
            }

            const expectedSig = generateHmacSignature({
                secret,
                method,
                path,
                timestamp,
                nonce,
                bodyHash: hashPayload(body),
            });

            const valid = verifyHmacSignature(expectedSig, signature);
            return { valid, reason: valid ? "VERIFIED" : "INVALID_SIGNATURE" };
        } catch (error) {
            console.error("Signature verification error:", error.message);
            return { valid: false, reason: "VERIFICATION_ERROR" };
        }
    }
);
 // Import required libraries
// axios is used to make HTTP requests to the URL.
// cheerio is used to parse the HTML response and extract data, much like jQuery.
// const axios = require('axios');
// const cheerio = require('cheerio');

// // The URL of the portal to scrape for version data.
// const url = 'https://nikkisingh111333.github.io/codescript/codebuyportal/codescript.portal.html';

// /**
//  * An asynchronous function to fetch and parse version data from the URL.
//  */
// export async function codescript_fetchVersionData() {
//   try {
//     // Announce the fetching process.
//     console.log(`Fetching data from ${url}...`);

//     // Use axios to perform an HTTP GET request to the specified URL.
//     // 'await' pauses the function execution until the request is complete.
//     //const { data } = await axios.get(url);

//     // Load the HTML content received from the URL into cheerio for parsing.
//     //const $ = cheerio.load(data);

//     // An object to store the extracted product names and their versions.
//     const versions = {};

//     // Use a cheerio selector to find all elements with the class 'card'.
//     // We iterate over each card element found.
//     $('.card').each((index, element) => {
//       // For each card, find the product title and version text.
//       const productTitle = $(element).find('.card-title').text().trim();
      
//       // Find the <p> tag containing "Version:"
//       const versionText = $(element).find('p.card-text').filter(function() {
//         return $(this).text().includes('Version:');
//       }).text().trim();

//       // Check if both a title and version were found.
//       if (productTitle && versionText) {
//         // Extract just the version number by splitting the string and taking the last part.
//         const versionNumber = versionText.split('Version:')[1].trim();
//         // Add the product and its version to our versions object.
//         versions[productTitle] = versionNumber;
//       }
//     });

//     // Check if any version data was found.
//     if (Object.keys(versions).length > 0) {
//       console.log('Successfully fetched version data:');
//       console.log(versions);
//     } else {
//       console.log('Could not find any version data on the page.');
//     }

//   } catch (error) {
//     // Handle potential errors, such as network issues or problems with the URL.
//     console.error('An error occurred while fetching the data:', error.message);
//   }
// }




NTS
// ============================================================================


// ============================================================================
// SECURITY & HASHING UTILITIES
// ============================================================================

/**
 * Generates a cryptographically secure random nonce.
 */
function generateNonce(bytes = 16) {
    return crypto.randomBytes(bytes).toString("hex");
}

/**
 * Computes a SHA-256 digest of any string or JSON payload.
 */
function hashPayload(payload) {
    const serialized = typeof payload === "string" ? payload : JSON.stringify(payload || {});
    return crypto.createHash(CONFIG.HASH_ALGO).update(serialized, "utf8").digest("hex");
}

/**
 * Builds an HMAC-SHA256 signature binding method, path, timestamp, nonce, and body hash.
 */
function generateHmacSignature({ secret, method, path, timestamp, nonce, bodyHash }) {
    const canonicalString = [
        method.toUpperCase(),
        path,
        String(timestamp),
        nonce,
        bodyHash,
    ].join("\n");

    return crypto
        .createHmac(CONFIG.HASH_ALGO, secret)
        .update(canonicalString, "utf8")
        .digest("hex");
}

/**
 * Constant-time signature verification to prevent timing attacks.
 */
function verifyHmacSignature(expectedHex, receivedHex) {
    if (!expectedHex || !receivedHex || expectedHex.length !== receivedHex.length) {
        return false;
    }
    const expectedBuf = Buffer.from(expectedHex, "hex");
    const receivedBuf = Buffer.from(receivedHex, "hex");
    if (expectedBuf.length !== receivedBuf.length) {
        return false;
    }
    return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

/**
 * Builds authenticated headers for outgoing requests to codlokon.space
 * and beu.colorlightled.com.
 */
async function buildSecureHeaders({ method, path, body, secretName, apiKeySecretName }) {
    const signingSecret = await getSecret(secretName);
    const apiKey = apiKeySecretName ? await getSecret(apiKeySecretName) : null;

    const timestamp = Date.now();
    const nonce = generateNonce(16);
    const bodyHash = hashPayload(body);

    const signature = generateHmacSignature({
        secret: signingSecret,
        method,
        path,
        timestamp,
        nonce,
        bodyHash,
    });

    const headers = {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "X-Codlokon-Timestamp": String(timestamp),
        "X-Codlokon-Nonce": nonce,
        "X-Codlokon-Content-SHA256": bodyHash,
        "X-Codlokon-Signature": signature,
    };

    if (apiKey) {
        headers["Authorization"] = `Bearer ${apiKey}`;
    }

    return { headers, timestamp, nonce, signature };
}

// ============================================================================
// HTTP CLIENT WITH RETRY & BACKOFF
// ============================================================================

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Executes an HTTP request with exponential backoff retries.
 */
async function fetchWithRetry(url, options, maxRetries = CONFIG.MAX_RETRIES) {
    let lastError = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            const response = await fetch(url, options);

            // Retry on 5xx or 429 rate-limit errors
            if ((response.status >= 500 || response.status === 429) && attempt < maxRetries) {
                const delay = CONFIG.RETRY_DELAY_MS * Math.pow(2, attempt - 1);
                console.warn(`Attempt ${attempt} failed (${response.status}) for ${url}. Retrying in ${delay}ms...`);
                await sleep(delay);
                continue;
            }

            const rawText = await response.text();
            let parsedData = null;
            try {
                parsedData = rawText ? JSON.parse(rawText) : null;
            } catch {
                parsedData = rawText;
            }

            return {
                ok: response.ok,
                status: response.status,
                headers: response.headers,
                data: parsedData,
                rawText,
            };
        } catch (err) {
            lastError = err;
            if (attempt < maxRetries) {
                const delay = CONFIG.RETRY_DELAY_MS * Math.pow(2, attempt - 1);
                console.warn(`Network error on attempt ${attempt} for ${url}: ${err.message}. Retrying in ${delay}ms...`);
                await sleep(delay);
            }
        }
    }

    throw new Error(`Request to ${url} failed after ${maxRetries} attempts: ${lastError?.message || "Unknown error"}`);
}

// ============================================================================
// WIX DATA CONNECTION & CACHE HELPERS
// ============================================================================

/**
 * Checks the codlokon_connection record in codlokonautocacheddbs.
 */
async function getConnectionStatus() {
    const queryResult = await wixData
        .query(CONFIG.DB_COLLECTION)
        .eq("title", CONFIG.CONNECTION_TITLE)
        .find({ suppressAuth: true });

    if (!queryResult.items || queryResult.items.length === 0) {
        return { active: false, reason: "MISSING_CONNECTION_RECORD", record: null };
    }

    const record = queryResult.items[0];
    if (record.server_status === "off") {
        return { active: false, reason: "503error", record };
    }

    return { active: true, reason: "ONLINE", record };
}

/**
 * Updates cached metadata and last-sync hash in codlokonautocacheddbs.
 */
async function updateConnectionCache(record, syncMeta) {
    if (!record || !record._id) return;

    const updated = {
        ...record,
        last_sync_at: new Date(),
        last_sync_hash: syncMeta.payloadHash || "",
        last_codlokon_status: syncMeta.codlokonStatus || "unknown",
        last_colorlight_status: syncMeta.colorlightStatus || "unknown",
    };

    try {
        await wixData.update(CONFIG.DB_COLLECTION, updated, { suppressAuth: true });
    } catch (err) {
        console.error("Failed to update codlokon cache record:", err.message);
    }
}

// ============================================================================
// SERVICE CONNECTORS (CODLOKON.SPACE & BEU.COLORLIGHTLED.COM)
// ============================================================================

/**
 * Sends a signed request to codlokon.space.
 */
async function requestCodlokonSpace(path, method = "POST", payload = {}) {
    const url = `${CONFIG.CODLOKON_BASE_URL}${path}`;
    const { headers } = await buildSecureHeaders({
        method,
        path,
        body: payload,
        secretName: "CODLOKON_HMAC_SECRET",
        apiKeySecretName: "CODLOKON_API_KEY",
    });

    const options = {
        method,
        headers,
        ...(method !== "GET" ? { body: JSON.stringify(payload) } : {}),
    };

    const result = await fetchWithRetry(url, options);

    // Optional: verify response signature if codlokon.space returns one
    const respSig = result.headers?.get?.("x-codlokon-signature");
    const respTs = result.headers?.get?.("x-codlokon-timestamp");
    const respNonce = result.headers?.get?.("x-codlokon-nonce");

    if (respSig && respTs && respNonce) {
        const signingSecret = await getSecret("CODLOKON_HMAC_SECRET");
        const expectedSig = generateHmacSignature({
            secret: signingSecret,
            method,
            path,
            timestamp: respTs,
            nonce: respNonce,
            bodyHash: hashPayload(result.rawText),
        });

        if (!verifyHmacSignature(expectedSig, respSig)) {
            throw new Error("Security verification failed: Invalid response signature from codlokon.space");
        }
    }

    return result;
}

/**
 * Sends a signed request to beu.colorlightled.com.
 */
async function requestColorlightBeu(path, method = "GET", payload = null) {
    const url = `${CONFIG.COLORLIGHT_BASE_URL}${path}`;
    const { headers } = await buildSecureHeaders({
        method,
        path,
        body: payload || {},
        secretName: "COLORLIGHT_HMAC_SECRET",
        apiKeySecretName: "COLORLIGHT_API_KEY",
    });

    const options = {
        method,
        headers,
        ...(method !== "GET" && payload ? { body: JSON.stringify(payload) } : {}),
    };

    return fetchWithRetry(url, options);
}

// ============================================================================
// EXPORTED WIX WEB METHODS
// ============================================================================

/**
 * Primary health & essentials check (upgraded version of your original codlokon_run).
 */
export const codlokon_run = webMethod(Permissions.Anyone, async (server = "primary") => {
    try {
        const conn = await getConnectionStatus();
        if (!conn.active) {
            return conn.reason; // Returns "503error" if server_status === "off"
        }

        console.log(`Fetching Essentials for server: ${server}...`);

        const handshakePayload = {
            server,
            source: "blinkbag-velo",
            requestedAt: new Date().toISOString(),
        };

        const codlokonRes = await requestCodlokonSpace("/api/v1/handshake", "POST", handshakePayload);

        return {
            ok: codlokonRes.ok,
            status: codlokonRes.status,
            server,
            data: codlokonRes.data,
            integrityHash: hashPayload(codlokonRes.data),
        };
    } catch (error) {
        console.error("codlokon_run error:", error.message);
        return {
            ok: false,
            error: "503error",
            details: error.message,
        };
    }
});

/**
 * Full pipeline: verifies DB status, fetches data from beu.colorlightled.com,
 * hashes and forwards/syncs it with codlokon.space, and updates the Wix cache.
 */
export const codlokon_syncWithColorlight = webMethod(
    Permissions.Anyone,
    async ({ deviceId = "", colorlightEndpoint = "/api/v1/devices/status", codlokonEndpoint = "/api/v1/sync" } = {}) => {
        const conn = await getConnectionStatus();
        if (!conn.active) {
            return { ok: false, code: conn.reason, message: "Codlokon connection is currently disabled." };
        }

        try {
            // 1. Fetch live data from beu.colorlightled.com
            const clPath = deviceId
                ? `${colorlightEndpoint}?deviceId=${encodeURIComponent(deviceId)}`
                : colorlightEndpoint;

            const colorlightRes = await requestColorlightBeu(clPath, "GET");

            if (!colorlightRes.ok) {
                throw new Error(`Colorlight BEU responded with status ${colorlightRes.status}`);
            }

            // 2. Hash the Colorlight payload for tamper-evident forwarding
            const colorlightHash = hashPayload(colorlightRes.data);

            const syncPayload = {
                origin: CONFIG.COLORLIGHT_BASE_URL,
                deviceId,
                payloadHash: colorlightHash,
                syncedAt: new Date().toISOString(),
                payload: colorlightRes.data,
            };

            // 3. Push signed payload to codlokon.space
            const codlokonRes = await requestCodlokonSpace(codlokonEndpoint, "POST", syncPayload);

            // 4. Persist sync audit metadata in Wix Data
            await updateConnectionCache(conn.record, {
                payloadHash: colorlightHash,
                codlokonStatus: codlokonRes.ok ? "ok" : `error_${codlokonRes.status}`,
                colorlightStatus: colorlightRes.ok ? "ok" : `error_${colorlightRes.status}`,
            });

            return {
                ok: codlokonRes.ok && colorlightRes.ok,
                codlokonStatus: codlokonRes.status,
                colorlightStatus: colorlightRes.status,
                payloadHash: colorlightHash,
                codlokonResponse: codlokonRes.data,
                colorlightData: colorlightRes.data,
            };
        } catch (error) {
            console.error("codlokon_syncWithColorlight failed:", error.message);
            return {
                ok: false,
                error: error.message,
            };
        }
    }
);

/**
 * Verifies an incoming webhook/callback hash from codlokon.space or beu.colorlightled.com.
 */
export const verifyIncomingSignature = webMethod(
    Permissions.Anyone,
    async ({ source = "codlokon", method = "POST", path = "/", timestamp, nonce, body, signature }) => {
        try {
            const secretName =
                source === "colorlight" ? "COLORLIGHT_HMAC_SECRET" : "CODLOKON_HMAC_SECRET";
            const secret = await getSecret(secretName);

            // Reject stale requests older than 5 minutes (replay attack protection)
            const ageMs = Math.abs(Date.now() - Number(timestamp));
            if (!timestamp || Number.isNaN(ageMs) || ageMs > CONFIG.CACHE_TTL_MS) {
                return { valid: false, reason: "EXPIRED_TIMESTAMP" };
            }

            const expectedSig = generateHmacSignature({
                secret,
                method,
                path,
                timestamp,
                nonce,
                bodyHash: hashPayload(body),
            });

            const valid = verifyHmacSignature(expectedSig, signature);
            return { valid, reason: valid ? "VERIFIED" : "INVALID_SIGNATURE" };
        } catch (error) {
            console.error("Signature verification error:", error.message);
            return { valid: false, reason: "VERIFICATION_ERROR" };
        }
    }
);
