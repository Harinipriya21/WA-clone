let pc = null;
let localStream = null;
let remoteStream = null;
let onRemoteStreamCb = null;

const rtcConfig = { iceServers: [{ urls: ['stun:stun.l.google.com:19302'] }] };

export const getPeer = () => pc;
export const getLocalStream = () => localStream;
export const getRemoteStream = () => remoteStream;
export const onRemoteStream = (cb) => { onRemoteStreamCb = cb };

export async function ensureMedia(kind) {
  if (!localStream) {
    localStream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: kind === 'video'
    });
  }
  return localStream;
}

export function createPeer() {
  if (pc) return pc;
  pc = new RTCPeerConnection(rtcConfig);
  pc.onicecandidate = (e) => {
    if (e.candidate && pc._onIce) pc._onIce(e.candidate);
  };
  pc.ontrack = (e) => {
    remoteStream = e.streams[0];
    if (onRemoteStreamCb) onRemoteStreamCb(remoteStream);
  };
  return pc;
}

export async function prepareTracks(kind) {
  const stream = await ensureMedia(kind);
  const p = createPeer();
  stream.getTracks().forEach((t) => p.addTrack(t, stream));
  return { p, stream };
}

export async function makeOffer(kind, onIce) {
  const { p } = await prepareTracks(kind);
  p._onIce = onIce;
  const offer = await p.createOffer();
  await p.setLocalDescription(offer);
  return offer;
}

export async function acceptOffer(kind, offer, onIce) {
  const { p } = await prepareTracks(kind);
  p._onIce = onIce;
  await p.setRemoteDescription(new RTCSessionDescription(offer));
  const answer = await p.createAnswer();
  await p.setLocalDescription(answer);
  return answer;
}

export async function acceptAnswer(answer) {
  const p = createPeer();
  await p.setRemoteDescription(new RTCSessionDescription(answer));
}

export async function addIceCandidate(candidate) {
  const p = createPeer();
  if (candidate) await p.addIceCandidate(new RTCIceCandidate(candidate));
}

export function endCall() {
  try {
    if (pc) {
      pc.getSenders().forEach((s) => s.track && s.track.stop());
      pc.close();
    }
  } finally {
    pc = null;
    localStream = null;
    remoteStream = null;
  }
}
