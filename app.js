// PWM Pulse Visualizer - Main Application Logic
 
class PulseVisualizer {
    constructor() {
        this.canvas = document.getElementById('pulseCanvas');
        this.ctx = this.canvas.getContext('2d');
 
        // Default parameters
        this.frequency = 1; // Hz
        this.pulseWidth = 50; // percentage (duty cycle)
        this.amplitude = 5; // Volts
        this.timeScale = 1; // Display time scale
        this.pulseMode = 'unipolar'; // 'unipolar' or 'biphasic'
        this.widthInputMode = 'percent'; // 'percent' or 'time'
 
        // Animation
        this.animationTime = 0;
        this.lastTimestamp = 0;
 
        // Initialize
        this.setupCanvas();
        this.setupControls();
        this.setupEventListeners();
        this.animate(0);
    }
 
    setupCanvas() {
        // Set canvas size
        const container = this.canvas.parentElement;
        const resizeCanvas = () => {
            const rect = container.getBoundingClientRect();
            this.canvas.width = rect.width;
            this.canvas.height = 300;
        };
 
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
    }
 
    setupControls() {
        // Frequency control
        this.frequencySlider = document.getElementById('frequency');
        this.frequencyValue = document.getElementById('frequencyValue');
 
        // Pulse width mode toggles
        this.modePercentRadio = document.getElementById('modePercent');
        this.modeTimeRadio = document.getElementById('modeTime');
 
        // Pulse width control (percent mode)
        this.pulseWidthSlider = document.getElementById('pulseWidth');
        this.pulseWidthValue = document.getElementById('pulseWidthValue');
        this.percentModeControls = document.getElementById('percentModeControls');
 
        // Pulse width control (time mode)
        this.pulseWidthTimeInput = document.getElementById('pulseWidthTime');
        this.pulseWidthTimeValue = document.getElementById('pulseWidthTimeValue');
        this.timeUnit = document.getElementById('timeUnit');
        this.maxPulseWidth = document.getElementById('maxPulseWidth');
        this.timeModeControls = document.getElementById('timeModeControls');
 
        // Amplitude control
        this.amplitudeSlider = document.getElementById('amplitude');
        this.amplitudeValue = document.getElementById('amplitudeValue');
 
        // Time scale control
        this.timeScaleSlider = document.getElementById('timeScale');
        this.timeScaleValue = document.getElementById('timeScaleValue');
 
        // Pulse mode radio buttons
        this.unipolarRadio = document.getElementById('unipolar');
        this.biphasicRadio = document.getElementById('biphasic');
 
        // Reset button
        this.resetBtn = document.getElementById('resetBtn');
    }
 
    setupEventListeners() {
        // Frequency slider
        this.frequencySlider.addEventListener('input', (e) => {
            this.frequency = parseFloat(e.target.value);
            this.frequencyValue.textContent = `${this.frequency.toFixed(1)} Hz`;
            this.updateMaxPulseWidth();
            this.updateInfo();
        });
 
        // Pulse width mode toggles
        this.modePercentRadio.addEventListener('change', () => {
            this.widthInputMode = 'percent';
            this.switchInputMode();
        });
 
        this.modeTimeRadio.addEventListener('change', () => {
            this.widthInputMode = 'time';
            this.switchInputMode();
        });
 
        // Pulse width slider (percent mode)
        this.pulseWidthSlider.addEventListener('input', (e) => {
            this.pulseWidth = parseFloat(e.target.value);
            this.pulseWidthValue.textContent = `${this.pulseWidth.toFixed(0)}%`;
            this.updateTimeInputFromPercent();
            this.updateInfo();
        });
 
        // Pulse width time input (time mode)
        this.pulseWidthTimeInput.addEventListener('input', (e) => {
            this.updatePercentFromTimeInput();
        });
 
        this.timeUnit.addEventListener('change', () => {
            this.updatePercentFromTimeInput();
            this.updateMaxPulseWidth();
        });
 
        // Amplitude slider
        this.amplitudeSlider.addEventListener('input', (e) => {
            this.amplitude = parseFloat(e.target.value);
            this.amplitudeValue.textContent = `${this.amplitude.toFixed(1)} V`;
            this.updateInfo();
        });
 
        // Time scale slider
        this.timeScaleSlider.addEventListener('input', (e) => {
            this.timeScale = parseFloat(e.target.value);
            this.timeScaleValue.textContent = `${this.timeScale.toFixed(1)}x`;
        });
 
        // Pulse mode radio buttons
        this.unipolarRadio.addEventListener('change', () => {
            this.pulseMode = 'unipolar';
            this.updateInfo();
        });
 
        this.biphasicRadio.addEventListener('change', () => {
            this.pulseMode = 'biphasic';
            this.updateInfo();
        });
 
        // Reset button
        this.resetBtn.addEventListener('click', () => {
            this.resetToDefaults();
        });
 
        // Initialize
        this.updateMaxPulseWidth();
        this.updateTimeInputFromPercent();
        this.updateInfo();
    }
 
