import { icon } from './icons';
import { escapeHtml } from './markup';

export type SettingsTab = 'folders' | 'audio' | 'recording' | 'general';

export interface SettingsDeviceView {
  id: string;
  label: string;
}

export interface SettingsViewState {
  tab: SettingsTab;
  // Folders & Storage
  libraryMode: 'folder' | 'files' | null;
  libraryName: string | null;
  libraryBusy: boolean;
  exportsMode: 'folder' | 'browser';
  exportsFolder: string | null;
  cacheInfo: string;
  clearArmed: boolean;
  // Audio I/O & Engine
  inputs: SettingsDeviceView[];
  outputs: SettingsDeviceView[];
  inputDeviceId: string;
  outputDeviceId: string;
  outputSupported: boolean;
  latencyMode: 'low' | 'balanced' | 'high';
  monitoring: boolean;
  rawMicInput: boolean;
  micActive: boolean;
  micError: string | null;
  // Recording & Metronome
  metronomeVolume: number;
  countInBars: 0 | 1 | 2;
  defaultBpm: number;
  sampleRate: number;
  // General & Screen
  wakeLock: boolean;
  wakeSupported: boolean;
  wakeStatus: string;
}

function toggleMarkup(kind: 'monitoring' | 'rawMic' | 'wakeLock', on: boolean, disabled = false): string {
  const label = kind === 'monitoring' ? 'Input monitoring' : kind === 'rawMic' ? 'Raw Mic Input (Disable Noise/Echo Processing)' : 'Keep screen awake';
  return `<button type="button" class="switch ${on ? 'is-on' : ''}" role="switch" aria-checked="${on}" data-settings-toggle="${kind}" aria-label="${escapeHtml(label)}" ${disabled ? 'disabled' : ''}><span class="switch-thumb"></span></button>`;
}

function deviceOptions(devices: SettingsDeviceView[], selectedId: string): string {
  const defaultLabel = devices.length > 0 ? 'System default' : 'Default device';
  const options = devices
    .map((device, index) => {
      const value = device.id;
      const label = device.label || `Device ${index + 1}`;
      return `<option value="${escapeHtml(value)}" ${value === selectedId ? 'selected' : ''}>${escapeHtml(label)}</option>`;
    })
    .join('');
  return `<option value="">${defaultLabel}</option>${options}`;
}

function tabFolders(state: SettingsViewState): string {
  const libraryStatus = state.libraryMode
    ? `${icon('check', 14)}<span>${escapeHtml(state.libraryName ?? 'My Library')} <em>${state.libraryMode === 'folder' ? 'Local folder' : 'Browser copy (IndexedDB)'}</em></span>`
    : `<span>No folder chosen yet</span>`;
  return `
    <section class="settings-card" aria-labelledby="settingsLibraryTitle">
      <div class="settings-card-head">
        <span class="settings-card-icon">${icon('music', 18)}</span>
        <div>
          <h2 id="settingsLibraryTitle">My Library (Custom Sounds)</h2>
          <p>PocketProd. reads .wav, .mp3 and .ogg files from this folder for the Sound Browser. Choosing or changing it automatically creates empty Kicks, 808s, Snares, Hi-Hats, Claps &amp; Percs and FX &amp; Risers subfolders. No stock audio is copied into them.</p>
        </div>
      </div>
      <div class="settings-status-row ${state.libraryMode ? 'is-set' : ''}">${libraryStatus}</div>
      <div class="settings-actions">
        <button type="button" class="btn btn--accent" data-settings-action="choose-library" ${state.libraryBusy ? 'disabled' : ''}>${icon('folder', 16)}<span>${state.libraryMode ? 'Change folder' : 'Choose folder'}</span></button>
        <button type="button" class="btn btn--soft" data-settings-action="import-library" ${state.libraryBusy ? 'disabled' : ''}>${icon('upload', 16)}<span>Import folder</span></button>
      </div>
      <p class="settings-hint">“Import folder” is the fallback for browsers that block direct folder access. It copies the audio into this app’s IndexedDB library and creates the same empty subfolders there.${state.libraryBusy ? ' Reading folder…' : ''}</p>
    </section>

    <section class="settings-card" aria-labelledby="settingsExportsTitle">
      <div class="settings-card-head">
        <span class="settings-card-icon">${icon('download', 18)}</span>
        <div>
          <h2 id="settingsExportsTitle">Exports folder</h2>
          <p>WAV exports save to <code>Exports</code> and JSON backups save to <code>Projects</code> inside this folder.</p>
        </div>
      </div>
      <div class="settings-status-row ${state.exportsMode === 'folder' ? 'is-set' : ''}">${state.exportsMode === 'folder' ? `${icon('check', 14)}<span>${escapeHtml(state.exportsFolder ?? 'Studio folder')} <em>/Exports and /Projects</em></span>` : `<span>Browser downloads</span>`}</div>
      <div class="settings-actions">
        <button type="button" class="btn btn--soft" data-settings-action="choose-exports">${icon('folder', 16)}<span>${state.exportsMode === 'folder' ? 'Change folder' : 'Choose folder'}</span></button>
      </div>
    </section>

    <section class="settings-card" aria-labelledby="settingsCacheTitle">
      <div class="settings-card-head">
        <span class="settings-card-icon">${icon('disc', 18)}</span>
        <div>
          <h2 id="settingsCacheTitle">Cached audio data</h2>
          <p>Clears the generated stock samples and decoded audio cache. Projects, folders and settings stay.</p>
        </div>
      </div>
      <div class="settings-status-row"><span>${escapeHtml(state.cacheInfo)}</span></div>
      <div class="settings-actions">
        <button type="button" class="btn ${state.clearArmed ? 'btn--danger-soft is-armed' : 'btn--ghost'}" data-settings-action="clear-cache">${icon('trash', 16)}<span>${state.clearArmed ? 'Tap again to clear cache' : 'Clear cached audio data'}</span></button>
      </div>
    </section>
  `;
}

