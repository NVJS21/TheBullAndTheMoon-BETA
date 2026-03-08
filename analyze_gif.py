import sys
from PIL import Image

def analyze_gif(input_path):
    try:
        img = Image.open(input_path)
        print(f"File: {input_path}")
        print(f"Size: {img.size[0]}x{img.size[1]} (width x height)")
        print(f"Frames: {img.n_frames}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    analyze_gif('assets/logos/logo-hover.gif')
