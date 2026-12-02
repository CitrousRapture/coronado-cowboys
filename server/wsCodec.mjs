// ============================================================
// CORONADO COWBOYS — RFC 6455 WEBSOCKET FRAME CODEC
// ============================================================
// Zero-dependency Node.js RFC 6455 WebSocket encoder & stateful stream decoder.
// Handles arbitrary TCP chunk splits, 7/16/64-bit payload lengths, fragmentation
// with interleaved control frames, Ping/Pong/Close frames, and strict DoS caps.

export const MAX_FRAME_BYTES = 65536;
export const MAX_MESSAGE_BYTES = 131072;
export const MAX_BUFFER_BYTES = 196608;
export const MAX_CONTROL_BYTES = 125;

/**
 * Encodes an unmasked server-to-client RFC 6455 WebSocket frame.
 * @param {string|Buffer|Uint8Array} text
 * @param {number} [opcode=0x1]
 * @returns {Buffer}
 */
export function encodeWsFrame(text, opcode = 0x1) {
  const payload = Buffer.isBuffer(text)
    ? text
    : (text instanceof Uint8Array ? Buffer.from(text.buffer, text.byteOffset, text.byteLength) : Buffer.from(String(text ?? ''), 'utf8'));
  const len = payload.length;
  const firstByte = 0x80 | (opcode & 0x0f);
  let header;

  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = firstByte;
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = firstByte;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = firstByte;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }

  return Buffer.concat([header, payload]);
}

function toControlPayload(payload) {
  const raw = Buffer.isBuffer(payload)
    ? payload
    : (payload instanceof Uint8Array
      ? Buffer.from(payload.buffer, payload.byteOffset, payload.byteLength)
      : Buffer.from(String(payload ?? ''), 'utf8'));
  return raw.length > MAX_CONTROL_BYTES ? raw.subarray(0, MAX_CONTROL_BYTES) : raw;
}

/**
 * Encodes an RFC 6455 Ping (0x89) control frame (payload truncated to <= 125 bytes).
 * @param {Buffer|Uint8Array|string} [payload]
 * @returns {Buffer}
 */
export function encodeWsPing(payload = Buffer.alloc(0)) {
  const body = toControlPayload(payload);
  return Buffer.concat([Buffer.from([0x89, body.length]), body]);
}

/**
 * Encodes an RFC 6455 Pong (0x8A) control frame (payload truncated to <= 125 bytes).
 * @param {Buffer|Uint8Array|string} [payload]
 * @returns {Buffer}
 */
export function encodeWsPong(payload = Buffer.alloc(0)) {
  const body = toControlPayload(payload);
  return Buffer.concat([Buffer.from([0x8a, body.length]), body]);
}

/**
 * Encodes an RFC 6455 Close (0x88) control frame with 2-byte big-endian status code
 * and optional UTF-8 reason (truncated to <= 123 bytes).
 * @param {number} [code=1000]
 * @param {string} [reason='']
 * @returns {Buffer}
 */
export function encodeWsClose(code = 1000, reason = '') {
  const statusCode = (Number.isInteger(code) && code >= 0 && code <= 65535) ? code : 1000;
  const reasonRaw = Buffer.from(String(reason || ''), 'utf8');
  const reasonBuf = reasonRaw.length > (MAX_CONTROL_BYTES - 2)
    ? reasonRaw.subarray(0, MAX_CONTROL_BYTES - 2)
    : reasonRaw;
  const payload = Buffer.alloc(2 + reasonBuf.length);
  payload.writeUInt16BE(statusCode, 0);
  if (reasonBuf.length > 0) reasonBuf.copy(payload, 2);
  return Buffer.concat([Buffer.from([0x88, payload.length]), payload]);
}

/**
 * Creates a stateful RFC 6455 WebSocket frame stream decoder.
 * Handles arbitrary TCP chunk splits, fragmented text messages, interleaved
 * control frames, and enforces frame/message/buffer size caps.
 */
