"""Fails when a picture flashes up for a few frames, such as scenery passing in front of the camera."""
import subprocess,sys,numpy as np
b=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-vf','scale=54:96','-pix_fmt','rgb24','-f','rawvideo','-'],capture_output=True).stdout
f=np.frombuffer(b,np.uint8).reshape(-1,96*54*3).astype(np.float32)
bad=set()
for gap in range(1,7):          # a flash of `gap` frames: the picture before and after match, the middle does not
    for i in range(len(f)-gap-1):
        around=np.abs(f[i]-f[i+gap+1]).mean(); mid=min(np.abs(f[k]-f[i]).mean() for k in range(i+1,i+gap+1))
        if mid>30 and mid>2.5*around: bad.update(range(i+1,i+gap+1))
if bad or not len(f): sys.exit(f'flashes at frames {sorted(bad)} of {len(f)}')
