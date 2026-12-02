import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  MAX_FRAME_BYTES,
  MAX_MESSAGE_BYTES,
  MAX_BUFFER_BYTES,
  MAX_CONTROL_BYTES,
  encodeWsFrame,
  encodeWsPing,
  encodeWsPong,
  encodeWsClose,
  createWsFrameDecoder
} from '../server/wsCodec.mjs';

/**
 * Helper to construct a raw RFC 6455 frame with arbitrary fin/opcode/masking.
 */
function buildRawFrame({ fin = true, opcode = 0x1, masked = true, payload = Buffer.alloc(0), forceLen = null }) {
  const data = Buffer.isBuffer(payload) ? payload : Buffer.from(payload, 'utf8');
  const len = forceLen !== null ? forceLen : data.length;
  const b0 = (fin ? 0x80 : 0x00) | (opcode & 0x0f);
  const maskBit = masked ? 0x80 : 0x00;

  let header;
  if (len < 126) {
    header = Buffer.from([b0, maskBit | len]);
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = b0;
    header[1] = maskBit | 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = b0;
    header[1] = maskBit | 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }

  if (!masked) {
    return Buffer.concat([header, data]);
  }
  const maskKey = crypto.randomBytes(4);
  const maskedPayload = Buffer.alloc(data.length);
  for (let i = 0; i < data.length; i++) {
    maskedPayload[i] = data[i] ^ maskKey[i & 3];
  }
  return Buffer.concat([header, maskKey, maskedPayload]);
}

test('wsCodec exports expected RFC 6455 safety constants', () => {
  assert.equal(MAX_FRAME_BYTES, 65536);
  assert.equal(MAX_MESSAGE_BYTES, 131072);
  assert.equal(MAX_BUFFER_BYTES, 196608);
  assert.equal(MAX_CONTROL_BYTES, 125);
});

test('encodeWsFrame encodes 7-bit, 16-bit, and 64-bit lengths and decodes byte-by-byte', () => {
  const shortText = 'Maverick ✈️ Coronado';
  const mediumText = 'A'.repeat(300);
  const largeText = 'B'.repeat(70000);

  const fShort = encodeWsFrame(shortText);
  assert.equal(fShort[0], 0x81);
  assert.equal(fShort[1], Buffer.byteLength(shortText, 'utf8'));

  const fMed = encodeWsFrame(mediumText);
  assert.equal(fMed[0], 0x81);
  assert.equal(fMed[1], 126);
  assert.equal(fMed.readUInt16BE(2), 300);

  const fLarge = encodeWsFrame(largeText);
  assert.equal(fLarge[0], 0x81);
  assert.equal(fLarge[1], 127);
  assert.equal(Number(fLarge.readBigUInt64BE(2)), 70000);

  // Feed masked short + medium frames 1 byte at a time into stateful decoder
  const decoder = createWsFrameDecoder();
  const stream = Buffer.concat([
    buildRawFrame({ opcode: 0x1, masked: true, payload: shortText }),
    buildRawFrame({ opcode: 0x1, masked: true, payload: mediumText })
  ]);

  const received = [];
  for (let i = 0; i < stream.length; i++) {
    const res = decoder.push(stream.subarray(i, i + 1));
    assert.equal(res.error, null);
    received.push(...res.messages);
  }
  assert.equal(received.length, 2);
  assert.equal(received[0].text, shortText);
  assert.equal(received[1].text, mediumText);
  assert.equal(decoder.bufferedBytes, 0);
});

test('decoder handles RFC 6455 multi-frame fragmentation with interleaved Ping and Pong control frames', () => {
  const decoder = createWsFrameDecoder();

  const frag1 = buildRawFrame({ fin: false, opcode: 0x1, masked: true, payload: '{"type":"join_' });
  const ping = buildRawFrame({ fin: true, opcode: 0x9, masked: true, payload: 'hb1' });
  const frag2 = buildRawFrame({ fin: false, opcode: 0x0, masked: true, payload: 'room","roomCode":' });
  const pong = buildRawFrame({ fin: true, opcode: 0xa, masked: true, payload: 'pit' });
  const frag3 = buildRawFrame({ fin: true, opcode: 0x0, masked: true, payload: '"FRAG-9"}' });

  const wire = Buffer.concat([frag1, ping, frag2, pong, frag3]);
  const received = [];

  // Feed in odd 3-byte chunks to stress boundary splits across interleaved frames
  for (let i = 0; i < wire.length; i += 3) {
    const res = decoder.push(wire.subarray(i, i + 3));
    assert.equal(res.error, null);
    received.push(...res.messages);
  }

  assert.equal(received.length, 3);
  assert.ok(Buffer.isBuffer(received[0].ping));
  assert.equal(received[0].ping.toString('utf8'), 'hb1');
  assert.ok(Buffer.isBuffer(received[1].pong));
  assert.equal(received[1].pong.toString('utf8'), 'pit');
  assert.equal(received[2].text, '{"type":"join_room","roomCode":"FRAG-9"}');
});