function tabAudio(state: SettingsViewState): string {
  const latencyOptions: { value: 'low' | 'balanced' | 'high'; label: string }[] = [
    { value: 'low', label: 'Low Latency' },
    { value: 'balanced', label: 'Balanced' },
    { value: 'high', label: 'High Stability' },
  ];
  const latencyButtons = latencyOptions
    .map(
      (option) =>
        `<button type="button" class="seg__btn ${state.latencyMode === option.value ? 'is-active' : ''}" data-settings-action="latency" data-value="${option.value}" aria-pressed="${state.latencyMode === option.value}">${option.label}</button>`,
    )
    .join('');
  const micState = state.micError ? escapeHtml(state.micError) : state.micActive ? 'Live' : 'Waiting for microphone…';
  return `
    <section class="settings-card" aria-labelledby="settingsDevicesTitle">
      <div class="settings-card-head">
        <span class="settings-card-icon">${icon('mic', 18)}</span>
        <div>
          <h2 id="settingsDevicesTitle">Audio devices</h2>
          <p>Select the input device for recording and mic checks, and the output device for playback. Device names appear after the browser allows microphone access.</p>
        </div>
      </div>
      <label class="settings-field">
        <span class="field-label">Audio input device</span>
        <select class="select" data-setting-select="input" aria-label="Audio input device">${deviceOptions(state.inputs, state.inputDeviceId)}</select>
      </label>
      <label class="settings-field">
        <span class="field-label">Audio output device</span>
        <select class="select" data-setting-select="output" aria-label="Audio output device" ${state.outputSupported ? '' : 'disabled'}>${deviceOptions(state.outputs, state.outputDeviceId)}</select>
        ${state.outputSupported ? '' : '<span class="settings-hint">Output device selection is not supported in this browser. Audio uses the system output.</span>'}
      </label>
    </section>

    <section class="settings-card" aria-labelledby="settingsMicTitle">
      <div class="settings-card-head">
        <span class="settings-card-icon">${icon('wave', 18)}</span>
        <div>
          <h2 id="settingsMicTitle">Microphone level</h2>
          <p>Live input level for the selected microphone.</p>
        </div>
      </div>
      <div class="mic-meter-wrap">
        <div class="mic-meter ${state.micError ? 'is-error' : ''}" role="meter" aria-label="Live microphone input level" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
          <i id="settingsMicMeter" class="mic-meter-fill"></i>
        </div>
        <span class="mic-meter-state">${micState}</span>
      </div>
      ${state.micError ? `<div class="settings-actions"><button type="button" class="btn btn--soft btn--sm" data-settings-action="retry-mic">${icon('mic', 15)}<span>Try again</span></button></div>` : ''}
      <div class="settings-toggle-row">
        <div>
          <strong>Input monitoring</strong>
          <span class="settings-hint">Send the microphone to your audio output. Use headphones to stop feedback. Monitoring runs while Settings is open.</span>
        </div>
        ${toggleMarkup('monitoring', state.monitoring)}
      </div>
      <div class="settings-toggle-row">
        <div>
          <strong>Raw Mic Input (Disable Noise/Echo Processing)</strong>
          <span class="settings-hint">Turns off browser echo cancellation, noise suppression and auto gain. Use it with an external mic or for music takes. Recording and the mic meter restart with the new setting.</span>
        </div>
        ${toggleMarkup('rawMic', state.rawMicInput)}
      </div>
    </section>

    <section class="settings-card" aria-labelledby="settingsLatencyTitle">
      <div class="settings-card-head">
        <span class="settings-card-icon">${icon('sliders', 18)}</span>
        <div>
          <h2 id="settingsLatencyTitle">Latency / Buffer size</h2>
          <p>Low Latency responds fastest for playing and recording. High Stability adds buffering to stop crackles on slower devices.</p>
        </div>
      </div>
      <div class="seg settings-seg" role="group" aria-label="Latency mode">${latencyButtons}</div>
      <p class="settings-hint">The audio engine opens with this profile the next time it starts. Reload the page to apply a change while audio is already running.</p>
    </section>
  `;
}