    switchInputMode() {
        if (this.widthInputMode === 'percent') {
            this.percentModeControls.style.display = 'block';
            this.timeModeControls.style.display = 'none';
        } else {
            this.percentModeControls.style.display = 'none';
            this.timeModeControls.style.display = 'block';
            this.updateTimeInputFromPercent();
        }
    }
 
    updateTimeInputFromPercent() {
        // Convert duty cycle percentage to absolute time
        const period = 1000 / this.frequency; // period in ms
        const pulseWidthMs = (period * this.pulseWidth) / 100;
 
        // Update input based on selected unit
        if (this.timeUnit.value === 'us') {
            const pulseWidthUs = pulseWidthMs * 1000;
            this.pulseWidthTimeInput.value = pulseWidthUs.toFixed(1);
            this.pulseWidthTimeValue.textContent = `${pulseWidthUs.toFixed(1)} μs`;
        } else {
            this.pulseWidthTimeInput.value = pulseWidthMs.toFixed(3);
            this.pulseWidthTimeValue.textContent = `${pulseWidthMs.toFixed(3)} ms`;
        }
    }
 
    updatePercentFromTimeInput() {
        // Convert absolute time to duty cycle percentage
        const timeValue = parseFloat(this.pulseWidthTimeInput.value);
        if (isNaN(timeValue) || timeValue <= 0) return;
 
        let pulseWidthMs;
        if (this.timeUnit.value === 'us') {
            pulseWidthMs = timeValue / 1000; // convert μs to ms
            this.pulseWidthTimeValue.textContent = `${timeValue.toFixed(1)} μs`;
        } else {
            pulseWidthMs = timeValue;
            this.pulseWidthTimeValue.textContent = `${timeValue.toFixed(3)} ms`;
        }
 
        const period = 1000 / this.frequency; // period in ms
        let dutyCycle = (pulseWidthMs / period) * 100;
 
        // Clamp to valid range (1-99%)
        dutyCycle = Math.max(1, Math.min(99, dutyCycle));
 
        this.pulseWidth = dutyCycle;
        this.pulseWidthSlider.value = dutyCycle;
        this.pulseWidthValue.textContent = `${dutyCycle.toFixed(0)}%`;
 
        this.updateInfo();
    }
 
    updateMaxPulseWidth() {
        const period = 1000 / this.frequency; // period in ms
        const maxPulseWidthMs = period * 0.99; // 99% of period
 
        if (this.timeUnit.value === 'us') {
            const maxPulseWidthUs = maxPulseWidthMs * 1000;
            this.maxPulseWidth.textContent = `${maxPulseWidthUs.toFixed(1)} μs`;
        } else {
            this.maxPulseWidth.textContent = `${maxPulseWidthMs.toFixed(3)} ms`;
        }
    }
 
