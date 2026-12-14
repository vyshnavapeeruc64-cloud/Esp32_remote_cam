const feed = document.getElementById("cameraFeed");
const placeholder = document.getElementById("placeholder");
const urlInput = document.getElementById("streamUrl");
const connectBtn = document.getElementById("connectBtn");
const disconnectBtn = document.getElementById("disconnectBtn");
const deviceState = document.getElementById("deviceState");
const streamState = document.getElementById("streamState");
const connectionValue = document.getElementById("connectionValue");
const connectionDetail = document.getElementById("connectionDetail");
const helpText = document.getElementById("helpText");

function setStatus(connected, detail) {
  deviceState.textContent = connected ? "Stream requested" : "Not connected";
  streamState.textContent = connected ? "CONNECTING" : "STANDBY";
  connectionValue.textContent = connected ? "Connecting" : "Waiting";
  connectionDetail.textContent = detail;
  connectBtn.disabled = connected;
  disconnectBtn.disabled = !connected;
}

function connect() {
  const url = urlInput.value.trim();
  if (!url) {
    helpText.textContent = "Enter the MJPEG stream URL first, for example http://192.168.1.100/stream.";
    urlInput.focus();
    return;
  }

  try {
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Invalid protocol");
  } catch {
    helpText.textContent = "Please enter a valid http:// or https:// stream URL.";
    return;
  }

  placeholder.hidden = true;
  feed.hidden = false;
  feed.src = url;
  setStatus(true, "Waiting for camera response");
  helpText.textContent = "If the image does not load, check the stream URL and confirm that the camera and this device can reach each other.";
}

function disconnect() {
  feed.removeAttribute("src");
  feed.hidden = true;
  placeholder.hidden = false;
  setStatus(false, "No stream selected");
  helpText.textContent = "Local testing only: your device and ESP32 must be on the same Wi-Fi. Remote access will be added through an authenticated cloud relay.";
}

feed.addEventListener("load", () => {
  deviceState.textContent = "Receiving video";
  streamState.textContent = "LIVE";
  connectionValue.textContent = "Receiving";
  connectionDetail.textContent = "Camera feed loaded";
});

feed.addEventListener("error", () => {
  deviceState.textContent = "Stream unavailable";
  streamState.textContent = "ERROR";
  connectionValue.textContent = "Unavailable";
  connectionDetail.textContent = "Could not load stream";
  connectBtn.disabled = false;
  disconnectBtn.disabled = false;
  helpText.textContent = "The browser could not load this stream. Check the ESP32 endpoint and network access. Some browsers may block HTTP camera feeds when the website is served over HTTPS.";
});

connectBtn.addEventListener("click", connect);
disconnectBtn.addEventListener("click", disconnect);
urlInput.addEventListener("keydown", event => {
  if (event.key === "Enter") connect();
});
