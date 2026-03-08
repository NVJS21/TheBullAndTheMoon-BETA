import sys
from PIL import Image

def process_gif(input_path, output_path):
    try:
        img = Image.open(input_path)
        
        # Crop box: top 90 pixels removed, bottom 90 pixels removed.
        # This keeps the glowing logo perfectly centered vertically.
        box = (0, 90, 1280, 720 - 90)
        
        frames = []
        durations = []
        
        # Step 1: Extract all frames
        for frame_idx in range(img.n_frames):
            img.seek(frame_idx)
            frames.append(img.convert("RGBA"))
            durations.append(img.info.get('duration', 100))
            
        print(f"Total original frames: {len(frames)}")
        
        # Step 2: Skip first 24 frames (~1 second of opening sequence)
        trimmed_frames = frames[24:]
        trimmed_durations = durations[24:]
        
        if not trimmed_frames:
            print("Error: Trimmed all frames!")
            return
            
        # Step 3: Crop the remaining frames symmetrically
        final_frames = [f.crop(box) for f in trimmed_frames]
        
        # Step 4: Save
        final_frames[0].save(
            output_path,
            save_all=True,
            append_images=final_frames[1:],
            duration=trimmed_durations,
            loop=0,
            disposal=2
        )
        print(f"Successfully saved {output_path} with {len(final_frames)} final cropped & trimmed frames.")
        
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    process_gif('assets/logos/logo-hover.gif', 'assets/logos/logo-hero-final.gif')