    resetToDefaults() {
        this.frequency = 1;
        this.pulseWidth = 50;
        this.amplitude = 5;
        this.timeScale = 1;
        this.pulseMode = 'unipolar';
 
        this.widthInputMode = 'percent';
 
        this.frequencySlider.value = 1;
        this.pulseWidthSlider.value = 50;
        this.amplitudeSlider.value = 5;
        this.timeScaleSlider.value = 1;
        this.unipolarRadio.checked = true;
        this.modePercentRadio.checked = true;
 
        this.frequencyValue.textContent = '1 Hz';
        this.pulseWidthValue.textContent = '50%';
        this.amplitudeValue.textContent = '5 V';
        this.timeScaleValue.textContent = '1x';
 
        this.switchInputMode();
        this.updateMaxPulseWidth();
        this.updateTimeInputFromPercent();
 
        this.updateInfo();
    }
 
    updateInfo() {
        const period = 1000 / this.frequency; // ms
        const highTime = (period * this.pulseWidth) / 100; // ms
        const lowTime = period - highTime; // ms
 
        let avgVoltage;
        if (this.pulseMode === 'biphasic') {
            // For biphasic: HIGH = +V, LOW = -V
            // Average = (+V * duty) + (-V * (1-duty))
            avgVoltage = (this.amplitude * this.pulseWidth / 100) - (this.amplitude * (100 - this.pulseWidth) / 100);
        } else {
            // For unipolar: HIGH = +V, LOW = 0V
            avgVoltage = (this.amplitude * this.pulseWidth) / 100;
        }
 
        document.getElementById('periodValue').textContent = `${period.toFixed(1)} ms`;
        document.getElementById('highTimeValue').textContent = `${highTime.toFixed(1)} ms`;
        document.getElementById('lowTimeValue').textContent = `${lowTime.toFixed(1)} ms`;
        document.getElementById('avgVoltageValue').textContent = `${avgVoltage.toFixed(2)} V`;
    }
 
    drawGrid() {
        const ctx = this.ctx;
        const width = this.canvas.width;
        const height = this.canvas.height;
 
        // Light background
        ctx.fillStyle = '#f5f5f5';
        ctx.fillRect(0, 0, width, height);
 
        // Grid
        ctx.strokeStyle = '#e0e0e0';
        ctx.lineWidth = 1;
 
        // Vertical grid lines
        const gridSpacing = 50;
        for (let x = 0; x < width; x += gridSpacing) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }
 
