/* Minimal verified MQTT 3.1.1 over WebSocket (WSS) client
   Zero external dependencies, UTF-8 safe, supports retain=true & auto-reconnect.
   Primary: wss://broker.emqx.io:8084/mqtt | Fallback: wss://broker.hivemq.com:8884/mqtt */
(function (root) {
  const BROKERS = [
    'wss://broker.emqx.io:8084/mqtt',
    'wss://broker.hivemq.com:8884/mqtt'
  ];

  const enc = new TextEncoder();
  const dec = new TextDecoder();

  function encodeVarLen(len) {
    const out = [];
    do {
      let b = len % 128;
      len = Math.floor(len / 128);
      if (len > 0) b |= 128;
      out.push(b);
    } while (len > 0);
    return out;
  }

  function encodeStr(str) {
    const b = enc.encode(str);
    return [(b.length >> 8) & 0xff, b.length & 0xff, ...b];
  }

  function buildPacket(typeFlags, body) {
    const vl = encodeVarLen(body.length);
    const pkt = new Uint8Array(1 + vl.length + body.length);
    pkt[0] = typeFlags;
    pkt.set(vl, 1);
    pkt.set(body, 1 + vl.length);
    return pkt;
  }

  function buildConnect(clientId) {
    const body = [
      ...encodeStr('MQTT'),
      0x04,       // Protocol Level 4 (MQTT 3.1.1)
      0x02,       // Clean session
      0x00, 0x3c, // Keep alive = 60s
      ...encodeStr(clientId)
    ];
    return buildPacket(0x10, body);
  }

  function buildSubscribe(packetId, topicFilter) {
    const body = [
      (packetId >> 8) & 0xff, packetId & 0xff,
      ...encodeStr(topicFilter),
      0x00 // QoS 0
    ];
    return buildPacket(0x82, body);
  }

  function buildPublish(topic, payloadStr, retain) {
    const payloadBytes = enc.encode(payloadStr);
    const body = [...encodeStr(topic), ...payloadBytes];
    return buildPacket(retain ? 0x31 : 0x30, body);
  }

  function createClient(opts) {
    const prefix = (opts && opts.prefix) || 'vkcloud_23dec2026_r4';
    const onMessage = (opts && opts.onMessage) || (() => {});
    const onStatus = (opts && opts.onStatus) || (() => {});
    const subscribeFilter = (opts && opts.subscribe) || null;

    let ws = null;
    let brokerIdx = 0;
    let connected = false;
    let closed = false;
    let pingTimer = null;
    let pktId = 1;
    let recvBuf = new Uint8Array(0);
    const outQueue = [];

    function appendBuf(a, b) {
      const c = new Uint8Array(a.length + b.length);
      c.set(a, 0); c.set(b, a.length);
      return c;
    }

    function processBuf() {
      while (recvBuf.length >= 2) {
        const typeFlags = recvBuf[0];
        let mult = 1, remLen = 0, pos = 1, done = false;
        while (pos < recvBuf.length) {
          const b = recvBuf[pos++];
          remLen += (b & 127) * mult;
          if ((b & 128) === 0) { done = true; break; }
          mult *= 128;
          if (pos > 5) { recvBuf = new Uint8Array(0); return; }
        }
        if (!done || recvBuf.length < pos + remLen) return;
        const body = recvBuf.subarray(pos, pos + remLen);
        recvBuf = recvBuf.subarray(pos + remLen);

        const ptype = typeFlags >> 4;
        if (ptype === 2) { // CONNACK
          connected = true;
          onStatus('connected', BROKERS[brokerIdx]);
          if (subscribeFilter) {
            ws.send(buildSubscribe(pktId++, subscribeFilter));
          }
          while (outQueue.length) {
            const item = outQueue.shift();
            ws.send(buildPublish(item.topic, item.payload, item.retain));
          }
        } else if (ptype === 3) { // PUBLISH
          const qos = (typeFlags >> 1) & 0x03;
          const tLen = (body[0] << 8) | body[1];
          const topic = dec.decode(body.subarray(2, 2 + tLen));
          const payloadStart = 2 + tLen + (qos > 0 ? 2 : 0);
          const payload = dec.decode(body.subarray(payloadStart));
          try { onMessage(topic, payload); } catch (_) {}
        }
      }
    }

    function connect() {
      if (closed) return;
      const url = BROKERS[brokerIdx % BROKERS.length];
      onStatus('connecting', url);
      recvBuf = new Uint8Array(0);
      try {
        ws = new WebSocket(url, ['mqtt']);
        ws.binaryType = 'arraybuffer';
      } catch (_) {
        scheduleReconnect();
        return;
      }

      const cid = 'vc_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now().toString(36);
      ws.onopen = () => {
        ws.send(buildConnect(cid));
        clearInterval(pingTimer);
        pingTimer = setInterval(() => {
          if (ws && ws.readyState === 1) ws.send(new Uint8Array([0xc0, 0x00]));
        }, 25000);
      };
      ws.onmessage = ev => {
        if (ev.data instanceof ArrayBuffer) {
          recvBuf = appendBuf(recvBuf, new Uint8Array(ev.data));
          processBuf();
        } else if (ev.data && typeof ev.data.arrayBuffer === 'function') {
          ev.data.arrayBuffer().then(ab => {
            recvBuf = appendBuf(recvBuf, new Uint8Array(ab));
            processBuf();
          });
        }
      };
      ws.onerror = () => {};
      ws.onclose = () => {
        connected = false;
        clearInterval(pingTimer);
        if (!closed) {
          onStatus('reconnecting', url);
          brokerIdx = (brokerIdx + 1) % BROKERS.length;
          scheduleReconnect();
        }
      };
    }

    function scheduleReconnect() {
      setTimeout(() => { if (!closed) connect(); }, 1800);
    }

    function publish(subTopic, objOrStr, retain = true) {
      const fullTopic = prefix + '/' + subTopic;
      const payload = typeof objOrStr === 'string' ? objOrStr : JSON.stringify(objOrStr);
      if (connected && ws && ws.readyState === 1) {
        ws.send(buildPublish(fullTopic, payload, retain));
        return true;
      }
      outQueue.push({ topic: fullTopic, payload, retain });
      return false;
    }

    function close() {
      closed = true;
      clearInterval(pingTimer);
      try { if (ws) ws.close(); } catch (_) {}
    }

    connect();
    return { publish, close, isConnected: () => connected, prefix };
  }

  root.MqttSync = { createClient };
})(typeof window !== 'undefined' ? window : globalThis);
