#!/usr/bin/env python3
"""
Generate PWA icons for the pulse visualizer
"""

try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError:
    print("PIL/Pillow not available. Installing...")
    import subprocess
    subprocess.check_call(['pip3', 'install', 'pillow'])
    from PIL import Image, ImageDraw, ImageFont

def create_icon(size, filename):
    """Create a PWA icon with pulse wave design"""
    # Create image with gradient background
    img = Image.new('RGB', (size, size), color='#2196F3')
    draw = ImageDraw.Draw(img)

    # Draw gradient-like effect
    for i in range(size):
        alpha = i / size
        color_val = int(33 + (25 - 33) * alpha)
        color = (color_val, 150 + int(30 * alpha), 243)
        draw.line([(0, i), (size, i)], fill=color)

    # Draw pulse wave
    wave_color = (255, 255, 255)
    line_width = max(3, size // 64)

    # Calculate wave parameters
    margin = size // 8
    wave_height = size - 2 * margin
    wave_width = size - 2 * margin

    # Draw pulse wave pattern
    points = []
    segments = 12
    segment_width = wave_width // segments

    for i in range(segments + 1):
        x = margin + i * segment_width

        # Create pulse pattern (high-low-high-low...)
        cycle = (i // 3) % 2
        if i % 3 == 0:  # Rising edge
            y_start = margin + wave_height
            y_end = margin + (wave_height if cycle == 1 else 0)
            points.append((x, y_start))
            points.append((x, y_end))
        elif i % 3 == 1:  # High/Low state
            y = margin + (wave_height if cycle == 1 else 0)
            points.append((x, y))
        else:  # Falling edge
            y_start = margin + (wave_height if cycle == 1 else 0)
            y_end = margin + (0 if cycle == 1 else wave_height)
            points.append((x, y_start))
            points.append((x, y_end))

    # Draw the wave
    if len(points) > 1:
        draw.line(points, fill=wave_color, width=line_width, joint='miter')

    # Add lightning bolt symbol in corner
    bolt_size = size // 5
    bolt_x = size - bolt_size - margin // 2
    bolt_y = margin // 2

    bolt_points = [
        (bolt_x + bolt_size // 2, bolt_y),
        (bolt_x + bolt_size // 3, bolt_y + bolt_size // 2),
        (bolt_x + bolt_size * 2 // 3, bolt_y + bolt_size // 2),
        (bolt_x + bolt_size // 2, bolt_y + bolt_size),
        (bolt_x + bolt_size * 2 // 3, bolt_y + bolt_size * 2 // 3),
        (bolt_x + bolt_size // 3, bolt_y + bolt_size * 2 // 3),
    ]

    draw.polygon(bolt_points, fill='#FFD700', outline=wave_color)

    # Save the image
    img.save(filename, 'PNG')
    print(f"Created {filename} ({size}x{size})")

if __name__ == '__main__':
    create_icon(192, 'icon-192.png')
    create_icon(512, 'icon-512.png')
    print("Icons generated successfully!")
