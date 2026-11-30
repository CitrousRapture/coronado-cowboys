// ============================================================
// THE PIT: TRANSPORT ABSTRACTION (LOCAL AI + 2-TAB BROADCASTCHANNEL PVP)
// ============================================================
// Cleanly decouples the Pit match simulation from networking so Phase 3 can
// drop in a WebSocketRoomTransport (1v1 -> 8-16 FFA) with zero combat rewrite.

import { computeAiPilotInput } from './pitCombatBalance.js';

/**
 * Local AI Sparring transport: instant 1v1 against an AI pilot flying any card.
 */
export function createLocalAiTransport(opponentCard) {
  return {
    kind: 'local_ai',
    role: 'host',
    roomCode: 'AI-SPARRING',
    getOpponentCard: () => opponentCard,
    sampleRemoteInput(aiJet, playerJet, matchState) {
      return computeAiPilotInput(aiJet, playerJet, matchState);
    },
    sendLocalInput() {},
    broadcastSnapshot() {},
    sendMatchEnd() {},
    onSnapshot() {},
    onMatchReady(cb) {
      setTimeout(() => cb({ opponentCard, role: 'host' }), 10);
    },
    onMatchEnd() {},
    close() {}
  };
}

/**
 * Local 2-Tab Human PvP transport via browser BroadcastChannel API.
 * Open the game in two browser tabs, enter the same Room Code (e.g. PIT-1),
 * Host in Tab 1 and Join in Tab 2 for real-time 2-player head-to-head PvP!
 */
export function createBroadcastChannelTransport({ roomCode = 'PIT-1', role = 'host', localCard }) {
  const cleanCode = String(roomCode || 'PIT-1').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '') || 'PIT-1';
  const channelName = `coronado_pit_room_${cleanCode}`;
  const hasBc = typeof BroadcastChannel !== 'undefined';
  const bc = hasBc ? new BroadcastChannel(channelName) : null;

  let remoteInput = { ix: 0, iy: 0, ab: false, swap: false, flare: false, fire: true };
  let opponentCard = null;
  let readyFired = false;
  let readyCb = null;
  let snapCb = null;
  let endCb = null;
  let helloTimer = null;

  const post = (msg) => {
    if (!bc) return;
    try { bc.postMessage(msg); } catch (_) {}
  };

  if (bc) {
    bc.onmessage = (ev) => {
      const msg = ev && ev.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'pit_hello' && msg.role !== role) {
        opponentCard = msg.card;
        post({ type: 'pit_ack', role, card: localCard });
        if (!readyFired && readyCb) {
          readyFired = true;
          if (helloTimer) { clearInterval(helloTimer); helloTimer = null; }
          readyCb({ opponentCard, role });
        }
      } else if (msg.type === 'pit_ack' && msg.role !== role) {
        opponentCard = msg.card;
        if (!readyFired && readyCb) {
          readyFired = true;
          if (helloTimer) { clearInterval(helloTimer); helloTimer = null; }
          readyCb({ opponentCard, role });
        }
      } else if (msg.type === 'pit_input' && role === 'host') {
        remoteInput = msg.input || remoteInput;
      } else if (msg.type === 'pit_snapshot' && role === 'guest') {
        if (snapCb) snapCb(msg.snapshot);
      } else if (msg.type === 'pit_match_end' && role === 'guest') {
        if (endCb) endCb(msg.result);
      }
    };

    // Periodically announce presence until peer connects
    post({ type: 'pit_hello', role, card: localCard });
    helloTimer = setInterval(() => {
      if (!readyFired) post({ type: 'pit_hello', role, card: localCard });
    }, 500);
  }

  return {
    kind: 'broadcast_channel',
    role,
    roomCode: cleanCode,
    getOpponentCard: () => opponentCard,
    sampleRemoteInput() {
      const out = { ...remoteInput };
      // Clear edge-triggered flags after consumption
      remoteInput.swap = false;
      remoteInput.flare = false;
      return out;
    },
    sendLocalInput(input) {
      if (role === 'guest') post({ type: 'pit_input', input });
    },
    broadcastSnapshot(snapshot) {
      if (role === 'host') post({ type: 'pit_snapshot', snapshot });
    },
    sendMatchEnd(result) {
      if (role === 'host') post({ type: 'pit_match_end', result });
    },
    onMatchReady(cb) {
      readyCb = cb;
      if (readyFired && opponentCard) cb({ opponentCard, role });
    },
    onSnapshot(cb) { snapCb = cb; },
    onMatchEnd(cb) { endCb = cb; },
    close() {
      if (helloTimer) { clearInterval(helloTimer); helloTimer = null; }
      if (bc) { try { bc.close(); } catch (_) {} }
    }
  };
}