        // Horizontal grid lines
        for (let y = 0; y < height; y += gridSpacing) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }
 
        // Calculate baseline position
        let baselineY;
        if (this.pulseMode === 'biphasic') {
            baselineY = height / 2; // Center for biphasic
        } else {
            baselineY = height - 50; // Bottom for unipolar
        }
 
        // Center line (0V reference)
        ctx.strokeStyle = '#999999';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, baselineY);
        ctx.lineTo(width, baselineY);
        ctx.stroke();
    }
 
    drawPulseWave() {
        const ctx = this.ctx;
        const width = this.canvas.width;
        const height = this.canvas.height;
 
        // Calculate pulse parameters
        const period = 1 / this.frequency; // seconds
        const dutyMs = (period * this.pulseWidth) / 100;
 
        // Scale for display
        const timeWindow = 3 / this.timeScale; // Show 3 periods
        const pixelsPerSecond = width / timeWindow;
 
        // Voltage scale and baseline
        let voltageScale, baselineY, maxVoltage;
 
        if (this.pulseMode === 'biphasic') {
            // Biphasic: centered at middle, ±amplitude
            maxVoltage = 12;
            baselineY = height / 2;
            voltageScale = (height / 2 - 50) / maxVoltage;
        } else {
            // Unipolar: 0V at bottom, +amplitude at top
            maxVoltage = 12;
            baselineY = height - 50;
            voltageScale = (height - 100) / maxVoltage;
        }
 
        // Draw pulse waveform
        ctx.strokeStyle = '#0066cc';
        ctx.lineWidth = 3;
        ctx.beginPath();
 
        let started = false;
 
        for (let x = 0; x <= width; x += 1) {
            // Calculate time for this x position
            const time = (x / pixelsPerSecond) + (this.animationTime * this.timeScale);
 
            // Calculate position within period
            const timeInPeriod = time % period;
 
            // Determine if signal is HIGH or LOW
            const isHigh = timeInPeriod < dutyMs;
 
            let voltage;
            if (this.pulseMode === 'biphasic') {
                voltage = isHigh ? this.amplitude : -this.amplitude;
            } else {
                voltage = isHigh ? this.amplitude : 0;
            }
 
            // Calculate y position
            const y = baselineY - (voltage * voltageScale);
 
            if (!started) {
                ctx.moveTo(x, y);
                started = true;
            } else {
                ctx.lineTo(x, y);
            }
        }
 
        ctx.stroke();
 
        // Draw voltage labels
        ctx.fillStyle = '#666666';
        ctx.font = '12px monospace';
        ctx.textAlign = 'right';
 
        if (this.pulseMode === 'biphasic') {
            // Positive voltage label
            const maxY = baselineY - (this.amplitude * voltageScale);
            ctx.fillText(`+${this.amplitude.toFixed(1)}V`, width - 10, maxY);
 
            // Negative voltage label
            const minY = baselineY + (this.amplitude * voltageScale);
            ctx.fillText(`-${this.amplitude.toFixed(1)}V`, width - 10, minY);
 
            // 0V label
            ctx.fillText('0V', width - 10, baselineY + 5);
        } else {
            // Max voltage label
            const maxY = baselineY - (this.amplitude * voltageScale);
            ctx.fillText(`${this.amplitude.toFixed(1)}V`, width - 10, maxY);
 
            // 0V label
            ctx.fillText('0V', width - 10, baselineY + 5);
        }
 
        // Time markers
        ctx.textAlign = 'center';
        ctx.fillStyle = '#666666';
        const timeMarkers = Math.ceil(timeWindow * this.frequency);
        for (let i = 0; i <= timeMarkers; i++) {
            const x = (i * period * pixelsPerSecond) - ((this.animationTime * this.timeScale) * pixelsPerSecond);
            if (x >= 0 && x <= width) {
                const timeMs = i * period * 1000;
                const label = timeMs >= 1000 ? `${(timeMs / 1000).toFixed(1)}s` : `${timeMs.toFixed(0)}ms`;
                ctx.fillText(label, x % width, height - 10);
            }
        }
 
        // Draw measurement annotations
        this.drawMeasurements(period, dutyMs, pixelsPerSecond, baselineY, voltageScale);
    }
 
    drawMeasurements(period, dutyMs, pixelsPerSecond, baselineY, voltageScale) {
        const ctx = this.ctx;
        const width = this.canvas.width;
 
        // Find first pulse in visible area
        const startTime = this.animationTime * this.timeScale;
        const firstPulseTime = Math.floor(startTime / period) * period;
        const pulseX = (firstPulseTime - startTime) * pixelsPerSecond;
 
        if (pulseX >= 0 && pulseX < width / 2) {
            const highX = pulseX + (dutyMs * pixelsPerSecond);
 
            // Draw duty cycle measurement
            if (highX < width) {
                ctx.strokeStyle = '#ff6b35';
                ctx.lineWidth = 2;
                ctx.setLineDash([5, 5]);
 
                const y = baselineY - (this.amplitude * voltageScale) - 20;
 
                // High time bracket
                ctx.beginPath();
                ctx.moveTo(pulseX, y);
                ctx.lineTo(highX, y);
                ctx.stroke();
 
                // Label
                ctx.fillStyle = '#ff6b35';
                ctx.font = 'bold 12px monospace';
                ctx.textAlign = 'center';
                ctx.fillText(`${this.pulseWidth.toFixed(0)}%`, (pulseX + highX) / 2, y - 5);
 
                ctx.setLineDash([]);
            }
        }
    }
 
    animate(timestamp) {
        // Calculate delta time
        const deltaTime = this.lastTimestamp ? (timestamp - this.lastTimestamp) / 1000 : 0;
        this.lastTimestamp = timestamp;
 
        // Update animation time
        this.animationTime += deltaTime;
 
        // Draw frame
        this.drawGrid();
        this.drawPulseWave();
 
        // Continue animation
        requestAnimationFrame((t) => this.animate(t));
    }
}
 
// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const visualizer = new PulseVisualizer();
    console.log('PWM Pulse Visualizer initialized');
});
