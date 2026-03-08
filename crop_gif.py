import sys
from PIL import Image

def crop_and_extract(input_path, gif_out, png_out):
    try:
        img = Image.open(input_path)
        
        # We will crop the bottom 90 pixels (where the 'veo' watermark is usually placed)
        # and maybe some from the left if needed, but bottom crop is safest.
        # size is 1280x720. box for crop is (left, upper, right, lower)
        left = 0
        upper = 0
        right = 1280
        lower = 720 - 90
        box = (left, upper, right, lower)
        
        frames = []
        durations = []
        
        # Read and crop all frames
        for frame_idx in range(img.n_frames):
            img.seek(frame_idx)
            # Make sure we copy the frame so we have the full RGB/RGBA pixel data
            # then crop it.
            frame_rgb = img.convert("RGBA")
            cropped_frame = frame_rgb.crop(box)
            frames.append(cropped_frame)
            durations.append(img.info.get('duration', 100))
            
        print(f"Total frames processed: {len(frames)}")
        
        # Save first frame as static PNG
        frames[0].save(png_out, format="PNG")
        print(f"Saved static first frame to {png_out}")
        
        # Save the rest as cropped GIF
        frames[0].save(
            gif_out,
            save_all=True,
            append_images=frames[1:],
            duration=durations,
            loop=0,
            disposal=2 # Restore to background color
        )
        print(f"Successfully saved cropped animated GIF to {gif_out}")
        
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    crop_and_extract(
        'assets/logos/logo-hover.gif',
        'assets/logos/logo-hover-cropped.gif',
        'assets/logos/logo-hero-static.png'
    )
