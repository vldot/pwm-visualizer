# PWM Pulse Visualizer

A Progressive Web App (PWA) for visualizing pulse signals in electronics. Works offline on both web and mobile devices.

## Features

- **Biphasic & Unipolar modes:**
  - Unipolar: 0V to +V (traditional PWM)
  - Biphasic: -V to +V (alternating polarity)
- **Adjustable parameters:**
  - Pulse Frequency: 0.1 - 100 Hz
  - Pulse Width / Duty Cycle: 1-99%
  - Amplitude: 1-12V
  - Time Scale: 0.5x - 5x zoom
- **Offline functionality** - works without internet connection after initial load
- **Responsive design** - optimized for mobile and desktop
- **PWA capabilities** - installable on mobile devices

## Usage

1. Open `index.html` in a web browser
2. Adjust the pulse parameters using the sliders
3. Watch the pulse wave visualization update in real-time
4. Install as PWA on mobile for offline access

## Parameters

- **Frequency**: Controls how many pulses occur per second (0.1 - 100 Hz)
- **Pulse Width**: Controls the duty cycle - percentage of time the signal is HIGH (1-99%)
- **Amplitude**: Controls the voltage level (1-12V)
- **Time Scale**: Zoom in/out of the waveform display
- **Pulse Mode**:
  - Unipolar: Signal alternates between 0V and +V
  - Biphasic: Signal alternates between -V and +V

## Technical Details

- Pure vanilla JavaScript (no dependencies)
- Service Worker for offline caching
- Canvas API for smooth waveform rendering
- Web App Manifest for PWA installation
