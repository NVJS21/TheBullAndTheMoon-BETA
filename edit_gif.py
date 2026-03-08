import sys
from PIL import Image

def trim_gif(input_path, output_path, skip_frames=30):
    try:
        img = Image.open(input_path)
        frames = []
        durations = []
        
        # Read all frames
        for frame_idx in range(img.n_frames):
            img.seek(frame_idx)
            frames.append(img.copy())
            durations.append(img.info.get('duration', 100))
            
        print(f"Total frames: {len(frames)}")
        
        # Determine how many frames to skip (approx 1 second)
        # Assuming standard 30fps or calculating based on duration
        total_dur = 0
        frames_to_skip = 0
        for d in durations:
            total_dur += d
            frames_to_skip += 1
            if total_dur >= 1000: # 1000ms = 1s
                break
                
        print(f"Skipping {frames_to_skip} frames to remove the first 1 second.")
        
        # Save the trimmed GIF
        trimmed_frames = frames[frames_to_skip:]
        if not trimmed_frames:
            print("Error: Removed all frames!")
            return
            
        trimmed_frames[0].save(
            output_path,
            save_all=True,
            append_images=trimmed_frames[1:],
            duration=durations[frames_to_skip:],
            loop=0,
            disposal=2 # Restore to background color
        )
        print(f"Successfully saved {output_path} with {len(trimmed_frames)} frames.")
        
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    trim_gif('assets/logos/logo-hover.gif', 'assets/logos/logo-hover-loop.gif')