function tabRecording(state: SettingsViewState): string {
  const percent = Math.round(state.metronomeVolume * 100);
  const countInOptions: { value: 0 | 1 | 2; label: string }[] = [
    { value: 0, label: 'Off' },
    { value: 1, label: '1 Bar' },
    { value: 2, label: '2 Bars' },
  ];
  const countInButtons = countInOptions
    .map(
      (option) =>
        `<button type="button" class="seg__btn ${state.countInBars === option.value ? 'is-active' : ''}" data-settings-action="countin" data-value="${option.value}" aria-pressed="${state.countInBars === option.value}">${option.label}</button>`,
    )
    .join('');
  return `
    <section class="settings-card" aria-labelledby="settingsMetroTitle">
      <div class="settings-card-head">
        <span class="settings-card-icon">${icon('disc', 18)}</span>
        <div>
          <h2 id="settingsMetroTitle">Metronome</h2>
          <p>The metronome clicks on every beat while recording. At 0% the clicks are silent.</p>
        </div>
      </div>
      <label class="settings-field">
        <span class="settings-label-row"><span class="field-label">Metronome volume</span><output id="settingsMetroOut" class="pp-inline-value" for="settingsMetroVol">${percent}%</output></span>
        <input type="range" class="pp-range" id="settingsMetroVol" min="0" max="100" step="1" value="${percent}" data-setting-range="metronomeVolume" aria-label="Metronome volume" />
      </label>
      <div class="settings-field">
        <span class="field-label">Count-in bars</span>
        <div class="seg settings-seg" role="group" aria-label="Count-in bars">${countInButtons}</div>
        <span class="settings-hint">Count-in plays the selected number of bars before recording starts.</span>
      </div>
    </section>

    <section class="settings-card" aria-labelledby="settingsDefaultsTitle">
      <div class="settings-card-head">
        <span class="settings-card-icon">${icon('piano', 18)}</span>
        <div>
          <h2 id="settingsDefaultsTitle">Project defaults</h2>
          <p>New projects start with these values.</p>
        </div>
      </div>
      <dl class="settings-facts">
        <div><dt>Default project BPM</dt><dd>${state.defaultBpm} BPM</dd></div>
        <div><dt>Sample rate</dt><dd>${state.sampleRate.toLocaleString('en-US')} Hz</dd></div>
      </dl>
      <p class="settings-hint">New projects start blank at ${state.defaultBpm} BPM with 8 bars. The sample rate follows the audio engine on this device (default 48,000 Hz).</p>
    </section>
  `;
}

function tabGeneral(state: SettingsViewState): string {
  return `
    <section class="settings-card" aria-labelledby="settingsWakeTitle">
      <div class="settings-card-head">
        <span class="settings-card-icon">${icon('check', 18)}</span>
        <div>
          <h2 id="settingsWakeTitle">Screen wake lock</h2>
          <p>Stops the screen from dimming while you work in PocketProd.</p>
        </div>
      </div>
      <div class="settings-toggle-row">
        <div>
          <strong>Keep screen awake</strong>
          <span class="settings-hint">${state.wakeSupported ? `Status: ${escapeHtml(state.wakeStatus)}. The browser can still dim the screen when the tab is hidden or the battery is low.` : 'Screen Wake Lock is not supported in this browser.'}</span>
        </div>
        ${toggleMarkup('wakeLock', state.wakeLock, !state.wakeSupported)}
      </div>
    </section>

    <section class="settings-card settings-card--soon" aria-label="Controller & Dual-Screen Settings (Coming Soon)">
      <div class="settings-card-head">
        <span class="settings-card-icon">${icon('layers', 18)}</span>
        <div>
          <h2>Controller &amp; Dual-Screen Settings (Coming Soon)</h2>
          <p>Gamepad mapping, hardware controller support and a second-screen mixer view are planned for a future update.</p>
        </div>
      </div>
      <div class="settings-soon-tags">
        <span class="soon-chip">Gamepad mapping</span>
        <span class="soon-chip">Hardware controls</span>
        <span class="soon-chip">Second screen</span>
      </div>
    </section>
  `;
}

export function settingsTabMarkup(state: SettingsViewState): string {
  if (state.tab === 'audio') return tabAudio(state);
  if (state.tab === 'recording') return tabRecording(state);
  if (state.tab === 'general') return tabGeneral(state);
  return tabFolders(state);
}
