"use strict";

(function () {
  const WASM_ZBIN_URL = "index.wasm.zbin?v=cd89e31886";
  const PCK_URL = "index.pck?v=85e85e413d";
  const RAW_WASM_BYTES = "39514754";
  const origFetch = window.fetch.bind(window);

  window.fetch = function (input, init) {
    const url = typeof input === "string" ? input : (input && input.url ? input.url : "");

    if (/(?:^|\/)index\.wasm(?:\?.*)?$/.test(url)) {
      const zbinUrl = url.replace(/index\.wasm(?:\?.*)?$/, WASM_ZBIN_URL);
      return origFetch(zbinUrl, init).then(function (resp) {
        if (!resp.ok) {
          return resp;
        }
        const headers = new Headers(resp.headers);
        headers.set("Content-Type", "application/wasm");
        headers.set("Content-Length", RAW_WASM_BYTES);
        headers.delete("Content-Encoding");
        const decompressed = resp.body.pipeThrough(new DecompressionStream("gzip"));
        return new Response(decompressed, {
          status: resp.status,
          statusText: resp.statusText,
          headers: headers,
        });
      });
    }

    if (/(?:^|\/)index\.pck(?:\?.*)?$/.test(url)) {
      const pckUrl = url.replace(/index\.pck(?:\?.*)?$/, PCK_URL);
      return origFetch(pckUrl, init);
    }

    return origFetch(input, init);
  };
})();