test('Ping, Pong, and Close encoders round-trip cleanly and enforce control payload caps', () => {
  const decoder = createWsFrameDecoder();
  const oversized = Buffer.alloc(200, 0x78);

  const pingFrame = encodeWsPing(oversized);
  assert.equal(pingFrame[0], 0x89);
  assert.equal(pingFrame[1], MAX_CONTROL_BYTES);

  const pongFrame = encodeWsPong(Buffer.from('alive'));
  assert.equal(pongFrame[0], 0x8a);
  assert.equal(pongFrame[1], 5);

  const closeFrame = encodeWsClose(1001, 'Going away ' + 'z'.repeat(200));
  assert.equal(closeFrame[0], 0x88);
  assert.equal(closeFrame[1], MAX_CONTROL_BYTES);

  const { messages, error } = decoder.push(Buffer.concat([pingFrame, pongFrame, closeFrame]));
  assert.equal(error, null);
  assert.equal(messages.length, 3);
  assert.equal(messages[0].ping.length, MAX_CONTROL_BYTES);
  assert.equal(messages[1].pong.toString('utf8'), 'alive');
  assert.equal(messages[2].close, true);
  assert.equal(messages[2].code, 1001);
  assert.equal(Buffer.byteLength(messages[2].reason, 'utf8'), MAX_CONTROL_BYTES - 2);
});

test('decoder rejects oversized frames (1009), oversized fragmented messages (1009), and buffer overflow (1009)', () => {
  // 1. Frame payloadLen > maxFrameBytes
  const dec1 = createWsFrameDecoder({ maxFrameBytes: 1024, maxMessageBytes: 2048, maxBufferBytes: 4096 });
  const tooBigHeader = buildRawFrame({ opcode: 0x1, masked: true, payload: Buffer.alloc(16), forceLen: 2000 });
  const r1 = dec1.push(tooBigHeader);
  assert.equal(r1.error?.code, 1009);
  assert.match(r1.error.reason, /Frame too large/i);

  // 2. 64-bit length frame > maxFrameBytes
  const dec1b = createWsFrameDecoder();
  const huge64 = buildRawFrame({ opcode: 0x1, masked: true, payload: Buffer.alloc(4), forceLen: 90000 });
  const r1b = dec1b.push(huge64);
  assert.equal(r1b.error?.code, 1009);

  // 3. Fragmented message total > maxMessageBytes
  const dec2 = createWsFrameDecoder({ maxFrameBytes: 100, maxMessageBytes: 150, maxBufferBytes: 1024 });
  assert.equal(dec2.push(buildRawFrame({ fin: false, opcode: 0x1, masked: true, payload: 'a'.repeat(90) })).error, null);
  const r2 = dec2.push(buildRawFrame({ fin: true, opcode: 0x0, masked: true, payload: 'b'.repeat(90) }));
  assert.equal(r2.error?.code, 1009);

  // 4. Buffer limit exceeded
  const dec3 = createWsFrameDecoder({ maxFrameBytes: 1000, maxMessageBytes: 2000, maxBufferBytes: 256 });
  const partialHeader = buildRawFrame({ opcode: 0x1, masked: true, payload: Buffer.alloc(200), forceLen: 500 });
  assert.equal(dec3.push(partialHeader).error, null);
  const r3 = dec3.push(Buffer.alloc(100));
  assert.equal(r3.error?.code, 1009);
  assert.match(r3.error.reason, /Buffer limit exceeded/i);
});

test('decoder rejects invalid control frames and invalid fragmentation sequences with 1002', () => {
  // 1. Fragmented control frame (fin = false on Ping)
  const dec1 = createWsFrameDecoder();
  const fragPing = buildRawFrame({ fin: false, opcode: 0x9, masked: true, payload: 'bad' });
  assert.equal(dec1.push(fragPing).error?.code, 1002);

  // 2. Control frame with payload > 125 bytes
  const dec2 = createWsFrameDecoder();
  const bigPing = buildRawFrame({ fin: true, opcode: 0x9, masked: true, payload: Buffer.alloc(126) });
  assert.equal(dec2.push(bigPing).error?.code, 1002);

  // 3. Unexpected continuation frame when not fragmented
  const dec3 = createWsFrameDecoder();
  const strayCont = buildRawFrame({ fin: true, opcode: 0x0, masked: true, payload: 'oops' });
  assert.equal(dec3.push(strayCont).error?.code, 1002);

  // 4. Nested text frame while already fragmented
  const dec4 = createWsFrameDecoder();
  assert.equal(dec4.push(buildRawFrame({ fin: false, opcode: 0x1, masked: true, payload: 'part1' })).error, null);
  const nestedText = buildRawFrame({ fin: true, opcode: 0x1, masked: true, payload: 'nested' });
  assert.equal(dec4.push(nestedText).error?.code, 1002);
});