export function createWsFrameDecoder({
  maxFrameBytes = MAX_FRAME_BYTES,
  maxMessageBytes = MAX_MESSAGE_BYTES,
  maxBufferBytes = MAX_BUFFER_BYTES
} = {}) {
  let buffer = Buffer.alloc(0);
  let fragChunks = null;
  let fragBytes = 0;
  let fragOpcode = 0;

  function resetState() {
    buffer = Buffer.alloc(0);
    fragChunks = null;
    fragBytes = 0;
    fragOpcode = 0;
  }

  return {
    get bufferedBytes() {
      return buffer.length;
    },

    reset: resetState,

    /**
     * Pushes a raw TCP chunk into the decoder and returns all completed frames/messages.
     * @param {Buffer|Uint8Array} chunk
     * @returns {{ messages: Array<object>, error: { code: number, reason: string } | null }}
     */
    push(chunk) {
      const messages = [];
      if (!chunk || chunk.length === 0) {
        return { messages, error: null };
      }

      const incoming = Buffer.isBuffer(chunk)
        ? chunk
        : Buffer.from(chunk.buffer, chunk.byteOffset, chunk.byteLength);

      if (buffer.length + incoming.length > maxBufferBytes) {
        resetState();
        return { messages, error: { code: 1009, reason: 'Buffer limit exceeded' } };
      }

      buffer = buffer.length === 0 ? incoming : Buffer.concat([buffer, incoming]);
      let offset = 0;

      while (offset + 2 <= buffer.length) {
        const b0 = buffer[offset];
        const b1 = buffer[offset + 1];
        const fin = (b0 & 0x80) !== 0;
        const opcode = b0 & 0x0f;
        const masked = (b1 & 0x80) !== 0;
        const rawLen = b1 & 0x7f;
        let payloadLen = rawLen;
        let pos = offset + 2;

        const isControl = opcode >= 0x8;
        if (isControl && (!fin || rawLen > MAX_CONTROL_BYTES)) {
          resetState();
          return { messages, error: { code: 1002, reason: 'Invalid control frame' } };
        }

        if (rawLen === 126) {
          if (pos + 2 > buffer.length) break;
          payloadLen = buffer.readUInt16BE(pos);
          pos += 2;
        } else if (rawLen === 127) {
          if (pos + 8 > buffer.length) break;
          const bigLen = buffer.readBigUInt64BE(pos);
          pos += 8;
          if (bigLen > BigInt(maxFrameBytes)) {
            resetState();
            return { messages, error: { code: 1009, reason: 'Frame too large' } };
          }
          payloadLen = Number(bigLen);
        }

        if (isControl && payloadLen > MAX_CONTROL_BYTES) {
          resetState();
          return { messages, error: { code: 1002, reason: 'Invalid control frame' } };
        }

        if (payloadLen > maxFrameBytes) {
          resetState();
          return { messages, error: { code: 1009, reason: 'Frame too large' } };
        }

        const maskSize = masked ? 4 : 0;
        if (pos + maskSize + payloadLen > buffer.length) break;

        let maskKey = null;
        if (masked) {
          maskKey = buffer.subarray(pos, pos + 4);
          pos += 4;
        }

        const data = Buffer.allocUnsafe(payloadLen);
        if (masked) {
          for (let i = 0; i < payloadLen; i++) {
            data[i] = buffer[pos + i] ^ maskKey[i & 3];
          }
        } else {
          buffer.copy(data, 0, pos, pos + payloadLen);
        }
        pos += payloadLen;
        offset = pos;

        if (opcode === 0x8) {
          const code = data.length >= 2 ? data.readUInt16BE(0) : 1005;
          const reason = data.length > 2 ? data.subarray(2).toString('utf8') : '';
          messages.push({ close: true, code, reason });
        } else if (opcode === 0x9) {
          messages.push({ ping: data });
        } else if (opcode === 0xa) {
          messages.push({ pong: data });
        } else if (opcode === 0x1 || opcode === 0x2) {
          if (fragChunks !== null) {
            resetState();
            return { messages, error: { code: 1002, reason: 'Unexpected data frame during fragmentation' } };
          }
          if (data.length > maxMessageBytes) {
            resetState();
            return { messages, error: { code: 1009, reason: 'Message too large' } };
          }
          if (fin) {
            if (opcode === 0x1) {
              messages.push({ text: data.toString('utf8') });
            } else {
              messages.push({ binary: data });
            }
          } else {
            fragOpcode = opcode;
            fragChunks = [data];
            fragBytes = data.length;
          }
        } else if (opcode === 0x0) {
          if (fragChunks === null) {
            resetState();
            return { messages, error: { code: 1002, reason: 'Unexpected continuation frame' } };
          }
          fragBytes += data.length;
          if (fragBytes > maxMessageBytes) {
            resetState();
            return { messages, error: { code: 1009, reason: 'Message too large' } };
          }
          fragChunks.push(data);
          if (fin) {
            const full = Buffer.concat(fragChunks, fragBytes);
            const completedOpcode = fragOpcode;
            fragChunks = null;
            fragBytes = 0;
            fragOpcode = 0;
            if (completedOpcode === 0x1) {
              messages.push({ text: full.toString('utf8') });
            } else {
              messages.push({ binary: full });
            }
          }
        } else {
          resetState();
          return { messages, error: { code: 1002, reason: 'Unsupported opcode' } };
        }
      }

      if (offset > 0) {
        buffer = offset >= buffer.length ? Buffer.alloc(0) : Buffer.from(buffer.subarray(offset));
      }

      return { messages, error: null };
    }
  };
}
